import json

import pytest
from starlette.testclient import TestClient

from arclight_reporting.server import app, mcp


def test_reporting_http_requires_separate_service_credential(monkeypatch):
    monkeypatch.delenv("REPORTS_READ_DATABASE_URL", raising=False)
    monkeypatch.delenv("REPORTS_MCP_TOKEN", raising=False)
    with TestClient(app) as client:
        assert client.get("/healthz").status_code == 200
        assert client.get("/mcp").status_code == 503
        monkeypatch.setenv("REPORTS_MCP_TOKEN", "test-token-" * 5)
        assert client.get("/mcp").status_code == 401
        assert client.get(
            "/readyz", headers={"X-Arclight-Reporting-Token": "wrong"}
        ).status_code == 401
        result = client.get(
            "/readyz", headers={"X-Arclight-Reporting-Token": "test-token-" * 5}
        )
        assert result.json() == {
            "status": "not_ready",
            "error_code": "database_not_configured",
        }
        assert result.headers["Cache-Control"] == "private, no-store"


@pytest.mark.asyncio
async def test_exactly_five_tools_are_exposed():
    tools = await mcp.list_tools()
    assert {tool.name for tool in tools} == {
        "health",
        "deployment",
        "backup",
        "usage_statistics",
        "generate_postgres_docx",
    }


@pytest.mark.asyncio
async def test_missing_database_returns_non_sensitive_error(monkeypatch):
    monkeypatch.delenv("REPORTS_READ_DATABASE_URL", raising=False)
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:secret@private.example/db")
    result = await mcp.call_tool("health", {})
    payload = json.loads(result.content[0].text)
    assert payload["error_code"] == "reports_read_database_url_not_configured"
    assert "secret" not in result.content[0].text
    assert "private.example" not in result.content[0].text


@pytest.mark.asyncio
async def test_usage_error_does_not_fall_back_to_write_database(monkeypatch):
    monkeypatch.delenv("REPORTS_READ_DATABASE_URL", raising=False)
    monkeypatch.setenv("DATABASE_URL", "postgresql://writer:secret@private.example/db")
    result = await mcp.call_tool("usage_statistics", {})
    payload = json.loads(result.content[0].text)
    assert payload["error_code"] == "reports_read_database_url_not_configured"
