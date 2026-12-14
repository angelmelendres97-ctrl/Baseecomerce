# API de CodeCima (NestJS + SQLite).
# Se construye desde la RAÍZ del repositorio para incluir src/data (carga inicial):
#   docker build -f api/Dockerfile -t codecima-api .

FROM node:22-alpine AS build
WORKDIR /app
# Herramientas para compilar módulos nativos (better-sqlite3, argon2) en Alpine
RUN apk add --no-cache python3 make g++
COPY api/package.json api/package-lock.json ./
RUN npm ci
COPY api/tsconfig.json api/tsconfig.build.json ./
COPY api/src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3001 \
    DATABASE_PATH=/app/data/codecima.sqlite \
    UPLOADS_DIR=/app/uploads \
    SEED_DATA_DIR=/app/seed-data \
    TRUST_PROXY=true
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY api/package.json ./
COPY src/data/products.json src/data/portfolio.json ./seed-data/
# Carpetas de datos (se montan como volúmenes) propiedad del usuario sin privilegios
RUN mkdir -p data uploads && chown -R node:node data uploads
USER node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3001/api/health >/dev/null || exit 1
CMD ["node", "dist/main.js"]
