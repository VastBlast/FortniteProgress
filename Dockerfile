# syntax=docker/dockerfile:1

FROM node:26-alpine AS base
COPY --from=ghcr.io/pnpm/pnpm:12.26.0-alpine /opt/pnpm /opt/pnpm
RUN ln -s /opt/pnpm/pnpm /usr/local/bin/pnpm
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

FROM base AS build
RUN --mount=type=cache,id=pnpm,target=/pnpm pnpm install --frozen-lockfile --store-dir /pnpm
COPY . .
RUN pnpm build:bot

FROM base AS deps
RUN --mount=type=cache,id=pnpm,target=/pnpm pnpm install --frozen-lockfile --prod --store-dir /pnpm

FROM node:26-alpine
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY --from=build /app/dist/bot dist
COPY assets assets
USER node
CMD ["node", "dist/main.mjs"]
