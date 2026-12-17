# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS tooling
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl && rm -rf /var/lib/apt/lists/*
COPY . .
RUN npm ci --include=dev && DATABASE_URL=postgresql://localhost/placeholder npm run db:generate
ENV NEXT_TELEMETRY_DISABLED=1

FROM tooling AS compiled
ARG NEXT_PUBLIC_SITE_URL=https://unimed.unima.ac.mw
ARG NEXT_PUBLIC_UNIMED_MIS_URL=https://unimedmis.unima.ac.mw
ARG STORAGE_IMAGE_HOSTS
ARG STORAGE_DOCUMENT_HOSTS
ARG NEXT_SERVER_ACTION_BODY_SIZE_LIMIT=550mb
# Only a disposable, migrated CI database may be supplied to this build.
RUN --mount=type=secret,id=build_db,required=true \
    export DATABASE_URL="$(cat /run/secrets/build_db)" && npm run build

FROM tooling AS release
ENV NODE_ENV=production
COPY --from=compiled --chown=node:node /app/.next ./.next
RUN mkdir -p uploads && chown node:node uploads
USER node
EXPOSE 3000
CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0", "--port", "3000"]
