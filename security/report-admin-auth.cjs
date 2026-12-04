const { createHash, timingSafeEqual } = require("node:crypto");

const MIN_PASSWORD_LENGTH = 24;
const ACCOUNT_ID = /^[a-z][a-z0-9._-]{2,63}$/;
const digest = (value) => createHash("sha256").update(value).digest();
const emptyDigest = digest("");

function readAdminPasswords(env) {
  const raw = String(env.REPORTS_ADMIN_PASSWORDS || "").trim();
  if (!raw) return new Map();
  let passwords;
  try {
    passwords = JSON.parse(raw);
  } catch {
    throw new Error("REPORTS_ADMIN_PASSWORDS must be a JSON object");
  }
  if (!passwords || typeof passwords !== "object" || Array.isArray(passwords)) {
    throw new Error("REPORTS_ADMIN_PASSWORDS must be a JSON object");
  }
  const entries = Object.entries(passwords);
  for (const [id, password] of entries) {
    if (
      !ACCOUNT_ID.test(id) ||
      id === "local-dashboard" ||
      typeof password !== "string" ||
      password.length < MIN_PASSWORD_LENGTH ||
      password.trim() !== password
    ) {
      throw new Error(
        "REPORTS_ADMIN_PASSWORDS requires valid account IDs and passwords of at least 24 characters",
      );
    }
  }
  if (
    new Set(entries.map(([, password]) => password)).size !== entries.length
  ) {
    throw new Error("Each reports administrator must have a distinct password");
  }
  return new Map(entries);
}

function createAdminAuthenticator(env = process.env) {
  const accounts = new Map(
    [...readAdminPasswords(env)].map(([id, password]) => [
      id,
      digest(password),
    ]),
  );
  const localPassword =
    env.NODE_ENV !== "production" && !accounts.size && env.DASHBOARD_PASSWORD
      ? digest(env.DASHBOARD_PASSWORD)
      : null;

  return (header, isLoopback) => {
    const encoded = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header || "")?.[1];
    if (!encoded) return null;
    const credentials = Buffer.from(encoded, "base64").toString("utf8");
    const separator = credentials.indexOf(":");
    if (separator < 1) return null;
    const id = credentials.slice(0, separator);
    const input = digest(credentials.slice(separator + 1));
    const expected = accounts.get(id);
    const matches = timingSafeEqual(input, expected || emptyDigest);
    if (expected && matches) return id;
    if (isLoopback && localPassword && timingSafeEqual(input, localPassword))
      return "local-dashboard";
    return null;
  };
}

module.exports = { readAdminPasswords, createAdminAuthenticator };
