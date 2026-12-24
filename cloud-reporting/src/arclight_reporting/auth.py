from __future__ import annotations

import hmac
import os
import re
from collections import OrderedDict
from contextvars import ContextVar

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse

report_access: ContextVar[str | None] = ContextVar("report_access", default=None)


def valid_service_token(value: str) -> bool:
    return bool(re.fullmatch(r"[A-Za-z0-9_-]{43,128}", value))


class ReportingAuthentication:
    def __init__(self, app):
        self.app = app
        self.session_roles: OrderedDict[str, str] = OrderedDict()

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or (
            scope["path"] == "/healthz" and scope["method"] in {"GET", "HEAD"}
        ):
            await self.app(scope, receive, send)
            return

        credentials = {
            role: value
            for role, value in {
                "export": os.getenv("REPORTS_MCP_TOKEN", ""),
                "aggregate": os.getenv("REPORTS_MCP_AGGREGATE_TOKEN", ""),
            }.items()
            if valid_service_token(value)
        }
        if not credentials or len(set(credentials.values())) != len(credentials):
            await JSONResponse(
                {"error": "reporting_auth_unavailable"},
                status_code=503,
                headers={"Cache-Control": "no-store"},
            )(scope, receive, send)
            return

        headers = Headers(scope=scope)
        supplied = headers.getlist("x-arclight-reporting-token")
        role = None
        if len(supplied) == 1:
            for name, expected in credentials.items():
                if hmac.compare_digest(supplied[0].encode("latin-1"), expected.encode("ascii")):
                    role = name
        session = headers.get("mcp-session-id")
        if not role or (session and self.session_roles.get(session) != role):
            await JSONResponse(
                {"error": "reporting_auth_required"},
                status_code=401,
                headers={"Cache-Control": "no-store"},
            )(scope, receive, send)
            return

        async def send_private(message):
            if message["type"] == "http.response.start":
                response_headers = MutableHeaders(scope=message)
                response_headers["Cache-Control"] = "private, no-store"
                if issued_session := response_headers.get("mcp-session-id"):
                    self.session_roles[issued_session] = role
                    self.session_roles.move_to_end(issued_session)
                    if len(self.session_roles) > 256:
                        self.session_roles.popitem(last=False)
            await send(message)

        context = report_access.set(role)
        try:
            await self.app(scope, receive, send_private)
        finally:
            report_access.reset(context)
