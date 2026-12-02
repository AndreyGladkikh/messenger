# syntax=docker/dockerfile:1

ARG NODE_VERSION=latest
ARG PNPM_VERSION=latest
ARG NGINX_VERSION=latest

# stage
FROM ghcr.io/pnpm/pnpm:${PNPM_VERSION} AS deps

ARG FRONTEND_PORT=8080
ARG API_HOST=api
ARG API_PORT=8090

ENV VITE_API_HOST=${API_HOST}
ENV VITE_API_PORT=${API_PORT}
ENV FRONTEND_PORT=$FRONTEND_PORT

EXPOSE ${FRONTEND_PORT}

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* ./

RUN --mount=type=cache,id=messenger-pnpm,target=/var/cache/pnpm \
    pnpm install --store-dir /var/cache/pnpm

# stage
FROM deps AS dev

COPY . .

CMD ["sh", "-c", "pnpm run dev --host 0.0.0.0 --port ${FRONTEND_PORT} --strictPort"]

# stage
FROM deps AS build

COPY . .

RUN pnpm run build

# stage
FROM nginx/nginx-unprivileged:${NGINX_VERSION}-alpine AS prod

COPY --from=nginx nginx.conf /etc/nginx/nginx.conf
COPY --chown=nginx:nginx --from=build /app/dist /usr/share/nginx/html

USER nginx

ENTRYPOINT ["nginx", "-c", "/etc/nginx/nginx.conf"]
CMD ["-g", "daemon off;"]

# HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
#     CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

# stage
FROM deps AS test

ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

USER root
RUN pnpm exec playwright install --with-deps --only-shell chromium \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --user-group node \
    && chown node:node /app/node_modules

USER node
COPY --chown=node:node . .
CMD ["pnpm", "test"]
