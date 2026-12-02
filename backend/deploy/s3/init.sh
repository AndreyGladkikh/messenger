#!/bin/sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"

aws --endpoint-url ${S3_ENDPOINT} \
  s3api create-bucket \
  --bucket private || true

aws --endpoint-url ${S3_ENDPOINT} \
  s3api create-bucket \
  --bucket public || true

aws --endpoint-url ${S3_ENDPOINT} \
  s3api put-bucket-policy \
  --bucket public \
  --policy file://${SCRIPT_DIR}/public-bucket-policy.json
