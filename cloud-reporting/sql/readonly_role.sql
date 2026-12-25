\set ON_ERROR_STOP on

BEGIN;

-- Run as the schema owner. Grant the new role to a distinct login before
-- moving Cloud Reporting over, then retire the previous login separately.
DO $role$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = 'arclight_reporting_aggregate'
  ) THEN
    CREATE ROLE arclight_reporting_aggregate
      NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT
      NOREPLICATION NOBYPASSRLS;
  END IF;
END
$role$;

CREATE OR REPLACE VIEW public.arclight_usage_summary AS
SELECT periods.period, periods.hours, profiles.*, ips.*
FROM (VALUES ('24_hours', 24), ('7_days', 168), ('30_days', 720)) AS periods(period, hours)
CROSS JOIN LATERAL (
  SELECT
    COUNT(*)::bigint AS total_profiles,
    COUNT(*) FILTER (WHERE first_seen >= CURRENT_TIMESTAMP - make_interval(hours => periods.hours))
      AS new_profiles,
    COUNT(*) FILTER (WHERE last_seen >= CURRENT_TIMESTAMP - make_interval(hours => periods.hours))
      AS active_profiles,
    COALESCE(SUM(refresh_count) FILTER (
      WHERE last_seen >= CURRENT_TIMESTAMP - make_interval(hours => periods.hours)
    ), 0)::bigint AS refresh_count_on_active_profiles
  FROM public.app_users
) AS profiles
CROSS JOIN LATERAL (
  SELECT COUNT(*)::bigint AS ip_events, COUNT(DISTINCT ip)::bigint AS unique_ips,
         COUNT(DISTINCT country_name)::bigint AS countries
  FROM public.ip_logs
  WHERE ts >= CURRENT_TIMESTAMP - make_interval(hours => periods.hours)
) AS ips;

CREATE OR REPLACE VIEW public.arclight_location_summary AS
SELECT COALESCE(NULLIF(BTRIM(country_name), ''), 'Unavailable') AS country,
       COUNT(*)::bigint AS events
FROM public.ip_logs
GROUP BY 1;

DO $grant$
BEGIN
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO arclight_reporting_aggregate', current_database());
END
$grant$;

GRANT USAGE ON SCHEMA public TO arclight_reporting_aggregate;
GRANT SELECT ON public.arclight_usage_summary, public.arclight_location_summary
TO arclight_reporting_aggregate;

COMMIT;
