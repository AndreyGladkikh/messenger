# Messenger

## Run locally

Use Docker with Compose v2.22 or later and run these commands from the repository root.

```sh
cp .env.example .env
make init
```

`make init` initializes the backend and starts the stack. On subsequent launches,
run `make up`. Open the production frontend at [localhost:8080](http://localhost:8080).
If your existing `.env` has `NGINX_VERSION=3.22`, update it to `1.30.8`.

| Command | Purpose |
| --- | --- |
| `make frontend` | Start Vite at [localhost:5173](http://localhost:5173) and watch local edits. It can run alongside the production frontend. |
| `make test-frontend` | Run the Chromium suite in an isolated container. Only the root `.env` setup is needed. |
| `make test` | Run the backend suite followed by the frontend suite. |
| `make down` | Stop the stack after exiting the watcher. |

The frontend commands use the root `compose.yaml`. See the [frontend guide](frontend/README.md)
for proxy configuration, image builds, and test artifacts.
