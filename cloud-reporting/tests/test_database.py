from contextlib import nullcontext
from datetime import UTC, datetime
from unittest.mock import Mock

from arclight_reporting.database import DatabaseClient, LocationCount, UsageWindow


def test_report_reads_only_aggregate_views(monkeypatch):
    now = datetime(2026, 12, 22, tzinfo=UTC)
    connection = Mock()
    connection.execute.return_value.fetchone.return_value = {"as_of": now}
    connection.execute.return_value.fetchall.side_effect = [
        [{"country": "United States", "events": 1, "total_events": 5}],
        [
            {
                "period": "24_hours",
                "hours": 24,
                "total_profiles": 2,
                "new_profiles": 1,
                "active_profiles": 2,
                "refresh_count_on_active_profiles": 4,
                "ip_events": 3,
                "unique_ips": 2,
                "countries": 1,
            }
        ],
    ]
    database = DatabaseClient("test-database")
    monkeypatch.setattr(database, "_connect", lambda: nullcontext(connection))

    report = database.report_snapshot()
    assert report.as_of == now
    assert report.usage == {"24_hours": UsageWindow(24, 2, 1, 2, 4, 3, 2, 1)}
    assert report.location_events == 5
    assert report.locations == (LocationCount("United States", 1),)

    commands = [call.args[0] for call in connection.execute.call_args_list]
    assert any("public.arclight_usage_summary" in sql for sql in commands)
    assert any("public.arclight_location_summary" in sql for sql in commands)
    assert not any("app_users" in sql or "ip_logs" in sql for sql in commands)
