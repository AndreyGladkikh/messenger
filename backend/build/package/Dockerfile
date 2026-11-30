# syntax=docker/dockerfile:1

ARG GO_VERSION=latest
FROM golang:${GO_VERSION} AS deps

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

FROM deps AS build

COPY ./ ./

RUN CGO_ENABLED=0 GOOS=linux go build -o /out/api ./cmd/api
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/consumer ./cmd/consumer
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/outbox_relay ./cmd/outbox_relay

FROM deps AS debug

ARG GO_VERSION=latest
RUN go install github.com/go-delve/delve/cmd/dlv@v${GO_VERSION}

COPY ./ ./

RUN CGO_ENABLED=0 GOOS=linux go build -gcflags="all=-N -l" -o /out/api ./cmd/api
RUN CGO_ENABLED=0 GOOS=linux go build -gcflags="all=-N -l" -o /out/consumer ./cmd/consumer
RUN CGO_ENABLED=0 GOOS=linux go build -gcflags="all=-N -l" -o /out/outbox_relay ./cmd/outbox_relay

ARG HTTP_PORT
EXPOSE ${HTTP_PORT} 4040 4041 4042

FROM build AS test

RUN go test -v ./...

FROM gcr.io/distroless/base-debian13 AS prod

WORKDIR /app

COPY --from=build /out /app

ARG HTTP_PORT
EXPOSE ${HTTP_PORT}

USER nonroot:nonroot
