FROM node:22.12.0-alpine

# Enable corepack to use the correct yarn version from package.json
RUN corepack enable

WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./
COPY packages/twenty-front/package.json ./packages/twenty-front/
COPY packages/twenty-ui/package.json ./packages/twenty-ui/
COPY packages/twenty-shared/package.json ./packages/twenty-shared/

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Build the frontend
RUN yarn nx build twenty-front

EXPOSE 3001

CMD ["yarn", "nx", "start", "twenty-front"]