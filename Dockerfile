# syntax=docker/dockerfile:1

FROM oven/bun:1.3.3 AS build

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src

ENV NODE_ENV=production

RUN bun build ./src/index.ts \
    --compile \
    --minify \
    --sourcemap \
    --define 'process.env.NODE_ENV="production"' \
    --outfile /app/server

FROM debian:bookworm-slim AS runtime

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system app \
    && useradd --system --gid app --no-create-home app

WORKDIR /app

COPY --from=build --chown=app:app /app/server /app/server

ENV NODE_ENV=production
ENV PORT=5000

USER app

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -fsS "http://127.0.0.1:${PORT}/health" || exit 1

CMD ["/app/server"]
