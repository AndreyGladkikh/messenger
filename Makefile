.PHONY: *
.DEFAULT_GOAL := init

COMPOSE = docker compose -f compose.yaml
DEBUG = $(COMPOSE) -f compose.debug.yaml

init:
	if [ ! -f .env ]; then cp .env.example .env; fi
	$(COMPOSE) run --build --rm generate-keys
	$(COMPOSE) run --build --rm init-object-storage
	$(MAKE) migrate
	$(MAKE) codegen
	$(MAKE) up

up:
	$(COMPOSE) up --build -d api
	$(COMPOSE) up --build -d outbox-relay
	CONSUMER=realtime:personal-delivery $(COMPOSE) up --build -d consumer
	CONSUMER=directory:update-search-index $(COMPOSE) up --build -d consumer
	$(COMPOSE) up --build -d frontend

debug:
	$(DEBUG) up --build -d api
	$(DEBUG) up --build -d outbox-relay
	CONSUMER=realtime:personal-delivery $(DEBUG) up --build -d consumer
	CONSUMER=directory:update-search-index $(DEBUG) up --build -d consumer
	$(DEBUG) up --build -d frontend

down:
	$(COMPOSE) down --remove-orphans

# make migrate args="down --all"
migrate:
	$(COMPOSE) run --build --rm migrate $(or $(args),up)

# make migration_create name=foo
migration_create:
	$(COMPOSE) run --build --rm migrate create -ext sql -dir /migrations -seq $(name)

generate-sql:
	$(COMPOSE) run --rm go-tools go tool sqlc generate -f ./db/sqlc.yaml

wire:
	$(COMPOSE) run --rm go-tools go tool wire ./internal/platform/bootstrap/api/
	$(COMPOSE) run --rm go-tools go tool wire ./internal/platform/bootstrap/outbox_relay/
	$(COMPOSE) run --rm go-tools go tool wire ./internal/platform/bootstrap/consumer/

codegen:
	$(MAKE) generate-sql
	$(COMPOSE) run --rm go-tools go generate ./...
	$(MAKE) wire

test:
	$(MAKE) test-backend
	$(MAKE) test-frontend

test-backend:
	$(COMPOSE) run --rm test-backend

test-frontend:
	sh frontend/scripts/test-container.sh

api:
	$(COMPOSE) up --build -d api

consumer:
	CONSUMER=realtime:personal-delivery $(COMPOSE) up --build -d consumer

outbox_relay:
	$(COMPOSE) up --build -d outbox-relay

frontend:
	$(COMPOSE) up --build -d frontend-dev
	$(COMPOSE) --profile dev watch --no-up frontend-dev

lint:
	$(COMPOSE) run --rm go-tools go vet ./...
	$(COMPOSE) run --rm go-tools go fmt ./...
