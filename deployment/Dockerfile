# Mata's app image. Built by compose.yaml from the repo root:
#
#   docker compose -f deployment/compose.yaml build app
#
# On start it brings the database up to date, loads the base data if it isn't there, then serves Mata on port 3000
# (see start.sh). What goes into the build is limited by Dockerfile.dockerignore next to this file.

ARG NODE_VERSION=24

# ---------- Everything the build needs ----------
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- The app, built ----------
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- What the db scripts need: pg, at the version in package-lock.json ----------
# The app's own files come from the standalone build, which holds only the packages the app uses.
FROM node:${NODE_VERSION}-alpine AS db-deps
WORKDIR /deps
COPY package-lock.json ./
RUN version=$(node -p "require('./package-lock.json').packages['node_modules/pg'].version") \
 && npm install --omit=dev --no-save --no-package-lock --no-audit --no-fund "pg@${version}" \
 && rm package-lock.json

# ---------- What runs ----------
FROM node:${NODE_VERSION}-alpine AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# The database updates, the seed files and their scripts, so `npm run db:seed -- --demo` works inside the container.
COPY --from=build --chown=node:node /app/db ./db
COPY --from=db-deps --chown=node:node /deps/node_modules ./db/node_modules
COPY --chown=node:node deployment/start.sh ./start.sh

USER node
EXPOSE 3000
CMD ["sh", "./start.sh"]
