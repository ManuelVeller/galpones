# Asesoría Virtual de Cartelería & Textil (sg.emmevp.com)

Aplicación web Full Stack de atención al cliente y asesoramiento comercial inteligente con IA local (Ollama `llama3.2:3b`) diseñada para correr 24/7 en un VPS bajo el dominio **https://sg.emmevp.com**.

---

## 🏛️ Arquitectura del Sistema

```text
├── server/
│   ├── index.js          # Servidor Express (API /api/chat, /api/confirm, /api/catalog, fallback SPA)
│   ├── index.ts          # Versión TypeScript del servidor
│   └── catalog.json      # Catálogo multimedia en memoria (5 productos base con imágenes)
├── src/
│   ├── App.tsx           # Interfaz de chat moderna y responsiva con tarjetas multimedia
│   ├── main.tsx          # Punto de entrada de React 19
│   └── index.css         # Estilos Tailwind CSS
├── dist/                 # Bundle optimizado generado por Vite para producción
├── .env.example          # Plantilla de variables de entorno
├── Dockerfile            # Imagen multi-stage Node.js 20 para Coolify / Docker
├── package.json          # Dependencias y scripts npm
└── README.md             # Esta documentación
```

---

## ⚙️ Variables de Entorno (`.env`)

Copia el archivo `.env.example` a `.env` en el servidor:

```bash
cp .env.example .env
```

| Variable | Valor por defecto | Descripción |
| :--- | :--- | :--- |
| `PORT` | `3000` | Puerto HTTP donde corre el servidor Node.js |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Conexión local a la API de Ollama en el VPS |
| `OLLAMA_MODEL` | `llama3.2:3b` | Modelo de lenguaje instalado en Ollama |
| `PUBLIC_DOMAIN` | `https://sg.emmevp.com` | Dominio público con SSL/TLS |
| `NODE_ENV` | `production` | Modo de ejecución de Node.js |

---

## 🧠 Funcionamiento de la IA (Ollama en CPU)

1. **System Prompt Estricto:**
   Inyecta en cada conversación el rol de asesor comercial empático que realiza una sola pregunta a la vez para no abrumar al cliente.
2. **Recomendación Multimedia Automática:**
   El modelo aprende a insertar etiquetas del tipo `[CATALOGO:ID_PRODUCTO]` cuando el cliente demuestra interés o consulta por un producto disponible:
   - `corporeo-led`: Letras Corpóreas con Iluminación LED
   - `neon-led`: Cartelería de Neón LED Flexible
   - `lona-bastidor`: Cartel Frontlight con Bastidor Metálico
   - `remeras-estampadas`: Remeras Personalizadas en DTF y Serigrafía
   - `uniformes-bordados`: Uniformes de Trabajo y Chombas Bordadas
3. **Procesamiento de Respuesta:**
   El backend intercepta la etiqueta, extrae el ID, busca el producto en `server/catalog.json`, limpia la etiqueta del texto para que el cliente lea un mensaje natural y envía el objeto `product` al frontend para renderizar la tarjeta con foto y botón de acción.
4. **Confirmación Comercial (Trello Stub):**
   Al hacer clic en *"Me interesa este estilo"*, el frontend envía los datos a `POST /api/confirm`, el cual registra en la consola un payload estructurado JSON con timestamp y datos del cliente, listo para conectar con webhooks de Trello / CRM.

---

## 🚀 Despliegue en el VPS

### Opción A: Despliegue con Coolify (Recomendado)

1. En Coolify, crea una nueva aplicación conectada al repositorio GitHub (`ManuelVeller/SolucionesGraficas`).
2. Configuración en la pantalla inicial:
   - **Branch**: `ollama`
   - **Build Pack**: **`Dockerfile`**
   - **Base Directory**: `/`
   - **Ports Exposes**: **`3000`**
3. Variables de Entorno en Coolify:
   - `PORT=3000`
   - `OLLAMA_URL=http://host.docker.internal:11434` *(permite al contenedor comunicarse con el Ollama que corre en el host Linux)*
   - `OLLAMA_MODEL=llama3.2:3b`
   - `PUBLIC_DOMAIN=https://sg.emmevp.com`
4. En **Domains**, asigna `https://sg.emmevp.com` para que Traefik gestione el certificado SSL automáticamente.
5. Haz clic en **Deploy**.

> [!NOTE]
> Para que el contenedor Docker acceda al Ollama del host en `127.0.0.1:11434`, asegúrate de que el servicio de Ollama en el VPS escuche en todas las interfaces o permite conexiones desde la red Docker añadiendo en `/etc/systemd/system/ollama.service.d/environment.conf`:
> ```ini
> [Service]
> Environment="OLLAMA_HOST=0.0.0.0:11434"
> ```
> O bien configura en Coolify la opción de red **Host Network Mode**.

---

### Opción B: Despliegue Directo con Node.js y PM2

En el servidor Linux VPS donde ya está instalado Ollama:

```bash
# 1. Clonar o cambiar a la rama ollama
git checkout ollama
git pull origin ollama

# 2. Instalar dependencias y compilar frontend
npm install
npm run build

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Iniciar servicio con PM2 para ejecución 24/7
pm2 start server/index.js --name "chat-sg"
pm2 save
pm2 startup
```

Nginx Reverse Proxy en el VPS (`/etc/nginx/sites-available/sg.emmevp.com`):

```nginx
server {
    listen 80;
    server_name sg.emmevp.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name sg.emmevp.com;

    # Certificados SSL de Certbot / Let's Encrypt
    ssl_certificate /etc/letsencrypt/live/sg.emmevp.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/sg.emmevp.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 🛠️ Comandos de Desarrollo

```bash
# Iniciar servidor backend
npm run dev:server

# Iniciar servidor frontend Vite
npm run dev:client

# Compilar para producción
npm run build

# Iniciar servidor de producción
npm start
```
