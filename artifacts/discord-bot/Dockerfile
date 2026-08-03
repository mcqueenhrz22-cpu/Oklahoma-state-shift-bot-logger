FROM node:20-alpine

# Install build tools required by better-sqlite3
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files first (layer-cache dependencies)
COPY package.json ./

# Install production dependencies only
RUN npm install --omit=dev

# Copy source code
COPY . .

# Create data directory for SQLite
RUN mkdir -p /app/data

# Non-root user for security
RUN addgroup -S bot && adduser -S bot -G bot \
  && chown -R bot:bot /app
USER bot

ENV NODE_ENV=production

CMD ["node", "src/index.js"]
