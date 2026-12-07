# syntax=docker/dockerfile:1

FROM node:26-alpine AS base
COPY --from=ghcr.io/pnpm/pnpm:12.26.0-alpine /opt/pnpm /opt/pnpm
RUN ln -s /opt/pnpm/pnpm /usr/local/bin/pnpm
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

FROM base AS source
RUN --mount=type=cache,id=pnpm,target=/pnpm pnpm install --frozen-lockfile --store-dir /pnpm
COPY . .

FROM source AS site-build
RUN pnpm exec astro build

FROM source AS bot-build
RUN pnpm exec tsdown

FROM base AS bot-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm pnpm install --frozen-lockfile --prod --store-dir /pnpm

FROM node:26-alpine AS bot
WORKDIR /app
COPY --from=bot-deps /app/node_modules node_modules
COPY --from=bot-build /app/dist/bot dist
COPY assets assets
USER node
CMD ["node", "dist/main.mjs"]

FROM caddy:2-alpine AS site
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=site-build /app/dist/site /srv
