# syntax=docker/dockerfile:1
#
# Build:   docker build -t traderfx --build-arg PWA_NAME="My Exchange" .
# Migrate: docker run --rm --env-file .env traderfx npm run migrate
# Seed:    docker run --rm --env-file .env traderfx npm run seed
# Run:     docker run -d --env-file .env -p 1027:1027 -v traderfx-uploads:/app/public_html/uploads/images traderfx
#
# See "Running with Docker" in README.md.

ARG NODE_VERSION=22

# ---- build: all dependencies + compile the React client ---------------------
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# These values are compiled into the browser bundle, so they are build
# arguments rather than runtime environment variables.
ARG PWA_NAME=TraderFX
ARG CONTACT_EMAIL=
ARG WHATSAPP_NUMBER=
ARG FLUTTERWAVE_PUBLIC_KEY=
ARG ETHERSCAN_API_KEY=
RUN NODE_ENV=production npm run build

# ---- production dependencies only --------------------------------------------
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# ---- runtime -------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine

# tini forwards signals so `docker stop` shuts the server down promptly
RUN apk add --no-cache tini

WORKDIR /app
ENV NODE_ENV=production \
    PORT=1027

# App code is owned by root and read-only for the app user...
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json .sequelizerc ./
COPY src ./src
COPY public_html ./public_html
COPY --from=build /app/public_html/assets ./public_html/assets

# ...except the uploads folder, where admins' product images are written.
RUN chown -R node:node public_html/uploads

USER node

EXPOSE 1027

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 1027) + '/').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "src/index.js"]
