# `security/`

This folder contains security-related helpers and middleware for the Arclight Express server.

## Current state

Security policy is split between reusable helpers here and route wiring in `server.cjs`.

## Files

- `rateLimit.cjs`
  - Route-specific limits for reports/admin, telemetry writes, location lookup, app version, and the offline manifest.
  - Production uses the configured Redis service for administrator, telemetry, reminder and video download limits. Administrator requests have separate IP and authenticated-user limits.

- `csp.cjs`
  - Exports the active main-app and reports/admin CSP middleware used by `server.cjs`.

- `telemetry-policy.cjs`
  - Centralizes telemetry host gating and a strict server-side payload allowlist.
  - Client identity, email, country, area, city, GPS, and coordinate fields are ignored.
  - Production telemetry writes require an explicit host allowlist.

- `telemetry-guard.cjs`
  - Issues and verifies a signed HttpOnly telemetry cookie using the dedicated `TELEMETRY_TOKEN_SECRET`.
  - Requires exact-origin proof and derives a stable server-owned profile ID from the cookie.

- `runtime-config.cjs`
  - In every environment, requires an independent 24+ character dashboard password and 32+ character telemetry secret, rejects placeholders/reuse, and validates `TRUST_PROXY`.
  - Also rejects unsafe production storage/TLS settings.

- `privacy.cjs`
  - Centralizes retention defaults and IP masking for dashboard responses and NDJSON fallback storage.
  - PostgreSQL intentionally retains raw IP with only resolved country name and timestamp.

- Route rate limits
  - Public telemetry writes are capped at 15 requests per 15 minutes per IP for each write route.
  - IP-country lookup, version metadata, offline manifests, and reports/admin routes have separate limits.

- `EMERGENCY_PLAN.md`
  - Operator runbook for `EMERGENCY_MODE`, admin IP allowlisting, and incident recovery expectations.

- `cors.cjs`, `csrf.cjs`
  - Reserved modules; telemetry routes use the stricter exact-origin cookie guard.

## Recommended production hardening

- Production reports require a dedicated admin hostname, an MFA identity gateway and approved client addresses in `ADMIN_ALLOWED_IPS`. Map signed identity subjects to their read and delete permissions using `REPORTS_ADMIN_ROLES`. Leave production reports closed until these settings and the dedicated read DB role are verified.
- Use `DASHBOARD_PASSWORD` for local loopback access or `REPORTS_ADMIN_PASSWORDS` for named non-production administrators. Generate `TELEMETRY_TOKEN_SECRET` separately.
- Keep the structured `admin_access` logs in an access-controlled log sink. They record the authenticated account ID, route pattern, method and status. Successful deletion details are also recorded by the storage backend.
- Keep telemetry writes restricted to production plus the configured host allowlist.
- Keep `TRUST_PROXY` disabled unless the exact trusted hop count is known. The current Railway topology uses `TRUST_PROXY=1`.
- Keep development bound to loopback; add non-loopback administrator clients explicitly to `ADMIN_ALLOWED_IPS`.
- Enable external IP-country lookup only with `ENABLE_IP_LOCATION_LOOKUP=true`.
- Keep `TELEMETRY_RETENTION_DAYS` and `REPORTS_AUDIT_RETENTION_DAYS` aligned with your privacy policy.
- Use read-only and admin DB credentials separately for local reports when possible.
- Keep real secrets in `.env` or deployment secrets, never in tracked files or frontend code.

## Railway rollout

1. Confirm a recent backup is recoverable in an isolated Postgres service. Keep an encrypted copy outside the production Postgres and Redis volumes. Verify the on-call team receives failure and stale-backup alerts. The live service should stay online during the restore drill.
2. Configure the public Postgres root CA in `DB_CA_CERT` for the web service and `REPORTS_DB_CA_CERT` for Cloud Reporting. Use the Railway internal hostname present in the server certificate. Stage both as part of the deployment that supports verified TLS.
3. Verify the dedicated read accounts already provisioned for each service. The web display uses `REPORTS_READ_DATABASE_URL`. Apply the reporting aggregate-view SQL as the schema owner, then set the reporting service's split DB variables to its aggregate-only account. Keep any delete-capable login separate and leave deletion disabled unless required. Confirm the aggregate role cannot access raw tables.
4. Deploy the aggregate-only report code, then connect the service and tunnel tokens with Railway secrets. Verify anonymous requests fail, the intended tool call succeeds, and any old detailed report URIs return a missing-resource error. Keep Cloud Reporting and the tunnel private.
5. Monitor the web `/readyz` response for the DB check and `/healthz` for process liveness. Monitor the reporting backup check for a daily schedule and a fresh backup. Confirm both public web addresses behave as intended. Only configure specific proxy IP ranges after measuring the actual ingress path.
6. Check the published deployment SHA, its web and reporting CI results, and the application logs. Smoke-test the normal learning path, telemetry writes, dashboard privacy, and a regular video download. The previous application revision and its known-good Railway variables are the rollback baseline.

See also:

- [`reports/README.md`](../reports/README.md)
- [`EMERGENCY_PLAN.md`](./EMERGENCY_PLAN.md)
- [`securitytest/README.md`](../securitytest/README.md)
