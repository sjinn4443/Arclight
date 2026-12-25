import json

import pytest
from starlette.testclient import TestClient

from arclight_reporting.server import app, mcp


@pytest.fixture(scope="module")
def reporting_client():
    with TestClient(app, base_url="http://localhost") as client:
        yield client


def test_reporting_http_requires_separate_service_credential(monkeypatch, reporting_client):
    monkeypatch.delenv("REPORTS_READ_DATABASE_URL", raising=False)
    monkeypatch.delenv("REPORTS_MCP_TOKEN", raising=False)
    client = reporting_client
    assert client.get("/healthz").status_code == 200
    assert client.get("/mcp").status_code == 503
    monkeypatch.setenv("REPORTS_MCP_TOKEN", "test-token-" * 5)
    assert client.get("/mcp").status_code == 401
    assert client.get("/readyz", headers={"X-Arclight-Reporting-Token": "wrong"}).status_code == 401
    result = client.get("/readyz", headers={"X-Arclight-Reporting-Token": "test-token-" * 5})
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


def test_mcp_tool_discovery_survives_sdk_upgrade(monkeypatch, reporting_client):
    monkeypatch.setenv("REPORTS_MCP_TOKEN", "test-token-" * 5)
    monkeypatch.setenv("REPORTS_MCP_AGGREGATE_TOKEN", "aggregate-test-" * 4)
    headers = {
        "X-Arclight-Reporting-Token": "test-token-" * 5,
        "Accept": "application/json, text/event-stream",
    }
    client = reporting_client
    reply = client.post(
        "/mcp",
        headers=headers,
        json={
            "jsonrpc": "2.0",
            "id": 1,
            "method": "initialize",
            "params": {
                "protocolVersion": "2025-11-25",
                "capabilities": {},
                "clientInfo": {"name": "arclight-test", "version": "1"},
            },
        },
    )
    assert reply.status_code == 200
    headers["Mcp-Session-Id"] = reply.headers["Mcp-Session-Id"]
    headers["MCP-Protocol-Version"] = "2025-11-25"
    initialized = client.post(
        "/mcp", headers=headers, json={"jsonrpc": "2.0", "method": "notifications/initialized"}
    )
    assert initialized.status_code == 202
    tools_reply = client.post(
        "/mcp", headers=headers, json={"jsonrpc": "2.0", "id": 2, "method": "tools/list"}
    )
    assert tools_reply.status_code == 200
    switched = client.post(
        "/mcp",
        headers={**headers, "X-Arclight-Reporting-Token": "aggregate-test-" * 4},
        json={"jsonrpc": "2.0", "id": 3, "method": "tools/list"},
    )
    assert switched.status_code == 401
    data_line = next(line for line in tools_reply.text.splitlines() if line.startswith("data: "))
    tools = json.loads(data_line.removeprefix("data: "))["result"]["tools"]

    # Exercise the export role over the HTTP session without calling LibreOffice.
    from types import SimpleNamespace

    from arclight_reporting import server

    monkeypatch.delenv("REPORTS_READ_DATABASE_URL", raising=False)
    monkeypatch.delenv("REPORTS_DB_HOST", raising=False)
    monkeypatch.setattr(
        server,
        "generate_error_report",
        lambda **_kwargs: SimpleNamespace(
            report_id="local-report",
            display_name="aggregate.docx",
            size=100,
            sha256="test-digest",
            page_count=1,
            validation_exceptions=(),
        ),
    )
    export_reply = client.post(
        "/mcp",
        headers=headers,
        json={
            "jsonrpc": "2.0",
            "id": 4,
            "method": "tools/call",
            "params": {"name": "generate_postgres_docx", "arguments": {}},
        },
    )
    assert export_reply.status_code == 200
    export_data = next(line for line in export_reply.text.splitlines() if line.startswith("data: "))
    export_result = json.loads(export_data.removeprefix("data: "))["result"]
    assert not export_result.get("isError")
    assert export_result["content"][1]["uri"] == "arclight-report://local-report"
    assert {tool["name"] for tool in tools} == {
        "health",
        "deployment",
        "backup",
        "usage_statistics",
        "generate_postgres_docx",
    }


@pytest.mark.asyncio
async def test_aggregate_credential_cannot_generate_a_report():
    from arclight_reporting.auth import report_access

    context = report_access.set("aggregate")
    try:
        result = await mcp.call_tool("generate_postgres_docx", {})
    finally:
        report_access.reset(context)
    assert result.is_error
    assert json.loads(result.content[0].text)["error_code"] == "report_export_forbidden"
