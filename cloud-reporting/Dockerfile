# Rebuild the current Alpine SQLite package with FTS5 disabled. Keep the
# distro's security backport and other runtime features.
FROM alpine:3.25 AS reporting-sqlite

RUN apk add --no-cache build-base patch readline-dev

ADD --checksum=sha256:926ef8d3eab93fbf6e06011901273eec076b25594a4e1cdadd50c987f4f6d64e https://www.sqlite.org/2026/sqlite-autoconf-3540100.tar.gz /tmp/sqlite.tar.gz
ADD --checksum=sha256:46e7e7b7a337c404363e8129ff904dabfdef5c01a45bcb9b54c08354c84efd84f https://raw.githubusercontent.com/alpinelinux/aports/ddb607fc6a9760030870a64faf14e207f5aa8b4c/main/sqlite/CVE-2026-119586.patch /tmp/sqlite-backport.patch

RUN tar -xzf /tmp/sqlite.tar.gz -C /tmp \
    && cd /tmp/sqlite-autoconf-3540100 \
    && patch -p1 < /tmp/sqlite-backport.patch \
    && CFLAGS="-O2 -fstack-protector-strong -D_FORTIFY_SOURCE=3 -DSQLITE_ENABLE_FTS3_PARENTHESIS -DSQLITE_ENABLE_COLUMN_METADATA -DSQLITE_SECURE_DELETE -DSQLITE_ENABLE_UNLOCK_NOTIFY -DSQLITE_ENABLE_RTREE -DSQLITE_ENABLE_GEOPOLY -DSQLITE_USE_URI -DSQLITE_ENABLE_DBSTAT_VTAB -DSQLITE_SOUNDEX -DSQLITE_MAX_VARIABLE_NUMBER=250000" \
       ./configure --prefix=/usr --enable-threadsafe --enable-readline --enable-session --enable-fts3 --enable-fts4 --disable-fts5 --soname=legacy \
    && make -j2 \
    && make DESTDIR=/tmp/sqlite-install install \
    && mkdir /out \
    && cp -L /tmp/sqlite-install/usr/lib/libsqlite3.so.0 /out/libsqlite3.so.0

FROM python:3.12-alpine3.25

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    REPORT_OUTPUT_DIR=/data/reports \
    REPORT_TIMEZONE=Europe/London \
    PORT=8000

RUN apk upgrade --no-cache \
    && apk add --no-cache \
       libreoffice-writer \
       font-dejavu \
       font-liberation \
       font-noto \
       font-noto-cjk \
       setpriv \
       tini \
       tzdata

# Keep the package's dependency information and replace its shared library.
# If Alpine ships a different version, review it before using this temporary
# build so we never silently replace a newer vendor library.
COPY --from=reporting-sqlite /out/libsqlite3.so.0 /tmp/reporting-libsqlite3.so
RUN apk list --installed sqlite-libs | grep -q '^sqlite-libs-3\.54\.1-r1 ' \
    && install -m 0755 /tmp/reporting-libsqlite3.so "$(readlink -f /usr/lib/libsqlite3.so.0)" \
    && rm /tmp/reporting-libsqlite3.so

RUN addgroup -S arclight \
    && adduser -S -D -h /app -G arclight arclight

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY pyproject.toml ./
COPY src ./src
RUN pip install --no-cache-dir --no-deps .

COPY docker-entrypoint.sh /usr/local/bin/arclight-reporting-entrypoint
RUN chmod 0755 /usr/local/bin/arclight-reporting-entrypoint

EXPOSE 8000

ENTRYPOINT ["/sbin/tini", "--", "/usr/local/bin/arclight-reporting-entrypoint"]

