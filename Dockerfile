# ╔═══════════════════════════════════════════════════════════════════════════════╗
# ║                                                                               ║
# ║   ██████╗██╗   ██╗████████╗███████╗                                          ║
# ║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
# ║  ██║     ██║   ██║   ██║   █████╗                                            ║
# ║  ██║     ██║   ██║   ██║   ██╔══╝                                            ║
# ║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
# ║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
# ║                                                                               ║
# ║  Council-based Unified Thinking Engine                                        ║
# ║  Created by: Mustafa Kemal Çıngıl                                            ║
# ║                                                                               ║
# ╚═══════════════════════════════════════════════════════════════════════════════╝

# ═══════════════════════════════════════════════════════════════════════════════
# Stage 1: Build
# ═══════════════════════════════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ═══════════════════════════════════════════════════════════════════════════════
# Stage 2: Production
# ═══════════════════════════════════════════════════════════════════════════════
FROM node:20-alpine AS production

LABEL maintainer="Mustafa Kemal Çıngıl"
LABEL description="C.U.T.E - Council-based Unified Thinking Engine"
LABEL version="1.0.0"

WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

# Create non-root user for security
RUN addgroup -g 1001 -S cute && \
    adduser -S cute -u 1001 -G cute

# Copy production dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy built application
COPY --from=builder /app/dist ./dist

# Create logs directory
RUN mkdir -p /app/logs && chown -R cute:cute /app

# Switch to non-root user
USER cute

# Expose port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:4000/api/health || exit 1

# Start application
CMD ["node", "dist/index.js"]
