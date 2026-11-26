.PHONY: *
.DEFAULT_GOAL := init

init:
	docker compose run --build --rm init-object-storage
	docker compose run --build --rm generate-keys
	$(MAKE) migrate
	$(MAKE) codegen
	$(MAKE) up

up:
	docker compose up --build -d api
	docker compose up --build -d outbox-relay
	CONSUMER=realtime:personal-delivery docker compose up --build -d consumer

down:
	docker compose down --remove-orphans

# make migrate args="down --all"
migrate:
	docker compose run --build --rm migrate $(or $(args),up)

# make migration_create name=foo
migration_create:
	docker compose run --build --rm migrate create -ext sql -dir /migrations -seq $(name)

generate-sql:
	docker compose run --rm go-tools go tool sqlc generate -f ./db/sqlc.yaml

wire:
	docker compose run --rm go-tools go tool wire ./internal/platform/bootstrap/api/ && \
	docker compose run --rm go-tools go tool wire ./internal/platform/bootstrap/outbox_relay/ && \
	docker compose run --rm go-tools go tool wire ./internal/platform/bootstrap/consumer/

codegen:
	$(MAKE) generate-sql
	docker compose run --rm go-tools go generate ./...
	$(MAKE) wire

test:
	docker compose run --rm test-backend && \
	cd ./frontend && pnpm test

api:
	docker compose up --build -d api

consumer:
	CONSUMER=realtime:personal-delivery docker compose up --build -d consumer

outbox_relay:
	docker compose up --build -d outbox-relay

frontend:
	cd frontend && pnpm run dev

lint:
	docker compose run --rm go-tools go vet ./... && \
	docker compose run --rm go-tools go fmt ./...
