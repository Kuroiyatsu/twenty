FROM node:22.12.0-alpine

# Install necessary packages and enable corepack
RUN apk add --no-cache python3 make g++ && ln -sf python3 /usr/bin/python
RUN corepack enable

WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./
COPY packages/twenty-server/package.json ./packages/twenty-server/
COPY packages/twenty-shared/package.json ./packages/twenty-shared/
COPY packages/twenty-emails/package.json ./packages/twenty-emails/

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Build the application
RUN yarn nx build twenty-server

# Run database migrations and start the server
EXPOSE 3000

CMD ["sh", "-c", "yarn nx database:migrate twenty-server && yarn nx start twenty-server"]