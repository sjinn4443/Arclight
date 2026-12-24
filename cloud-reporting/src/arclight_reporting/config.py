from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from psycopg.conninfo import conninfo_to_dict, make_conninfo


def _positive_int(name: str, default: int, minimum: int = 1) -> int:
    try:
        value = int(os.getenv(name, str(default)))
    except ValueError:
        return default
    return max(value, minimum)


def _csv(name: str, default: tuple[str, ...]) -> tuple[str, ...]:
    raw = os.getenv(name, "")
    values = tuple(value.strip() for value in raw.split(",") if value.strip())
    return values or default


def _database_conninfo() -> str:
    direct_url = os.getenv("REPORTS_READ_DATABASE_URL", "").strip()
    ca_file = os.getenv("REPORTS_DB_CA_FILE", "").strip()
    connection = conninfo_to_dict(direct_url) if direct_url else {}
    tls_options = {
        "sslmode": "verify-full",
        "gssencmode": "disable",
        "sslrootcert": ca_file or connection.get("sslrootcert") or "system",
    }
    if direct_url:
        return make_conninfo(direct_url, **tls_options)

    components = {
        "host": os.getenv("REPORTS_DB_HOST", "").strip(),
        "port": os.getenv("REPORTS_DB_PORT", "").strip(),
        "dbname": os.getenv("REPORTS_DB_NAME", "").strip(),
        "user": os.getenv("REPORTS_DB_USER", "").strip(),
        "password": os.getenv("REPORTS_DB_PASSWORD", ""),
    }
    if not all(components.values()):
        return ""

    return make_conninfo(**components, **tls_options)


@dataclass(frozen=True, slots=True)
class Settings:
    database_url: str
    report_output_dir: Path
    report_retention_hours: int
    soffice_binary: str
    railway_api_url: str
    railway_project_token: str
    railway_project_id: str
    railway_environment_id: str
    railway_service_id: str
    railway_deployment_id: str
    railway_git_commit_sha: str
    postgres_volume_instance_id: str
    allowed_hosts: tuple[str, ...]
    timezone: str

    @classmethod
    def from_env(cls) -> Settings:
        private_domain = os.getenv("RAILWAY_PRIVATE_DOMAIN", "").strip()
        default_hosts = ["localhost", "localhost:*", "127.0.0.1", "127.0.0.1:*"]
        if private_domain:
            default_hosts.extend((private_domain, f"{private_domain}:*"))

        return cls(
            database_url=_database_conninfo(),
            report_output_dir=Path(os.getenv("REPORT_OUTPUT_DIR", "/data/reports")),
            report_retention_hours=_positive_int("REPORT_RETENTION_HOURS", 168),
            soffice_binary=os.getenv("SOFFICE_BINARY", "libreoffice").strip() or "libreoffice",
            railway_api_url=os.getenv(
                "RAILWAY_API_URL", "https://backboard.railway.com/graphql/v2"
            ).strip(),
            railway_project_token=os.getenv("RAILWAY_PROJECT_TOKEN", "").strip(),
            railway_project_id=os.getenv("RAILWAY_PROJECT_ID", "").strip(),
            railway_environment_id=os.getenv("RAILWAY_ENVIRONMENT_ID", "").strip(),
            railway_service_id=os.getenv("RAILWAY_SERVICE_ID", "").strip(),
            railway_deployment_id=os.getenv("RAILWAY_DEPLOYMENT_ID", "").strip(),
            railway_git_commit_sha=os.getenv("RAILWAY_GIT_COMMIT_SHA", "").strip(),
            postgres_volume_instance_id=os.getenv("POSTGRES_VOLUME_INSTANCE_ID", "").strip(),
            allowed_hosts=_csv("MCP_ALLOWED_HOSTS", tuple(default_hosts)),
            timezone=os.getenv("REPORT_TIMEZONE", "Europe/London").strip() or "Europe/London",
        )
