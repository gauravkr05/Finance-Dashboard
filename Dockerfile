# --------------------------------------------------
# Dockerfile - Containerizes the Node.js backend
# --------------------------------------------------
# 
# What this does:
# 1. Uses Node.js 20 Alpine (lightweight Linux image, ~50MB)
# 2. Copies package.json first (for Docker layer caching)
# 3. Installs only production dependencies
# 4. Copies source code
# 5. Exposes port 5000
# 6. Starts the server
#
# Docker layer caching explained:
#   If package.json hasn't changed, Docker reuses the cached
#   npm install layer, making rebuilds much faster.
# --------------------------------------------------

# Base image: Node 20 on Alpine Linux (small and fast)
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package files first (for layer caching)
COPY package*.json ./

# Install production dependencies only (no devDependencies)
RUN npm ci --only=production

# Copy the rest of the source code
COPY . .

# Expose the port the app runs on
EXPOSE 5000

# Start the application
CMD ["node", "server.js"]
