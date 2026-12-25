from __future__ import annotations

import os
import socket

import uvicorn


def main() -> None:
    port = int(os.getenv("PORT", "8000"))
    config = uvicorn.Config(
        "arclight_reporting.server:app",
        access_log=False,
        log_level=os.getenv("LOG_LEVEL", "info").lower(),
        proxy_headers=False,
    )
    # Railway private DNS may resolve to IPv6 even when liveness uses IPv4.
    if socket.has_dualstack_ipv6():
        listener = socket.create_server(("::", port), family=socket.AF_INET6, dualstack_ipv6=True)
    else:
        listener = socket.create_server(("0.0.0.0", port))

    with listener:
        uvicorn.Server(config).run(sockets=[listener])


if __name__ == "__main__":
    main()
