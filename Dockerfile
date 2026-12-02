# ---------- BUILDER ----------
FROM node:24-alpine AS builder

WORKDIR /app
RUN npm install -g pnpm

COPY . .

# Public build-time settings, inlined into the bundle by next build (API URL and
# WalletConnect ID as in apps/frontend-v3/.env.template; APP_ENV=prod hides testnets
# and dev-only tools). .env files are kept out of the image by .dockerignore;
# server-side keys come from the container's environment at run time.
ARG NEXT_PUBLIC_APP_ENV=prod
ARG NEXT_PUBLIC_BALANCER_API_URL=https://api-v3.balancer.fi/graphql
ARG NEXT_PUBLIC_WALLET_CONNECT_ID=1b6b722470b504a53cf011e1e629a9eb
ENV NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV \
    NEXT_PUBLIC_BALANCER_API_URL=$NEXT_PUBLIC_BALANCER_API_URL \
    NEXT_PUBLIC_WALLET_CONNECT_ID=$NEXT_PUBLIC_WALLET_CONNECT_ID

RUN pnpm install --frozen-lockfile

# Build only frontend-v3 (and its deps). Building the whole monorepo runs two
# Next.js builds in parallel and exhausts container memory (exit 137 / OOM).
# Raise the V8 heap limit: a single Next build needs more than the ~2GB default.
ENV NODE_OPTIONS=--max-old-space-size=6144
# Skip the memory-heavy type-check/lint step during the image build (see next.config.ts).
ENV DOCKER_BUILD=true
RUN pnpm exec turbo build --filter=frontend-v3


# ---------- RUNNER ----------
FROM node:24-alpine

WORKDIR /app
RUN npm install -g pnpm

ENV NODE_ENV=production
ARG NEXT_PUBLIC_APP_ENV=prod
ARG NEXT_PUBLIC_BALANCER_API_URL=https://api-v3.balancer.fi/graphql
ARG NEXT_PUBLIC_WALLET_CONNECT_ID=1b6b722470b504a53cf011e1e629a9eb
ENV NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV \
    NEXT_PUBLIC_BALANCER_API_URL=$NEXT_PUBLIC_BALANCER_API_URL \
    NEXT_PUBLIC_WALLET_CONNECT_ID=$NEXT_PUBLIC_WALLET_CONNECT_ID

COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-lock.yaml ./
COPY --from=builder /app/pnpm-workspace.yaml ./

# packages/* are workspace deps of frontend-v3 (@repo/lib, @repo/test); the
# install below needs them present or it fails to resolve workspace:* links.
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps ./apps

RUN pnpm install --prod --frozen-lockfile --ignore-scripts

EXPOSE 3000

CMD ["pnpm", "--filter", "frontend-v3", "start"]
