# syntax=docker/dockerfile:1.7
FROM node:22.12.0-bookworm-slim

# Install necessary packages and enable corepack
RUN apt-get update && apt-get install -y --no-install-recommends \
	python3 make g++ ca-certificates git \
	&& rm -rf /var/lib/apt/lists/* \
	&& ln -sf python3 /usr/bin/python \
	&& corepack enable

# Use Yarn global cache
ENV YARN_ENABLE_GLOBAL_CACHE=1

WORKDIR /app

# Copy package files and yarn configuration first
COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn

# Copy all workspace manifests so Yarn has the complete workspace graph
COPY packages/twenty-chrome-extension/package.json ./packages/twenty-chrome-extension/
COPY packages/twenty-front/package.json ./packages/twenty-front/
COPY packages/twenty-server/package.json ./packages/twenty-server/
COPY packages/twenty-emails/package.json ./packages/twenty-emails/
COPY packages/twenty-ui/package.json ./packages/twenty-ui/
COPY packages/twenty-utils/package.json ./packages/twenty-utils/
COPY packages/twenty-zapier/package.json ./packages/twenty-zapier/
COPY packages/twenty-website/package.json ./packages/twenty-website/
COPY packages/twenty-e2e-testing/package.json ./packages/twenty-e2e-testing/
COPY packages/twenty-shared/package.json ./packages/twenty-shared/

# Copy patches directories
COPY packages/twenty-server/patches ./packages/twenty-server/patches

# Install dependencies using Yarn 4 (immutable lockfile) with cache mount and timeouts
RUN --mount=type=cache,target=/root/.cache/yarn \
	yarn config set networkTimeout 300000 && \
	yarn config set httpTimeout 300000 && \
	yarn install --immutable --network-timeout 300000

# Copy source code
COPY packages/twenty-server ./packages/twenty-server
COPY packages/twenty-shared ./packages/twenty-shared
COPY packages/twenty-emails ./packages/twenty-emails
COPY nx.json tsconfig.base.json ./
# Prettier config needed by shared/ui scripts
COPY .prettierrc ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Replace SWC config with a simpler one that doesn't use plugins
COPY packages/twenty-server/.swcrc.simple packages/twenty-server/.swcrc

# Build the application
RUN yarn nx build twenty-server --verbose

# Run database migrations and start the server
EXPOSE 3000

CMD ["sh", "-c", "yarn nx database:migrate twenty-server && yarn nx start twenty-server"]