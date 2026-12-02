# syntax=docker/dockerfile:1

# Stage 1: Build frontend (dist/) and compiled production server (server.js)
FROM node:22-slim AS builder

WORKDIR /workspace

COPY package.json ./
RUN npm install

COPY . .

# Build Vite client + PWA into dist/ and compile server.ts -> server.js via scripts/build.mjs
RUN npm run build && \
    test -f /workspace/server.js && \
    test -f /workspace/dist/index.html

# Stage 2: Minimal production runtime image (zero TypeScript / src/ runtime dependencies)
FROM node:22-slim AS runner

WORKDIR /workspace

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=builder /workspace/server.js ./server.js
COPY --from=builder /workspace/dist ./dist
COPY --from=builder /workspace/firebase-applet-config.json ./firebase-applet-config.json

EXPOSE 3000

CMD ["node", "server.js"]
