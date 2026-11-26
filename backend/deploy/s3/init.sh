#!/bin/sh
set -eu

aws --endpoint-url ${S3_ENDPOINT} \
  s3api create-bucket \
  --bucket private || true

aws --endpoint-url ${S3_ENDPOINT} \
  s3api create-bucket \
  --bucket public || true

aws --endpoint-url ${S3_ENDPOINT} \
  s3api put-bucket-policy \
  --bucket public \
  --policy file://./public-bucket-policy.json
