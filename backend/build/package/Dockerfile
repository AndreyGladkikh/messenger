# syntax=docker/dockerfile:1

# stage build-stage
ARG GO_VERSION=latest
FROM golang:${GO_VERSION} AS build-stage

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY ./ ./

# RUN ./scripts/generate_code.sh

RUN CGO_ENABLED=0 GOOS=linux go build -o /out/api ./cmd/api
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/consumer ./cmd/consumer
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/outbox_relay ./cmd/outbox_relay

# stage run-test-stage
FROM build-stage AS run-test-stage

RUN go test -v ./...

# stage build-release-stage
FROM gcr.io/distroless/base-debian13 AS build-release-stage

WORKDIR /app

COPY --from=build-stage /out /app

ARG HTTP_PORT
EXPOSE ${HTTP_PORT}

USER nonroot:nonroot
