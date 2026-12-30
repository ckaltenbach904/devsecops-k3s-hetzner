# ---- Stage 1: install production dependencies ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

# ---- Stage 2: small runtime image ----
FROM node:22-alpine
# update OS packages and remove npm (not needed at runtime -> fewer CVEs for Trivy)
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY server.js ./
ENV NODE_ENV=production PORT=3000
# run as the non-root "node" user (UID 1000) - required by Pod Security "restricted"
USER 1000
EXPOSE 3000
CMD ["node", "server.js"]
