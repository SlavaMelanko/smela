# Build from the repo root, because the api depends on workspace packages:
#   docker build -f apps/api/Dockerfile -t smela-api .
FROM oven/bun:1.5.0 AS build

WORKDIR /app
COPY . .

# Skip root postinstall scripts, they only prepare the web apps
RUN bun install --frozen-lockfile --ignore-scripts --filter @smela/api
RUN bun run --filter @smela/api build

FROM oven/bun:1.5.0-slim

WORKDIR /app
COPY --from=build /app/apps/api/dist ./dist
COPY --from=build /app/apps/api/static ./static

ENV NODE_ENV=production
USER bun
CMD ["bun", "dist/app.js"]
