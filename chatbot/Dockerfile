# ==============================================================================
# DOCKERFILE PRODUCCIÓN - ASESORÍA CHAT OLLAMA & GROQ (sg.emmevp.com)
# Optimizado para Node.js 20 Debian Slim, 100% compatible con Coolify y VPS Linux
# ==============================================================================

# Etapa 1: Build del Frontend con Vite y dependencias completas
FROM node:20-slim AS builder
WORKDIR /app

COPY package*.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build

# Etapa 2: Entorno de Ejecución Final para Producción
FROM node:20-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV GROQ_MODEL=qwen/qwen3.8-27b
ENV OLLAMA_URL=http://172.17.0.1:11434
ENV OLLAMA_MODEL=llama3.2:3b
ENV PUBLIC_DOMAIN=https://sg.emmevp.com

# Copiar package.json para preservar soporte de "type": "module" en Node
COPY package.json ./

# Reutilizar directamente las dependencias ya resueltas en el builder
# (Evita ejecutar npm install en producción y elimina errores de resolución de npm)
COPY --from=builder /app/node_modules ./node_modules

# Copiar el frontend compilado, los assets públicos y el servidor backend Express
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public
COPY --from=builder /app/server ./server

# Puerto de exposición para Coolify / Traefik
EXPOSE 3000

CMD ["node", "server/index.js"]
