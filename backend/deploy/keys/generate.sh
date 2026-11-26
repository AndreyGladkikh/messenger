#!/bin/sh
set -eu
umask 077

KEYS_DIR="${KEYS_DIR:-./backend/keys}"
JWT_KEYS_DIR="${KEYS_DIR}/jwt"

mkdir -p "$JWT_KEYS_DIR"

JWT_PRIVATE_KEY="$JWT_KEYS_DIR/private.pem"
JWT_PUBLIC_KEY="$JWT_KEYS_DIR/public.pem"

if [ ! -s "$JWT_PRIVATE_KEY" ]; then
    openssl genpkey -algorithm Ed25519 -out "$JWT_PRIVATE_KEY"
fi
openssl pkey -in "$JWT_PRIVATE_KEY" -pubout -out "$JWT_PUBLIC_KEY"

chmod 644 "$JWT_PUBLIC_KEY"
