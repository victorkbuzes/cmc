# One Dockerfile for every app in this repository.
#   docker build --build-arg APP=joywo --build-arg ENABLE_EDITOR=false -t joywo:live .
#   APP: joywo | site-2 | site-3 | dashboard
#   ENABLE_EDITOR=true only for the private staging websites.

# ── Build stage: install packages and build the chosen app
FROM node:22-bookworm AS build
WORKDIR /src

# Packages first, so Docker can reuse this layer when only content or code changes
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund && npm rebuild --no-audit

COPY . .
ARG APP=joywo
ARG ENABLE_EDITOR=false
ARG STUDIO_REPOSITORY_PROVIDER=gitlab
ARG STUDIO_REPOSITORY_OWNER=victorkbuzes
ARG STUDIO_REPOSITORY_REPO=cmc
ARG STUDIO_REPOSITORY_BRANCH=
ENV ENABLE_EDITOR=$ENABLE_EDITOR \
    STUDIO_REPOSITORY_PROVIDER=$STUDIO_REPOSITORY_PROVIDER \
    STUDIO_REPOSITORY_OWNER=$STUDIO_REPOSITORY_OWNER \
    STUDIO_REPOSITORY_REPO=$STUDIO_REPOSITORY_REPO
# Each site's editor saves to its own branch: staging-<app>
RUN export STUDIO_REPOSITORY_BRANCH="${STUDIO_REPOSITORY_BRANCH:-staging-$APP}" STUDIO_REPOSITORY_ROOT_DIR="$APP" \
 && npx nuxt prepare "$APP" && npx nuxt build "$APP" && cp -a "$APP/.output" /out

# ── Run stage: only the built app (no source code, no build tools)
FROM node:22-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /out ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/index.mjs"]
