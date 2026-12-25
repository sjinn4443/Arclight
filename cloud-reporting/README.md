# Arclight cloud reporting

Private, read-only MCP reporting service intended for Railway private networking and OpenAI Secure MCP Tunnel. It exposes exactly five tools:

- `health`
- `deployment`
- `backup`
- `usage_statistics`
- `generate_postgres_docx`

The DOCX contains aggregate usage and location counts. The service reads country totals and usage metrics from two database views. The tool returns aggregate QA details and an MCP resource link. Previously issued links for row-level DOCX files expire with the upgrade.

## Required Railway configuration

Apply [the aggregate SQL and role](sql/readonly_role.sql) as the schema owner. Create a distinct login and grant it `arclight_reporting_aggregate`. Verify that the login can select both aggregate views and has no read or write privileges on the base tables. Populate the service with that login's credentials. Keep the old login available until the replacement service passes its readiness check.

Set these variables on the reporting service:

| Variable                      | Purpose                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `REPORTS_READ_DATABASE_URL`   | Optional dedicated read-only PostgreSQL connection string                            |
| `REPORTS_DB_HOST`             | Read-only PostgreSQL host when using split variables                                 |
| `REPORTS_DB_PORT`             | Read-only PostgreSQL port when using split variables                                 |
| `REPORTS_DB_NAME`             | Read-only PostgreSQL database name when using split variables                        |
| `REPORTS_DB_USER`             | Dedicated read-only PostgreSQL login                                                 |
| `REPORTS_DB_PASSWORD`         | Dedicated read-only login password, stored as a Railway secret                       |
| `REPORTS_DB_CA_CERT`          | PEM CA certificate for a database using a private CA                                 |
| `REPORT_OUTPUT_DIR`           | Final report directory, normally `/data/reports`                                     |
| `REPORT_RETENTION_HOURS`      | Report lifetime before downloads stop and cleanup removes the file, default 168      |
| `REPORTS_MCP_TOKEN`           | Allows aggregate tools, aggregate DOCX generation and download                       |
| `REPORTS_MCP_AGGREGATE_TOKEN` | Optional distinct token for status and usage tools only                              |
| `POSTGRES_VOLUME_INSTANCE_ID` | Railway Postgres volume instance for backup checks                                   |
| `RAILWAY_PROJECT_TOKEN`       | Project-scoped token used only for read-only Railway GraphQL checks                  |
| `MCP_ALLOWED_HOSTS`           | Comma-separated private MCP Host values if automatic Railway values are insufficient |

Database connections use `sslmode=verify-full`. Use a hostname listed on the server certificate. Supply the trusted CA as multiline PEM in `REPORTS_DB_CA_CERT` for a private CA, or set `REPORTS_DB_CA_FILE` to an existing CA file in the container.

Attach a Railway volume at `/data/reports`. Reports are mode `0600`; staging PDF and page images are deleted after every render-and-inspect pass. The report includes country totals and does not query individual IP addresses.

## Secure MCP Tunnel worker

Run a second Railway service from the pinned official image:

```text
ghcr.io/openai/tunnel-client:v0.0.12
```

Keep `CONTROL_PLANE_API_KEY` and `CONTROL_PLANE_TUNNEL_ID` as Railway secrets. Point `MCP_SERVER_URL` at the reporting service's private URL ending in `/mcp`, set `MCP_STARTUP_WAIT_TIMEOUT=120s`, `LOG_LEVEL=info`, `LOG_FORMAT=json` and `HEALTH_LISTEN_ADDR=:8080`. Do not create a public domain for either service.

Set the same `REPORTS_MCP_TOKEN` secret on both services before deploying the
authentication change. On the tunnel worker set
both `MCP_EXTRA_HEADERS` and `MCP_DISCOVERY_EXTRA_HEADERS` to
`X-Arclight-Reporting-Token: env:REPORTS_MCP_TOKEN`.
The reporting service requires this header on MCP requests and its `/readyz`
probe. The Railway `/healthz` probe stays available without a credential. Configure backup alerts to notify the on-call team when `backup` is degraded or unknown. A healthy backup requires a daily schedule and a backup no more than 36 hours old.

## Verification

```bash
python -m pytest -q
ruff check src tests
```

The production smoke test must confirm the service and tunnel health and readiness, rejection of MCP requests with missing credentials, exactly five discovered MCP tools through the authenticated tunnel, aggregate-only responses, matching GitHub and deployment SHAs, read-only database grants, current backup status and a rendered DOCX whose staging files have been removed.
