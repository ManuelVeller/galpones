# ==============================================================================
# DOCKERFILE PRODUCCIÓN - CHATBOT ASESOR IA (metaldelcentro.emmevp.com)
# Node.js 22 LTS Slim (compatible con Vite 8: requiere Node ^20.19 o >=22.12)
# ==============================================================================

# Etapa 1: Compilación del frontend (React + Vite -> /app/dist)
FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build

# Etapa 2: Runtime de producción (Express sirve /api/* + dist/ + public/)
FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV PUBLIC_DOMAIN=https://metaldelcentro.emmevp.com

# Preservar "type": "module" y dependencias ya instaladas en el builder
COPY package.json ./
COPY --from=builder /app/node_modules ./node_modules

# Copiar frontend compilado, assets públicos y servidor Express
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public
COPY --from=builder /app/server ./server

# Puerto interno expuesto para Coolify / Traefik
EXPOSE 3000

CMD ["node", "server/index.js"]
