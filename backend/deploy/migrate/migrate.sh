#!/bin/sh
set -eu

DB_USER=${DB_USER:-app}
DB_PASS=${DB_PASS:-app}
DB_HOST=${DB_HOST:-localhost}
DB_NAME=${DB_NAME:-app}
MIGRATIONS_PATH=${MIGRATIONS_PATH:-./backend/db/migrations}

DATABASE_URL="postgres://${DB_USER}:${DB_PASS}@${DB_HOST}:5432/${DB_NAME}?sslmode=disable"

exec migrate \
    -path $MIGRATIONS_PATH \
    -database $DATABASE_URL \
    "$@"