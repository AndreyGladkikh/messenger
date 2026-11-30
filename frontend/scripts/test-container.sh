#!/bin/sh
set -eu

mkdir -p frontend/test-results
results=$(mktemp -d frontend/test-results/run-XXXXXXXX)
container="messenger-frontend-test-${results##*/}"
trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT

if docker compose run --build --name "$container" -T test-frontend; then
    rmdir "$results"
    exit 0
else
    status=$?
fi

# Copy as the host user so traces remain readable across Docker Desktop and Linux.
if docker cp "$container:/tmp/messenger-playwright-results/." "$results"; then
    echo "Playwright results saved in $results"
else
    rmdir "$results" 2>/dev/null || true
fi
exit "$status"
