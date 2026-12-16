# Galpones — Chatbot Asesor IA & Configurador de Diseño 3D

Copia consolidada del código del **Chatbot Asesor Técnico Comercial** y del **Configurador de Diseño 3D** (Three.js).

## Estructura del Repositorio

- **`chatbot/`**: Aplicación completa del Asesor Virtual con IA (React + Vite + TypeScript + Tailwind + servidor Node.js/Express con motor principal Groq Cloud, fallback local a Ollama, reglas deterministas, galería de trabajos reales, visor 3D de productos `Product3DViewer.tsx` y derivación a WhatsApp).
- **`diseno-3d/`**: Configurador 3D minimalista en Three.js (`index.html`, `app.js`, `style.css`, `server.js`) con ajuste de medidas en tiempo real, iluminación LED, carga de gráfica proxy, exportación a reporte PDF y envío de cotización a WhatsApp.

## Cómo ejecutar cada módulo

### 1. Chatbot (`chatbot/`)
```bash
cd chatbot
cp .env.example .env
# Configurar GROQ_API_KEY / OLLAMA_URL en .env
npm install
npm run build
npm start
```
Para desarrollo con recarga en vivo:
```bash
# Terminal 1 (Backend API en puerto 3000)
npm run dev:server

# Terminal 2 (Frontend Vite en puerto 5173)
npm run dev:client
```

### 2. Diseño 3D (`diseno-3d/`)
```bash
cd diseno-3d
npm start
# Abre http://localhost:8080
```
