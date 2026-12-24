import os
import uuid
from datetime import UTC, datetime, timedelta
from pathlib import Path
from zipfile import ZipFile

import pytest

from arclight_reporting.database import LocationCount, ReportSnapshot, UsageWindow
from arclight_reporting.reporting import (
    _scrub_docx_metadata,
    build_report_document,
    cleanup_expired_reports,
    find_report,
    generate_report,
)

NOW = datetime(2026, 8, 24, 9, 0, tzinfo=UTC)


def snapshot() -> ReportSnapshot:
    usage = UsageWindow(24, 2, 1, 2, 4, 3, 2, 1)
    return ReportSnapshot(
        as_of=NOW,
        usage={"24_hours": usage, "7_days": usage, "30_days": usage},
        locations=(LocationCount("United States", 1),),
        location_events=1,
    )


def test_docx_metadata_is_scrubbed(tmp_path: Path):
    path = tmp_path / "report.docx"
    document = build_report_document(snapshot(), timezone_name="Europe/London")
    document.save(path)
    _scrub_docx_metadata(path)

    with ZipFile(path) as archive:
        core = archive.read("docProps/core.xml").decode("utf-8")
        app = archive.read("docProps/app.xml").decode("utf-8")
        assert "Example Person" not in core
        assert "creator" not in core
        assert "lastModifiedBy" not in core
        assert "<Company>" not in app or "<Company></Company>" in app
        assert "docProps/custom.xml" not in archive.namelist()


def test_docx_contains_usage_and_locations_without_raw_ip(tmp_path: Path):
    path = tmp_path / "report.docx"
    document = build_report_document(snapshot(), timezone_name="Europe/London")
    document.save(path)
    with ZipFile(path) as archive:
        xml = archive.read("word/document.xml").decode("utf-8")
    assert "Usage at a glance" in xml
    assert "Location summary" in xml
    assert "United States" in xml
    assert "192.0.2.42" not in xml
    assert "Profile ID" not in xml
    assert "Latest profile and IP rows" not in xml


def test_legacy_report_cannot_be_downloaded(tmp_path: Path):
    report_id = str(uuid.uuid4())
    old_report = tmp_path / f"Arclight_Postgres_Report_test_{report_id}.docx"
    old_report.write_bytes(b"old report")
    assert find_report(tmp_path, report_id, 168) is None


def test_find_report_rejects_bad_identifier(tmp_path: Path):
    assert find_report(tmp_path, "../../secret", 168) is None


def test_expired_report_is_inaccessible_before_cleanup(tmp_path: Path):
    report_id = str(uuid.uuid4())
    report = tmp_path / f"Arclight_Postgres_Report_Aggregate_test_{report_id}.docx"
    report.write_bytes(b"test report")
    assert find_report(tmp_path, report_id, 168) == report
    expired_at = (datetime.now(UTC) - timedelta(days=8)).timestamp()
    os.utime(report, (expired_at, expired_at))
    assert find_report(tmp_path, report_id, 168) is None
    cleanup_expired_reports(tmp_path, 168)
    assert not report.exists()


def test_publishes_aggregate_docx_on_output_volume(tmp_path: Path, monkeypatch):
    from arclight_reporting import reporting

    output = tmp_path / "reports"

    def render(path, _binary):
        assert path.parent.parent == output
        assert path.is_file()
        return 1

    monkeypatch.setattr(reporting, "_render_and_inspect", render)
    artifact = generate_report(
        snapshot(),
        output_dir=output,
        retention_hours=168,
        timezone_name="Europe/London",
        soffice_binary="unused",
    )
    assert find_report(output, artifact.report_id, 168) == artifact.path
    assert tuple(output.iterdir()) == (artifact.path,)


@pytest.mark.skipif(
    not __import__("os").environ.get("RUN_DOCX_RENDER_TEST"),
    reason="requires LibreOffice",
)
def test_full_report_is_rendered_and_every_page_checked(tmp_path: Path, monkeypatch):
    soffice = __import__("os").environ["SOFFICE_BINARY"]
    artifact = generate_report(
        snapshot(),
        output_dir=tmp_path,
        retention_hours=168,
        timezone_name="Europe/London",
        soffice_binary=soffice,
    )
    assert artifact.path.is_file()
    assert artifact.page_count >= 1
    assert artifact.path.stat().st_mode & 0o777 == 0o600
    assert find_report(tmp_path, artifact.report_id, 168) == artifact.path
    assert not list(tmp_path.glob("*.pdf"))
    assert not list(tmp_path.glob("*.png"))
