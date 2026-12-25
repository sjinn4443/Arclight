const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const PUSH_CONFIG_ID = "__web_push_config";
const SUBSCRIPTION_TTL = 180 * 24 * 60 * 60 * 1000;

// The callback serializes updates and delivery for each device. Production uses
// row locks so multiple app replicas cannot send the same milestone concurrently.
function createMemoryReminderStore({ file, encrypt, decrypt } = {}) {
  let data = {};
  let dispatchActive = false;
  let ready;
  let queue = Promise.resolve();
  const run = (operation) => {
    const result = queue.then(async () => {
      ready ||= (async () => {
        if (!file) return;
        try {
          data = JSON.parse(decrypt(await fs.readFile(file, "utf8")));
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      })();
      await ready;
      const draft = structuredClone(data);
      const result = await operation(draft);
      if (file) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        const temporary = `${file}.${crypto.randomUUID()}.tmp`;
        await fs.writeFile(temporary, encrypt(JSON.stringify(draft)), {
          mode: 0o600,
        });
        await fs.rename(temporary, file);
      }
      data = draft;
      return result;
    });
    queue = result.catch(() => {});
    return result;
  };
  return {
    async ready() {
      await run(() => {});
    },
    async runDispatchBatch(operation) {
      if (dispatchActive) return 0;
      dispatchActive = true;
      try {
        return await operation();
      } finally {
        dispatchActive = false;
      }
    },
    ids: ({ limit = 100, now = Date.now() } = {}) =>
      run((db) => {
        const entries = Object.entries(db).filter(
          ([id]) => id !== PUSH_CONFIG_ID,
        );
        for (const [id, row] of entries) {
          const activeAt = Math.max(
            row.lastSeenAt || 0,
            row.registeredAt || 0,
            row.lastPracticedAt || 0,
          );
          if (activeAt && activeAt < now - SUBSCRIPTION_TTL) delete db[id];
        }
        return entries
          .filter(([id]) => db[id]?.subscription)
          .sort(
            ([, a], [, b]) =>
              (a.lastDispatchCheckAt || 0) - (b.lastDispatchCheckAt || 0),
          )
          .slice(0, limit)
          .map(([id]) => id);
      }),
    getOrCreatePushConfig: (create) =>
      run((db) => {
        db[PUSH_CONFIG_ID] ||= create();
        return structuredClone(db[PUSH_CONFIG_ID]);
      }),
    mutate: (id, operation) =>
      run(async (db) => {
        const next = await operation(db[id] || null);
        if (
          next &&
          Object.entries(db).some(
            ([key, row]) =>
              key !== id && row.endpointHash === next.endpointHash,
          )
        )
          throw Object.assign(new Error("subscription_conflict"), {
            status: 409,
          });
        if (next) db[id] = next;
        else delete db[id];
        return next;
      }),
  };
}

function createPostgresReminderStore(connectionString) {
  const { Pool } = require("pg");
  const { postgresConnectionOptions } = require("../security/postgres.cjs");
  const pool = new Pool({
    ...postgresConnectionOptions(connectionString),
    max: 3,
    connectionTimeoutMillis: 10000,
  });
  let schema;
  const ready = () =>
    (schema ||= pool
      .query(
        `CREATE TABLE IF NOT EXISTS practice_reminders (
    id TEXT PRIMARY KEY, endpoint_hash TEXT UNIQUE NOT NULL, data JSONB NOT NULL
  );
  CREATE TABLE IF NOT EXISTS practice_reminder_settings (
    id TEXT PRIMARY KEY, data JSONB NOT NULL
  )`,
      )
      .catch((error) => {
        schema = null;
        throw error;
      }));
  return {
    ready,
    async getOrCreatePushConfig(create) {
      await ready();
      const existing = (
        await pool.query(
          "SELECT data FROM practice_reminder_settings WHERE id=$1",
          [PUSH_CONFIG_ID],
        )
      ).rows[0];
      if (existing) return existing.data;
      // Concurrent replicas retain the winning key pair rather than rotating it.
      return (
        await pool.query(
          `INSERT INTO practice_reminder_settings (id, data) VALUES ($1,$2)
        ON CONFLICT (id) DO UPDATE SET id=EXCLUDED.id RETURNING data`,
          [PUSH_CONFIG_ID, JSON.stringify(create())],
        )
      ).rows[0].data;
    },
    async runDispatchBatch(operation) {
      await ready();
      const leader = await pool.connect();
      let acquired = false;
      let releaseError;
      try {
        acquired = (
          await leader.query(
            "SELECT pg_try_advisory_lock(674208, 1) AS acquired",
          )
        ).rows[0].acquired;
        return acquired ? await operation() : 0;
      } finally {
        try {
          if (acquired)
            await leader.query("SELECT pg_advisory_unlock(674208, 1)");
        } catch (error) {
          releaseError = error;
        } finally {
          leader.release(releaseError);
        }
      }
    },
    async ids({ campaign = null, limit = 100, now = Date.now() } = {}) {
      await ready();
      await pool.query(
        `DELETE FROM practice_reminders WHERE id IN (
           SELECT id FROM practice_reminders
           WHERE GREATEST((data->>'lastSeenAt')::bigint, (data->>'registeredAt')::bigint,
                          (data->>'lastPracticedAt')::bigint) BETWEEN 1 AND $1
           LIMIT $2
         )`,
        [now - SUBSCRIPTION_TTL, limit],
      );
      return (
        await pool.query(
          `SELECT id FROM practice_reminders
           WHERE data->>'subscription' IS NOT NULL
             AND ((data->>'sentMilestone')::int < 30
               OR data->>'pendingActivationId' IS NOT NULL
               OR data->>'welcomeSentAt' IS NULL
               OR ($1::text IS NOT NULL AND data->'campaigns'->>$1 IS NULL
                 AND COALESCE((data->>'registeredAt')::bigint,0) <= $2))
           ORDER BY COALESCE((data->>'lastDispatchCheckAt')::bigint, 0), id
           LIMIT $3`,
          [campaign?.id || null, campaign?.cutoff || 0, limit],
        )
      ).rows.map((r) => r.id);
    },
    async mutate(id, operation) {
      await ready();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        // Also locks first-time inserts for this device.
        await client.query(
          "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
          [id],
        );
        const previous =
          (
            await client.query(
              "SELECT data FROM practice_reminders WHERE id=$1 FOR UPDATE",
              [id],
            )
          ).rows[0]?.data || null;
        const next = await operation(previous);
        if (next)
          await client.query(
            `INSERT INTO practice_reminders (id, endpoint_hash, data) VALUES ($1,$2,$3)
          ON CONFLICT (id) DO UPDATE SET endpoint_hash=EXCLUDED.endpoint_hash, data=EXCLUDED.data`,
            [id, next.endpointHash, JSON.stringify(next)],
          );
        else
          await client.query("DELETE FROM practice_reminders WHERE id=$1", [
            id,
          ]);
        await client.query("COMMIT");
        return next;
      } catch (error) {
        await client.query("ROLLBACK");
        if (error.code === "23505")
          throw Object.assign(new Error("subscription_conflict"), {
            status: 409,
          });
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

let store;
function getReminderStore() {
  if (store) return store;
  if (
    process.env.NODE_ENV === "test" ||
    /^(1|true)$/i.test(process.env.DISABLE_DB_STORAGE || "")
  )
    throw new Error("reminder_storage_disabled");
  if (process.env.DATABASE_URL && process.env.REMINDER_STORAGE !== "file")
    return (store = createPostgresReminderStore(process.env.DATABASE_URL));
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.ENCRYPTION_SECRET?.length >= 32
  ) {
    const { encrypt, decrypt } = require("../reports/security/encrypt.cjs");
    return (store = createMemoryReminderStore({
      file: path.join(__dirname, "../reports/data/reminders.enc"),
      encrypt,
      decrypt,
    }));
  }
  throw new Error("reminder_storage_unavailable");
}

module.exports = {
  createMemoryReminderStore,
  createPostgresReminderStore,
  getReminderStore,
};
