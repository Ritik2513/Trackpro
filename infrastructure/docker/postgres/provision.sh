
#!/bin/sh

set -eu

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"

: "${IDENTITY_DB_PASSWORD:?IDENTITY_DB_PASSWORD is required}"
: "${COMMERCIAL_DB_PASSWORD:?COMMERCIAL_DB_PASSWORD is required}"
: "${TRACKING_DB_PASSWORD:?TRACKING_DB_PASSWORD is required}"
: "${CONVERSION_DB_PASSWORD:?CONVERSION_DB_PASSWORD is required}"
: "${PAYOUT_DB_PASSWORD:?PAYOUT_DB_PASSWORD is required}"
: "${ANALYTICS_DB_PASSWORD:?ANALYTICS_DB_PASSWORD is required}"

echo "Provisioning Trackpro service databases..."

PGPASSWORD="$POSTGRES_PASSWORD" psql \
  --host=127.0.0.1 \
  --username="$POSTGRES_USER" \
  --dbname=postgres \
  --no-psqlrc \
  --set=ON_ERROR_STOP=1 \
  --file=/opt/trackpro/postgres/provision.sql

echo "Trackpro database provisioning completed."
