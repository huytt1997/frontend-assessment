# syntax=docker/dockerfile:1

# Stage 1: install dependencies from the lockfile only. Node 24 matches .nvmrc.
# This layer stays cached until package.json or pnpm-lock.yaml changes.
FROM node:24-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Stage 2: build the static bundle. VITE_* values are read at build time and
# baked into the bundle, so changing them needs a rebuild (no runtime injection).
# Build args are visible in `docker history`: never pass a secret here (security §3).
FROM deps AS build
ARG VITE_API_BASE_URL=http://localhost:8000
ARG VITE_API_TIMEOUT_MS=10000
ARG VITE_APP_NAME="Phiro Furniture Catalog"
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_API_TIMEOUT_MS=${VITE_API_TIMEOUT_MS} \
    VITE_APP_NAME=${VITE_APP_NAME}
COPY . .
RUN pnpm build

# Stage 3: serve the bundle with nginx. The image holds no Node, no node_modules
# and no source, only the built dist/ and the nginx config.
FROM nginx:1.29-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
# Probe 127.0.0.1, not localhost: busybox wget resolves localhost to ::1 first,
# and nginx listens on IPv4 only, so the probe would be refused.
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
