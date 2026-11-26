#!/bin/sh
set -eu

MOD_PATH=${MOD_PATH:-./}

cd $MOD_PATH

go tool sqlc generate -f ./db/sqlc.yaml
go generate ./...
go tool wire ./internal/platform/bootstrap/api/
go tool wire ./internal/platform/bootstrap/outbox_relay/
go tool wire ./internal/platform/bootstrap/consumer/
