from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import pytest

from arclight_reporting.railway_api import RailwayStatusClient


@pytest.mark.parametrize(
    ("backup_age", "daily", "status"),
    [(12, True, "ok"), (37, True, "degraded"), (12, False, "degraded")],
)
def test_backup_health_requires_a_fresh_backup_and_daily_schedule(
    monkeypatch, backup_age, daily, status
):
    settings = SimpleNamespace(
        postgres_volume_instance_id="test-volume", railway_project_token="test"
    )
    client = RailwayStatusClient(settings)
    monkeypatch.setattr(
        client,
        "_query",
        lambda *_: {
            "volumeInstanceBackupList": [
                {"createdAt": (datetime.now(UTC) - timedelta(hours=backup_age)).isoformat()}
            ],
            "volumeInstanceBackupScheduleList": [{"kind": "daily" if daily else "weekly"}],
        },
    )
    assert client.backup()["status"] == status
