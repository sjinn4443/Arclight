const { checkServerIdentity } = require("node:tls");

const SSL_PARAMETERS = new Set([
  "ssl",
  "sslmode",
  "sslcert",
  "sslkey",
  "sslrootcert",
  "uselibpqcompat",
]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function postgresConnectionOptions(connectionString, env = process.env) {
  const address = new URL(connectionString);
  const hostname = (
    address.searchParams.get("host") || address.hostname
  ).replace(/^\[|\]$/g, "");
  // pg otherwise replaces the explicit TLS options with the URL's SSL options.
  for (const name of [...address.searchParams.keys()]) {
    if (SSL_PARAMETERS.has(name.toLowerCase()))
      address.searchParams.delete(name);
  }

  const ca = String(env.DB_CA_CERT || "")
    .trim()
    .replace(/\\n/g, "\n");
  const production = env.NODE_ENV === "production";
  const localWithoutTls = !ca && LOCAL_HOSTS.has(hostname.toLowerCase());
  if (!production && (env.DB_SSL === "disable" || localWithoutTls))
    return { connectionString: address.href, ssl: false };

  return {
    connectionString: address.href,
    ssl: {
      rejectUnauthorized:
        production || Boolean(ca) || env.DB_SSL_ALLOW_SELF_SIGNED !== "true",
      ...(ca ? { ca } : {}),
      checkServerIdentity: (_serverName, certificate) =>
        checkServerIdentity(hostname, certificate),
    },
  };
}

module.exports = { postgresConnectionOptions };
