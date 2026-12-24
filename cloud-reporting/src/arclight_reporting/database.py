from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import datetime
from typing import Any

import psycopg
from psycopg.rows import dict_row


class ReportingDatabaseError(RuntimeError):
    """Deliberately carries no underlying database message."""


@dataclass(frozen=True, slots=True)
class LocationCount:
    country: str
    events: int


@dataclass(frozen=True, slots=True)
class UsageWindow:
    hours: int
    total_profiles: int
    new_profiles: int
    active_profiles: int
    refresh_count_on_active_profiles: int
    ip_events: int
    unique_ips: int
    countries: int


@dataclass(frozen=True, slots=True)
class ReportSnapshot:
    as_of: datetime
    usage: dict[str, UsageWindow]
    locations: tuple[LocationCount, ...]
    location_events: int


class DatabaseClient:
    def __init__(self, database_url: str):
        self._database_url = database_url

    @contextmanager
    def _connect(self) -> Iterator[psycopg.Connection[dict[str, Any]]]:
        if not self._database_url:
            raise ReportingDatabaseError("database_not_configured")
        try:
            with psycopg.connect(
                self._database_url,
                row_factory=dict_row,
                connect_timeout=10,
                application_name="arclight-cloud-reporting",
                options=(
                    "-c default_transaction_read_only=on "
                    "-c statement_timeout=30000 -c lock_timeout=5000"
                ),
            ) as connection:
                yield connection
        except ReportingDatabaseError:
            raise
        except Exception as exc:
            raise ReportingDatabaseError("database_unreachable") from exc

    def health(self) -> dict[str, Any]:
        with self._connect() as connection:
            row = connection.execute(
                """
                SELECT
                  current_setting('transaction_read_only') = 'on' AS read_only_session,
                  NOT (r.rolsuper OR r.rolcreaterole OR r.rolcreatedb OR
                       r.rolreplication OR r.rolbypassrls) AS least_privilege_role,
                  has_table_privilege(current_user, 'public.arclight_usage_summary', 'SELECT')
                    AS can_read_usage,
                  has_table_privilege(current_user, 'public.arclight_location_summary', 'SELECT')
                    AS can_read_location_totals,
                  NOT has_any_column_privilege(current_user, 'public.app_users', 'SELECT')
                    AS cannot_read_profiles,
                  NOT has_any_column_privilege(current_user, 'public.ip_logs', 'SELECT')
                    AS cannot_read_raw_ips,
                  NOT has_table_privilege(
                    current_user, 'public.app_users', 'INSERT,UPDATE,DELETE,TRUNCATE'
                  ) AS cannot_write_users,
                  NOT has_table_privilege(
                    current_user, 'public.ip_logs', 'INSERT,UPDATE,DELETE,TRUNCATE'
                  ) AS cannot_write_ips,
                  NOT has_schema_privilege(current_user, 'public', 'CREATE')
                    AS cannot_create_in_public,
                  NOT has_database_privilege(current_user, current_database(), 'CREATE')
                    AS cannot_create_database_objects
                FROM pg_roles r
                WHERE r.rolname = current_user
                """
            ).fetchone()
            checks = dict(row or {})
            return {
                "status": "ok" if checks and all(checks.values()) else "degraded",
                "checks": checks,
            }

    @staticmethod
    def _usage_windows(connection: psycopg.Connection[dict[str, Any]]) -> dict[str, UsageWindow]:
        rows = connection.execute(
            "SELECT * FROM public.arclight_usage_summary ORDER BY hours"
        ).fetchall()
        return {
            row["period"]: UsageWindow(
                hours=int(row["hours"]),
                total_profiles=int(row["total_profiles"]),
                new_profiles=int(row["new_profiles"]),
                active_profiles=int(row["active_profiles"]),
                refresh_count_on_active_profiles=int(row["refresh_count_on_active_profiles"]),
                ip_events=int(row["ip_events"]),
                unique_ips=int(row["unique_ips"]),
                countries=int(row["countries"]),
            )
            for row in rows
        }

    def usage_statistics(self) -> dict[str, Any]:
        with self._connect() as connection:
            connection.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
            as_of = connection.execute("SELECT transaction_timestamp() AS as_of").fetchone()[
                "as_of"
            ]
            windows = self._usage_windows(connection)
            return {
                "status": "ok",
                "as_of": as_of.isoformat(),
                "periods": {
                    key: {
                        "total_profiles": value.total_profiles,
                        "new_profiles": value.new_profiles,
                        "active_profiles": value.active_profiles,
                        "refresh_count_on_active_profiles": value.refresh_count_on_active_profiles,
                        "ip_events": value.ip_events,
                        "unique_ips": value.unique_ips,
                        "countries": value.countries,
                    }
                    for key, value in windows.items()
                },
            }

    def report_snapshot(self) -> ReportSnapshot:
        with self._connect() as connection:
            connection.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
            as_of = connection.execute("SELECT transaction_timestamp() AS as_of").fetchone()[
                "as_of"
            ]
            rows = connection.execute(
                """
                SELECT country, events, sum(events) OVER () AS total_events
                FROM public.arclight_location_summary
                ORDER BY events DESC, country
                LIMIT 20
                """
            ).fetchall()
            return ReportSnapshot(
                as_of=as_of,
                usage=self._usage_windows(connection),
                locations=tuple(LocationCount(row["country"], int(row["events"])) for row in rows),
                location_events=int(rows[0]["total_events"]) if rows else 0,
            )
