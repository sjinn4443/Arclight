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

function readReportRoles(env = process.env) {
  const entries = JSON.parse(env.REPORTS_ADMIN_ROLES || "{}");
  if (!entries || typeof entries !== "object" || Array.isArray(entries))
    throw new Error("REPORTS_ADMIN_ROLES must be a JSON object");
  for (const roles of Object.values(entries)) {
    if (
      !Array.isArray(roles) ||
      !roles.length ||
      roles.some((role) => role !== "read" && role !== "delete") ||
      !roles.includes("read")
    ) {
      throw new Error("Reports roles require read and can also allow delete");
    }
  }
  return new Map(Object.entries(entries));
}

function createGatewayAuthenticator(env = process.env) {
  const {
    REPORTS_OIDC_ISSUER: issuer,
    REPORTS_OIDC_AUDIENCE: audience,
    REPORTS_OIDC_JWKS_URL: jwksUrl,
    REPORTS_OIDC_MFA_ACR: mfaAcr,
  } = env;
  if (!issuer && !audience && !jwksUrl && !mfaAcr) return null;
  if (!issuer || !audience || !jwksUrl || !env.REPORTS_ADMIN_HOSTS?.trim())
    throw new Error(
      "Reports OIDC requires issuer, audience, JWKS URL and admin hosts",
    );
  const keyUrl = new URL(jwksUrl);
  if (
    new URL(issuer).protocol !== "https:" ||
    keyUrl.protocol !== "https:" ||
    keyUrl.username ||
    keyUrl.password
  ) {
    throw new Error("Reports OIDC issuer and JWKS must be HTTPS URLs");
  }

  let verifier;
  return async (assertion) => {
    if (typeof assertion !== "string" || !assertion || assertion.length > 8192)
      return null;
    try {
      verifier ||= import("jose").then(({ createRemoteJWKSet, jwtVerify }) => {
        const keySet = createRemoteJWKSet(keyUrl, { timeoutDuration: 2500 });
        return (token) =>
          jwtVerify(token, keySet, {
            issuer,
            audience,
            algorithms: ["RS256", "ES256"],
            requiredClaims: ["sub", "exp", "iat"],
            maxTokenAge: "15m",
          });
      });
      const { payload } = await (await verifier)(assertion);
      const mfa = Array.isArray(payload.amr) && payload.amr.includes("mfa");
      if (!mfa && (!mfaAcr || payload.acr !== mfaAcr)) return null;
      return typeof payload.sub === "string" && payload.sub
        ? payload.sub
        : null;
    } catch {
      return null;
    }
  };
}

module.exports = {
  readAdminPasswords,
  readReportRoles,
  createAdminAuthenticator,
  createGatewayAuthenticator,
};
