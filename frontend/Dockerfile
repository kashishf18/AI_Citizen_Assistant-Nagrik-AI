# ===========================================================================
# Nagrik AI — Frontend Dockerfile
# ===========================================================================
#
# Phase 1 uses a simple Node dev server for hot-reload.
# Phase 7 will add a multi-stage build (builder → nginx) for production.

FROM node:20-slim

WORKDIR /app

# Install dependencies first (layer cache benefit)
COPY package.json package-lock.json* ./
RUN npm install

# Copy source
COPY . .

# Expose Vite default port
EXPOSE 5173

# Start the Vite dev server, binding to 0.0.0.0 so Docker port mapping works
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
