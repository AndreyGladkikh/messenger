# syntax=docker/dockerfile:1

FROM alpine:3.24

RUN apk add --no-cache openssl

COPY ./generate.sh generate.sh

ENTRYPOINT ["./generate.sh"]
