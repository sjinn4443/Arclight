#!/bin/sh
set -eu

umask 077
if [ -n "${REPORTS_DB_CA_CERT:-}" ]; then
    ca_dir="$(mktemp -d)"
    printf '%s\n' "$REPORTS_DB_CA_CERT" > "$ca_dir/root.crt"
    chgrp arclight "$ca_dir" "$ca_dir/root.crt"
    chmod 0750 "$ca_dir"
    chmod 0640 "$ca_dir/root.crt"
    export REPORTS_DB_CA_FILE="$ca_dir/root.crt"
fi
mkdir -p "${REPORT_OUTPUT_DIR:-/data/reports}"
chown -R arclight:arclight "${REPORT_OUTPUT_DIR:-/data/reports}"
export HOME=/app
exec setpriv --reuid=arclight --regid=arclight --init-groups --no-new-privs \
    python -m arclight_reporting

