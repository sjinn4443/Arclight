from __future__ import annotations

import json
import logging
from contextlib import asynccontextmanager
from typing import Any

import anyio
from mcp.server import MCPServer
from mcp.server.transport_security import TransportSecuritySettings
from mcp_types import Annotations, CallToolResult, ResourceLink, TextContent, ToolAnnotations
from starlette.requests import Request
from starlette.responses import JSONResponse

from . import __version__
from .auth import ReportingAuthentication, report_access
from .config import Settings
from .database import DatabaseClient, ReportingDatabaseError
from .railway_api import RailwayStatusClient
from .reporting import (
    cleanup_expired_reports,
    find_report,
    generate_error_report,
    generate_report,
)
from .safe import public_error

READ_ONLY = ToolAnnotations(
    readOnlyHint=True,
    destructiveHint=False,
    idempotentHint=True,
    openWorldHint=False,
)
_report_generation_limit = anyio.CapacityLimiter(1)
_report_audit = logging.getLogger("uvicorn.error")

GENERATES_FILE = ToolAnnotations(
    readOnlyHint=False,
    destructiveHint=False,
    idempotentHint=False,
    openWorldHint=False,
)


mcp = MCPServer(
    "Arclight Reporting",
    version=__version__,
    instructions=(
        "Private read-only production reporting. Never repeat identifiers or raw personal "
        "data from report resources in chat. Use aggregate tool results for prose and "
        "give the DOCX resource link directly to the developer."
    ),
)


@mcp.tool(annotations=READ_ONLY)
def health() -> dict[str, Any]:
    """Check service and read-only PostgreSQL health without returning personal data."""
    settings = Settings.from_env()
    if not settings.database_url:
        return public_error("reports_read_database_url_not_configured")
    try:
        database = DatabaseClient(settings.database_url).health()
        return {
            "status": database["status"],
            "service_version": __version__,
            "database": database,
        }
    except ReportingDatabaseError:
        return public_error("database_unreachable")


@mcp.tool(annotations=READ_ONLY)
def deployment() -> dict[str, Any]:
    """Return the running Railway deployment status and deployed Git SHA only."""
    return RailwayStatusClient(Settings.from_env()).deployment()


@mcp.tool(annotations=READ_ONLY)
def backup() -> dict[str, Any]:
    """Return aggregate Railway PostgreSQL volume-backup and schedule health."""
    return RailwayStatusClient(Settings.from_env()).backup()


@mcp.tool(annotations=READ_ONLY)
def usage_statistics() -> dict[str, Any]:
    """Return aggregate 24-hour, 7-day and 30-day PostgreSQL usage statistics."""
    settings = Settings.from_env()
    if not settings.database_url:
        return public_error("reports_read_database_url_not_configured")
    try:
        return DatabaseClient(settings.database_url).usage_statistics()
    except ReportingDatabaseError:
        return public_error("database_unreachable")


@mcp.tool(annotations=GENERATES_FILE, structured_output=False)
async def generate_postgres_docx() -> CallToolResult:
    """Generate and attach the private aggregate PostgreSQL DOCX report."""
    if report_access.get() != "export":
        _report_audit.info("report_generation denied")
        return CallToolResult(
            is_error=True,
            content=[TextContent(text=json.dumps(public_error("report_export_forbidden")))],
        )
    settings = Settings.from_env()

    def create_artifact():
        if not settings.database_url:
            return generate_error_report(
                output_dir=settings.report_output_dir,
                retention_hours=settings.report_retention_hours,
                timezone_name=settings.timezone,
                soffice_binary=settings.soffice_binary,
                error_code="reports_read_database_url_not_configured",
            )
        try:
            snapshot = DatabaseClient(settings.database_url).report_snapshot()
            return generate_report(
                snapshot,
                output_dir=settings.report_output_dir,
                retention_hours=settings.report_retention_hours,
                timezone_name=settings.timezone,
                soffice_binary=settings.soffice_binary,
            )
        except ReportingDatabaseError:
            return generate_error_report(
                output_dir=settings.report_output_dir,
                retention_hours=settings.report_retention_hours,
                timezone_name=settings.timezone,
                soffice_binary=settings.soffice_binary,
                error_code="database_unreachable",
            )

    try:
        _report_generation_limit.acquire_nowait()
    except anyio.WouldBlock:
        return CallToolResult(
            is_error=True,
            content=[TextContent(text=json.dumps(public_error("report_generation_busy")))],
        )

    try:
        artifact = await anyio.to_thread.run_sync(create_artifact)
    except Exception:
        return CallToolResult(
            is_error=True,
            content=[
                TextContent(
                    text=json.dumps(
                        public_error("report_generation_or_render_failed"),
                        separators=(",", ":"),
                    )
                )
            ],
        )

    finally:
        _report_generation_limit.release()

    _report_audit.info("report_generation completed")
    summary = {
        "status": "ok",
        "filename": artifact.display_name,
        "size_bytes": artifact.size,
        "sha256": artifact.sha256,
        "page_count": artifact.page_count,
        "linked_rows_included": False,
        "validation_exceptions": list(artifact.validation_exceptions),
    }
    return CallToolResult(
        content=[
            TextContent(text=json.dumps(summary, separators=(",", ":"))),
            ResourceLink(
                name=artifact.display_name,
                title=artifact.display_name,
                uri=f"arclight-report://{artifact.report_id}",
                description=(
                    "Private aggregate PostgreSQL report."
                ),
                mime_type=(
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                ),
                size=artifact.size,
                annotations=Annotations(audience=["user"], priority=1.0),
            ),
        ]
    )


@mcp.resource(
    "arclight-report://{report_id}",
    name="Arclight PostgreSQL report",
    description="Private generated Word report",
    mime_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
)
def postgres_report_resource(report_id: str) -> bytes:
    if report_access.get() != "export":
        _report_audit.info("report_download denied")
        raise PermissionError("report_export_forbidden")
    settings = Settings.from_env()
    path = find_report(
        settings.report_output_dir, report_id, settings.report_retention_hours
    )
    if path is None:
        raise FileNotFoundError("report_not_found")
    content = path.read_bytes()
    _report_audit.info("report_download completed")
    return content


@mcp.custom_route("/healthz", methods=["GET"], include_in_schema=False)
async def health_route(_: Request) -> JSONResponse:
    return JSONResponse({"status": "ok", "version": __version__})


@mcp.custom_route("/readyz", methods=["GET"], include_in_schema=False)
async def readiness_route(_: Request) -> JSONResponse:
    settings = Settings.from_env()
    if not settings.database_url:
        return JSONResponse(
            {"status": "not_ready", "error_code": "database_not_configured"},
            status_code=503,
        )
    try:
        result = await anyio.to_thread.run_sync(DatabaseClient(settings.database_url).health)
        status = 200 if result["status"] == "ok" else 503
        return JSONResponse({"status": result["status"]}, status_code=status)
    except ReportingDatabaseError:
        return JSONResponse(
            {"status": "not_ready", "error_code": "database_unreachable"},
            status_code=503,
        )


_settings = Settings.from_env()
app = mcp.streamable_http_app(
    streamable_http_path="/mcp",
    json_response=False,
    stateless_http=False,
    session_idle_timeout=900,
    max_sessions=64,
    host="0.0.0.0",
    transport_security=TransportSecuritySettings(
        enable_dns_rebinding_protection=True,
        allowed_hosts=list(_settings.allowed_hosts),
        allowed_origins=[],
    ),
)
app.add_middleware(ReportingAuthentication)
_mcp_lifespan = app.router.lifespan_context


async def _prune_reports_periodically() -> None:
    while True:
        await anyio.to_thread.run_sync(
            cleanup_expired_reports,
            _settings.report_output_dir,
            _settings.report_retention_hours,
        )
        await anyio.sleep(3600)


@asynccontextmanager
async def _lifespan(application):
    async with _mcp_lifespan(application), anyio.create_task_group() as tasks:
        tasks.start_soon(_prune_reports_periodically)
        try:
            yield
        finally:
            tasks.cancel_scope.cancel()


app.router.lifespan_context = _lifespan
