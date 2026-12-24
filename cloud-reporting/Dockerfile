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

