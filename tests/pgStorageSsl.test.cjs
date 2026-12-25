/**
 * @jest-environment node
 */

const ORIGINAL_ENV = { ...process.env };

function loadPgStorageWithPool(envOverrides = {}) {
  jest.resetModules();
  process.env = {
    ...ORIGINAL_ENV,
    DATABASE_URL: "",
    REPORTS_READ_DATABASE_URL: "",
    REPORTS_ADMIN_DATABASE_URL: "",
    DB_SSL: "",
    DB_CA_CERT: "",
    DB_SSL_ALLOW_SELF_SIGNED: "",
    ...envOverrides,
  };

  const pools = [];
  const Pool = jest.fn((options) => {
    const pool = {
      options,
      query: jest.fn().mockResolvedValue({ rows: [], rowCount: 0 }),
      connect: jest.fn(),
    };
    pools.push(pool);
    return pool;
  });

  jest.doMock("pg", () => ({ Pool }));
  const storage = require("../storage/pg-storage.cjs");
  return { Pool, pools, storage };
}

afterEach(() => {
  jest.resetModules();
  jest.restoreAllMocks();
  process.env = { ...ORIGINAL_ENV };
});

describe("Postgres SSL configuration", () => {
  test("requires a trusted certificate for Railway internal hosts in production", () => {
    const { pools } = loadPgStorageWithPool({
      NODE_ENV: "production",
      DATABASE_URL:
        "postgresql://postgres:password@postgres.railway.internal:5432/railway?sslmode=require",
      DB_SSL_ALLOW_SELF_SIGNED: "true",
    });

    const { connectionString, ssl } = pools[0].options;
    expect(new URL(connectionString).searchParams.has("sslmode")).toBe(false);
    expect(ssl.rejectUnauthorized).toBe(true);
    expect(
      ssl.checkServerIdentity("ignored", {
        subjectaltname: "DNS:postgres.railway.internal",
      }),
    ).toBeUndefined();
    expect(
      ssl.checkServerIdentity("ignored", {
        subjectaltname: "DNS:other.railway.internal",
      }),
    ).toHaveProperty("code", "ERR_TLS_CERT_ALTNAME_INVALID");
  });

  test("requires dedicated read and delete database URLs in production", () => {
    const writer = "postgresql://writer:password@db.example.com:5432/app";
    const withoutRoles = loadPgStorageWithPool({
      NODE_ENV: "production",
      DATABASE_URL: writer,
    });
    expect(withoutRoles.pools).toHaveLength(1);
    expect(withoutRoles.storage.reportsReadAvailable).toBe(false);
    expect(withoutRoles.storage.reportsDeleteAvailable).toBe(false);

    const withRoles = loadPgStorageWithPool({
      NODE_ENV: "production",
      DATABASE_URL: writer,
      REPORTS_READ_DATABASE_URL:
        "postgresql://reader:password@db.example.com:5432/app",
      REPORTS_ADMIN_DATABASE_URL:
        "postgresql://admin:password@db.example.com:5432/app",
    });
    expect(withRoles.pools).toHaveLength(3);
    expect(withRoles.storage.reportsReadAvailable).toBe(true);
    expect(withRoles.storage.reportsDeleteAvailable).toBe(true);
  });

  test("keeps certificate verification for external Postgres hosts by default", () => {
    const { pools } = loadPgStorageWithPool({
      DATABASE_URL: "postgresql://postgres:password@db.example.com:5432/app",
    });

    expect(pools[0].options.ssl).toMatchObject({ rejectUnauthorized: true });
  });

  test("uses an explicit CA certificate when configured", () => {
    const { pools } = loadPgStorageWithPool({
      DATABASE_URL:
        "postgresql://postgres:password@postgres.railway.internal:5432/railway",
      DB_CA_CERT:
        "-----BEGIN CERTIFICATE-----\\nabc\\n-----END CERTIFICATE-----",
    });

    expect(pools[0].options.ssl).toMatchObject({
      rejectUnauthorized: true,
      ca: "-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----",
    });
  });
});
