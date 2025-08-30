# syntax=docker/dockerfile:1.7
FROM node:22.12.0-bookworm-slim

# Enable corepack and install minimal tools
RUN apt-get update && apt-get install -y --no-install-recommends \
	ca-certificates git \
	&& rm -rf /var/lib/apt/lists/* \
	&& corepack enable

WORKDIR /app

# Copy everything and use existing build artifacts
COPY . .

# Set environment variables to avoid issues in Docker
ENV VITE_DISABLE_TYPESCRIPT_CHECKER=true
ENV VITE_DISABLE_ESLINT_CHECKER=true
ENV NODE_OPTIONS="--max-old-space-size=8192"
ENV NX_SKIP_NX_CACHE=true

EXPOSE 3001

# Start the development server directly, skipping dependency install
CMD ["yarn", "nx", "start", "twenty-front", "--skip-nx-cache"]