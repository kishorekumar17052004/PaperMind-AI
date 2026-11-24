FROM node:20-alpine

WORKDIR /app

# Install curl for container health checks
RUN apk add --no-cache curl

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application source code
COPY src ./src

# Create uploads directory with write permissions
RUN mkdir -p uploads && chown -R node:node /app

USER node

EXPOSE 5000

ENV NODE_ENV=production \
    PORT=5000 \
    UPLOAD_DIR=uploads

CMD ["node", "src/server.js"]
