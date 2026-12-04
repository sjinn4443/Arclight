from __future__ import annotations

import hmac
import os
import re

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse


class ReportingAuthentication:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or (
            scope["path"] == "/healthz" and scope["method"] in {"GET", "HEAD"}
        ):
            await self.app(scope, receive, send)
            return

        expected = os.getenv("REPORTS_MCP_TOKEN", "")
        if not re.fullmatch(r"[A-Za-z0-9_-]{43,128}", expected):
            await JSONResponse(
                {"error": "reporting_auth_unavailable"},
                status_code=503,
                headers={"Cache-Control": "no-store"},
            )(scope, receive, send)
            return

        supplied = Headers(scope=scope).getlist("x-arclight-reporting-token")
        if len(supplied) != 1 or not hmac.compare_digest(
            supplied[0].encode("latin-1"), expected.encode("ascii")
        ):
            await JSONResponse(
                {"error": "reporting_auth_required"},
                status_code=401,
                headers={"Cache-Control": "no-store"},
            )(scope, receive, send)
            return

        async def send_private(message):
            if message["type"] == "http.response.start":
                MutableHeaders(scope=message)["Cache-Control"] = "private, no-store"
            await send(message)

        await self.app(scope, receive, send_private)
