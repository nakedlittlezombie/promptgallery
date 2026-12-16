# syntax=docker/dockerfile:1

# Build stage: the DHI dev variant ships npm (the runtime variant does not).
FROM dhi.io/node:22-debian12-dev AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
# Pre-create the data mount point owned by the runtime user (uid 1000) so a
# fresh named volume inherits writable ownership on first use.
RUN mkdir -p /stage-data && chown 1000:1000 /stage-data

# Runtime stage: Docker Hardened Image, npm-free, runs as non-root (uid 1000).
FROM dhi.io/node:22-debian12
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000
COPY --from=build --chown=1000:1000 /app/node_modules ./node_modules
COPY --chown=1000:1000 package.json server.js ./
COPY --chown=1000:1000 lib ./lib
COPY --chown=1000:1000 public ./public
COPY --from=build --chown=1000:1000 /stage-data /app/data
EXPOSE 3000
USER 1000:1000
# The hardened runtime image has no shell, so the healthcheck invokes node
# directly (exec form).
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.js"]