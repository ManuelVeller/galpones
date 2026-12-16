# Documentación Funcional y Ficha Técnica del Chatbot — Soluciones Gráficas

Este documento se divide en dos secciones independientes:
1. **Sección 1: Documentación Funcional**, redactada en lenguaje claro y comercial para el cliente / dueño del taller **Soluciones Gráficas**.
2. **Sección 2: Ficha Técnica y Endpoints**, diseñada con especificaciones exactas de arquitectura, contratos HTTP/JSON y reglas internas para el **Plan de Pruebas de QA**.

---

# SECCIÓN 1: DOCUMENTACIÓN FUNCIONAL (Para el Dueño del Taller)

## 1.1. ¿Qué es y qué hace el Asistente Virtual?

El **Asesor Técnico Comercial Virtual de Soluciones Gráficas** es un asistente inteligente que atiende las 24 horas en el sitio web del taller. Su función principal **no es reemplazar el trato personal ni dar presupuestos automáticos**, sino actuar como un **especialista de mostrador previo a WhatsApp**.

En el día a día del taller, gran parte del tiempo se pierde respondiendo consultas incompletas como *"Hola, ¿cuánto sale hacer un cartel?"*, donde todavía no se sabe si el cartel va afuera o adentro, de qué tamaño es, ni si lleva luz.

El asistente resuelve este problema realizando tres tareas de forma automática:
1. **Escucha y orienta al cliente**: Le explica con palabras sencillas qué material le conviene más según dónde vaya a colocar el cartel (por ejemplo, por qué en el exterior necesita materiales resistentes al sol y la lluvia y en el interior puede usar opciones más livianas y económicas).
2. **Muestra trabajos reales del taller**: A medida que conversa, le muestra fotos reales de trabajos fabricados por **Soluciones Gráficas** (con detalle de materiales y dónde fueron instalados) para darle confianza e ideas concretas.
3. **Filtra y ordena el pedido antes de pasarlo a WhatsApp**: Reúne las medidas aproximadas, colores, ubicación, iluminación y si el cliente ya tiene logo o foto de referencia. Cuando el cliente toca el botón de WhatsApp, al taller le llega una **ficha ordenada y lista para cotizar en minutos**.

### Características pensadas para la experiencia del cliente:
* **Ritmo de conversación humano**: El asistente toma una breve pausa de lectura (alrededor de 3 segundos mostrando que está analizando la consulta) para que la charla se sienta natural y cálida, nunca robótica.
* **Subida de logos o fotos del local**: El cliente puede tocar el ícono del clip (`📎`) para adjuntar su logo o una foto de su fachada/vidriera.
* **Botones de respuesta rápida**: Ofrece opciones listas para tocar desde el celular sin necesidad de escribir todo a mano.
* **Memoria en el navegador**: Si el cliente cierra la página y vuelve más tarde, su charla sigue guardada para que pueda retomarla donde la dejó.

---

## 1.2. Los 5 Rubros que Atiende y sus Límites

### Los 5 Rubros Especializados del Taller

El asistente está entrenado específicamente con los criterios de fabricación de **Soluciones Gráficas** en estos **5 rubros principales**:

1. **1. Banners y Displays Portátiles**
   * **Qué ofrece**: Banners tipo *Roll-Up* autoenrollables con estructura de aluminio anodizado, doble pie de apoyo y bolso acolchado de transporte, además de portabanners tensores.
   * **Criterio de asesoramiento**: Recomienda **lona Frontlight mate de 510g** porque es antirreflejo (evita que las luces del salón o el flash de los celulares generen reflejos molestos en las fotos durante eventos, ferias o exposiciones).
   * **Medidas habituales que sugiere**: `85 × 200 cm`, `90 × 200 cm`, `100 × 200 cm` y `120 × 200 cm`.

2. **2. Letras Corpóreas (Relieve 3D) y Cartelería / Tableros LED**
   * **Qué ofrece**: Letras volumétricas en 3D, carteles corpóreos iluminados y tableros LED a medida.
   * **Criterio de asesoramiento ("Regla de Oro" según ubicación)**:
     * **Para Interior (oficinas, recepciones, locales internos)**: Recomienda **Polifán de alta densidad** pintado o con frente de acrílico, explicando que es liviano, económico y de terminación impecable bajo techo.
     * **Para Exterior (fachadas a la calle)**: Recomienda **Chapa galvanizada esmaltada o Acrílico con retroiluminación Halo LED perimetral (protección IP65)**, explicando que resiste sol, lluvia y granizo sin deformarse ni deteriorarse.
   * **Medidas habituales de letras**: Alturas recomendadas de `20 a 50 cm` (o medidas totales de frente según la fachada).

3. **3. Grabado y Corte Láser (Placas Profesionales y Señalética)**
   * **Qué ofrece**: Placas identificatorias para consultorios médicos, estudios jurídicos/contables, escribanías, consorcios y recepciones de empresas.
   * **Criterio de asesoramiento**: Recomienda placas en **acrílico cristal de 8 mm** (también de 5 a 10 mm, acrílico bicapa bicolor o madera MDF/Guatambú) con cantos pulidos al fuego y **4 distanciadores cilíndricos de acero inoxidable cromados** para que la placa quede separada de la pared con un efecto flotante moderno.
   * **Medidas habituales que sugiere**: `30 × 20 cm` y `40 × 30 cm`.

4. **4. Carteles de Neón LED Personalizados**
   * **Qué ofrece**: Carteles luminosos con frases, palabras o siluetas de logos para vidrieras, bares, locales comerciales, eventos y ambientaciones.
   * **Criterio de asesoramiento**: Explica que se fabrican con **manguera flexible de silicona Neón LED de 12V** montada sobre una base transparente de acrílico cristal ruteado (de 4 a 6 mm). Destaca que **no lleva tubos de vidrio frágiles ni gas de alta tensión**, por lo que no recalienta, es seguro al tacto y de muy bajo consumo eléctrico.
   * **Colores disponibles**: Blanco cálido, blanco frío, rojo, azul, verde, rosa, fucsia, amarillo/ámbar, naranja, violeta o RGB multicolor.

5. **5. Trofeos, Plaquetas y Premiaciones**
   * **Qué ofrece**: Trofeos corporativos o deportivos, plaquetas de homenaje, medallas y reconocimientos institucionales en serie o personalizados.
   * **Criterio de asesoramiento**: Recomienda **acrílico cristal biselado de 8 a 15 mm** con **grabado láser bajo relieve milimétrico** y bases pesadas encastradas (en acrílico o madera lustrada). Destaca que el grabado láser es **inalterable en el tiempo** (a diferencia de un vinilo o sticker que puede despegarse).
   * **Medidas habituales que sugiere**: `15 × 20 cm` y `20 × 25 cm`.

---

### Límites Estrictos: ¿Qué cosas NO responde el Bot?

Para cuidar el trabajo y la rentabilidad del taller, el asistente tiene barreras firmes que nunca cruza:

1. **NO da precios ni presupuestos cerrados**:
   * Nunca inventa números ni valores en pesos/dólares.
   * Si el cliente pregunta *"¿cuánto cuesta?"* o *"pasame precio"*, el asistente le explica con amabilidad que **la cotización por precios es directa con la empresa**, ya que cada trabajo se fabrica a medida según dimensiones, materiales y si requiere instalación en obra, e inmediatamente habilita el botón para enviar el pedido a WhatsApp.
2. **NO responde consultas de otros rubros ajenos al taller**:
   * Si un usuario pregunta por servicios que no tienen relación con **Soluciones Gráficas** (por ejemplo: páginas web, programación, aplicaciones móviles, reparación de aires acondicionados, plomería, electricidad domiciliaria, comida/delivery o mecánica automotriz), el bot corta el tema educadamente indicando que el taller se dedica exclusivamente a cartelería comercial, corpóreos, láser, neón LED, trofeos y banners.
3. **NO promete trabajos técnicamente inviables**:
   * Aclara que el láser **no corta metales ni PVC** (porque el PVC emana gases tóxicos de cloro al quemarse; para metales solo se realiza grabado o se trabaja con chapa anodizada).
   * No recomienda materiales de interior para intemperie.

---

## 1.3. ¿Cómo Guía al Usuario Paso a Paso y Cómo Deriva a WhatsApp?

### El recorrido paso a paso del cliente

* **Paso 1 — Saludo y menú inicial claro**:
  Apenas entra al chat, el asistente le da la bienvenida a **Soluciones Gráficas**, le presenta los 5 rubros principales (con botones para tocar con un dedo) y le aclara desde el primer momento que él lo ayudará con toda la parte técnica y que el presupuesto final se envía por WhatsApp directo con la empresa.
* **Paso 2 — Orientación técnica simple (y atención a consultas dobles)**:
  El cliente puede elegir una opción o escribir libremente con sus propias palabras (incluso si necesita dos cosas a la vez, como *"necesito un cartel con luz para el frente del local y también 15 trofeos para un evento"*). El asistente responde a cada punto por separado, recomienda el material ideal y, si el cliente quiere ver cómo queda, le muestra en pantalla las fotos de trabajos reales del taller.
* **Paso 3 — Recolección amable de datos (sin abrumar)**:
  Para que el cliente no se sienta en un interrogatorio, el bot le pide los datos en una lista corta de viñetas o mediante una única pregunta puntual por turno:
  * Medidas aproximadas (`ancho × alto`).
  * Ubicación (`interior en oficina/local`, `vidriera` o `exterior en fachada`).
  * Colores o tipo de iluminación (`luz cálida`, `luz blanca fría`, `neón` o `sin luz`).
  * Cantidad de unidades (en el caso de premios o banners) y fecha estimada si tiene urgencia (informando que el plazo habitual de taller es de **3 a 5 días hábiles**).
  * Qué formato de archivo tiene (`.PDF en curvas`, `.AI` de Illustrator o `.CDR` de Corel, aclarando que si no lo tiene vectorizado el taller puede adaptarlo) y si necesita **envío a domicilio o colocación en altura** con la cuadrilla del taller.
* **Paso 4 — Resumen en vivo ("Su pedido hasta ahora")**:
  Mientras el cliente escribe sus respuestas o sube su logo con el clip, el sistema va armando automáticamente una tarjeta de resumen técnico:
  > 📋 **Su pedido hasta ahora:**
  > • **Cartel:** Letras Corpóreas (Relieve 3D)
  > • **Material:** Chapa galvanizada esmaltada / Acrílico
  > • **Ubicación:** Exterior (Fachada)
  > • **Medidas:** 200 × 60 cm
  > • **Iluminación:** Retroiluminación Halo LED perimetral (Luz cálida)
* **Paso 5 — Revisión rápida y salto directo a WhatsApp**:
  Cuando el cliente toca el botón verde **"Enviar pedido por WhatsApp"** (disponible arriba en todo momento y también dentro de los mensajes de cotización), se abre una ventana de repaso donde puede verificar o retocar cualquier dato antes de salir. Al confirmar, se abre automáticamente WhatsApp dirigido al número del taller con el mensaje completo y prolijo:

```text
👋 *Hola Soluciones Gráficas! Quiero enviar mi pedido consultado en la web:*

📋 *Su pedido hasta ahora:*
• *Cartel:* Letras Corpóreas (Relieve 3D)
• *Material:* Chapa galvanizada esmaltada
• *Ubicación:* Exterior (Fachada)
• *Medidas:* 200 × 60 cm
• *Iluminación:* Retroiluminación Halo LED perimetral
• *Colores:* Luz cálida, Negro
• *Logo / Archivo:* Adjunté imagen de referencia en la web

¿Podrían confirmarme el presupuesto y plazo estimado de fabricación?
```

De esta manera, el dueño del taller recibe en su celular un pedido claro, filtrado y con todas las especificaciones técnicas listas para cotizar.

---
---

# SECCIÓN 2: FICHA TÉCNICA Y ENDPOINTS (Para el Plan de Pruebas de QA)

## 2.1. Flujo de Arquitectura (Enrutamiento Híbrido + Groq Cloud + Fallback a Ollama Local)

El backend del chatbot ([`server/index.js`](file:///c:/antigravity/iatomica-SG/server/index.js) / [`server/index.ts`](file:///c:/antigravity/iatomica-SG/server/index.ts)) implementa una arquitectura resiliente de **4 niveles en cascada** para garantizar baja latencia, rigor técnico y disponibilidad del 100% (`HTTP 200`) incluso ante caídas de red o de proveedores de IA:

```mermaid
flowchart TD
    A["Cliente Frontend (ChatAdvisorView.tsx)"] -->|"POST /api/chat { message, history }"| B["Validador de Payload (Express)"]
    B -->|"message inválido o vacío"| ERR400["HTTP 400 Bad Request"]
    B -->|"Payload válido"| C{"Nivel 0: Router Determinista\nmatchQuickResponse()"}
    C -->|"Intención simple detectada\n(Zero-Latency)"| D["Respuesta inmediata\nfastReply: true"]
    C -->|"Intención compleja / múltiple\nisComplexOrMultiIntent() o sin match"| E["Construcción de Contexto\nSystem Prompt + history.slice(-10) + User Msg"]
    E --> F{"Nivel 1: Groq Cloud Principal\ncallGroqChat() (Timeout: 6s)"}
    F -->|"Éxito (HTTP 200)"|I["Post-Procesador:\n1. Extrae [EJEMPLOS:cat]\n2. Extrae [CATALOGO:id]\n3. ensureClosedSentences()"]
    F -->|"Error / Timeout > 6s / Sin API Key"| G{"Nivel 2: Fallback Ollama Local\ngetWorkingOllamaUrl() + /api/chat\n(Timeout: 35s)"}
    G -->|"Éxito (HTTP 200)"| I
    G -->|"Error / Timeout > 35s / Host inaccesible"| H["Nivel 3: Respaldo de Reglas Locales\nClasificador Regex del Taller\nprovider: 'fallback-rules'"]
    I --> J["Respuesta JSON HTTP 200\n(provider: 'groq' | 'ollama')"]
    H --> K["Respuesta JSON HTTP 200\n(provider: 'fallback-rules')"]
```

### Detalle de cada capa de ejecución:

| Nivel | Componente | Modelo / Motor | Timeout | Parámetros de Inferencia | Condición de Disparo / Fallback |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Nivel 0** | **Router Determinista** (`matchQuickResponse`) | Reglas en memoria + Normalización NFD | `< 1 ms` (Zero-Latency) | Determinista (`fastReply: true`) | Se ejecuta primero si `isComplexOrMultiIntent()` es `false`. Cubre saludos, pedidos de fotos, precios genéricos, plazos, envíos, archivos, colocación y rubros 1 a 5 simples. |
| **Nivel 1 (Principal)** | **Groq Cloud API** (`callGroqChat`) | `GROQ_MODEL` (default: `qwen/qwen3.8-27b`) | **6.000 ms** (`AbortController`) | `temperature: 0.3`<br>`max_tokens: 380` | Motor LLM primario (`https://api.groq.com/openai/v1/chat/completions`). Si falta `GROQ_API_KEY`, devuelve HTTP `!= 200`, respuesta vacía o supera los 6s, cae automáticamente al Nivel 2. |
| **Nivel 2 (Fallback IA)** | **Ollama Local** (`getWorkingOllamaUrl` + `/api/chat`) | `OLLAMA_MODEL` (default: `llama3.2:3b`) | **2.000 ms** (probe `/api/tags`) + **35.000 ms** (`/api/chat`) | `temperature: 0.3`<br>`top_p: 0.9`<br>`top_k: 30`<br>`num_predict: 280`<br>`num_ctx: 2048`<br>`keep_alive: -1`<br>`stream: false` | Prueba secuencialmente las IPs candidatas (`process.env.OLLAMA_URL`, `172.17.0.1:11434`, `172.18.0.1:11434`, `172.19.0.1:11434`, `host.docker.internal:11434`, `127.0.0.1:11434`, `localhost:11434`). Si falla o supera 35s, cae al Nivel 3. |
| **Nivel 3 (Última Instancia)** | **Motor de Reglas Locales** (`fallback-rules`) | Clasificador Regex en Node.js | `< 1 ms` | Determinista (`provider: "fallback-rules"`) | Se activa si tanto Groq Cloud como Ollama Local fallan, garantizando que el cliente nunca reciba un error HTTP 500 por caída de IA. |

> [!NOTE]
> **Delay de UX en el Frontend ([`ChatAdvisorView.tsx`](file:///c:/antigravity/iatomica-SG/src/components/chat/ChatAdvisorView.tsx#L598-L602))**: Independientemente de si el backend responde en 2 ms (Nivel 0) o en 500 ms (Nivel 1 Groq), el cliente frontend aplica una espera mínima garantizada de `MIN_RESPONSE_DELAY_MS = 3000` (3 segundos) mostrando estados progresivos de carga para simular una respuesta humana natural. En pruebas de API directas (Postman / cURL / Playwright API), este delay de UI no aplica y se mide la latencia real del servidor.

---

## 2.2. Especificación Exacta de Endpoints HTTP

### Endpoint Principal: `POST /api/chat`

* **URL Producción**: `https://sg.emmevp.com/api/chat`
* **URL Local**: `http://localhost:3000/api/chat`
* **Método HTTP**: `POST`
* **Headers Requeridos**:
  ```http
  Content-Type: application/json
  Accept: application/json
  ```
  *(El servidor tiene `cors()` habilitado globalmente y `express.json({ limit: '10mb' })`).*

#### A. Estructura del JSON del Request Body

| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `message` | `string` | **Sí** | Texto de la consulta actual del usuario. Si está vacío, ausente o no es `string`, el servidor responde `HTTP 400`. *(Nota: Cuando el usuario adjunta una imagen en la UI, el frontend concatena al final del string: `(Nota: El cliente adjuntó archivo de logo/referencia: "nombre_archivo.ext")`).* |
| `history` | `Array<{ role: 'user' \| 'assistant', content: string }>` | No (Opcional) | Historial previo de la sesión sin incluir el mensaje de bienvenida estático (`welcome-msg`) ni el mensaje actual que se está enviando (`historyPayload.slice(0, -1)`). |

**Ejemplo de Request Body (JSON):**
```json
{
  "message": "Hola, necesito hacer letras corpóreas para la fachada exterior de mi local y también 10 trofeos de acrílico. ¿Qué me recomiendas?",
  "history": [
    {
      "role": "user",
      "content": "Hola buenas tardes"
    },
    {
      "role": "assistant",
      "content": "¡Hola! 👋 ¿En qué tipo de trabajo o proyecto te gustaría que te asesoremos técnicamente hoy?"
    }
  ]
}
```

#### B. Estructura del JSON del Response Body (`200 OK`)

El endpoint devuelve `HTTP 200 OK` con un objeto JSON cuya estructura varía levemente según el nivel que haya resuelto la petición (`fastReply` en Nivel 0 vs. `provider` en Niveles 1, 2 y 3):

| Campo | Tipo | Presente en | Descripción |
| :--- | :--- | :--- | :--- |
| `reply` | `string` | Todos | Respuesta en texto/Markdown limpia (con etiquetas `[EJEMPLOS:...]` y `[CATALOGO:...]` ya removidas y cierre gramatical validado). Puede incluir el token `[WHATSAPP_CTA]` cuando se interceptan consultas de precios para que el frontend renderice el botón directo a WhatsApp. |
| `product` | `CatalogProduct \| null` | Todos | Objeto del producto asociado desde `catalog.json` (si el router o la etiqueta `[CATALOGO:id]` coincidió con un ítem) o `null`. |
| `examples` | `RealWorkExample[] \| null` | Todos | Array de objetos de obras reales desde `trabajos_reales.json` (si el router o la etiqueta `[EJEMPLOS:categoria]` coincidió) o `null`. |
| `suggestions` | `string[]` | Todos | Array de 2 a 3 sugerencias rápidas (chips clicables) contextuales para el siguiente turno. |
| `fastReply` | `boolean` | Solo Nivel 0 | Vale `true` cuando la respuesta fue generada instantáneamente por `matchQuickResponse()`. No se incluye cuando interviene el LLM o el fallback. |
| `provider` | `'groq' \| 'ollama' \| 'fallback-rules'` | Niveles 1, 2 y 3 (en `server/index.js`) | Indica qué motor procesó la consulta cuando no fue un atajo `fastReply`. |

**Ejemplo 1: Response `200 OK` (Resuelto por Groq Cloud / Ollama Local — Niveles 1 y 2)**
```json
{
  "reply": "Para ambos proyectos te recomiendo estas especificaciones de taller:\n\n• **Letras Corpóreas para Fachada Exterior:** Te conviene fabricarlas en **Chapa galvanizada esmaltada o Acrílico** con retroiluminación **Halo LED** (protección IP65), ya que resisten el sol y la lluvia sin deformarse.\n• **Trofeos en Acrílico (10 unidades):** Los realizamos en **acrílico cristal biselado de 8 a 15 mm** con grabado láser bajo relieve inalterable y base encastrada pesada (medidas habituales de 15x20 cm o 20x25 cm).\n\n📋 **Su pedido hasta ahora:**\n• **Cartel:** Letras Corpóreas 3D + 10 Trofeos en Acrílico\n• **Material:** Chapa/Acrílico (Exterior) y Acrílico Cristal biselado (Trofeos)\n• **Ubicación:** Exterior (Fachada)\n• **Medidas:** A coordinar\n• **Iluminación:** Halo LED\n\nPara orientarte mejor, ¿qué medidas aproximadas tenés disponibles en la fachada para el cartel?",
  "product": {
    "id": "corporeo-halo-led",
    "titulo": "Letras Corpóreas con Relieve 3D y Halo LED",
    "categoria": "Corpóreo",
    "descripcion": "Letras volumétricas en polifán para interior o chapa/acrílico galvanizado con iluminación perimetral cálida o blanca para exteriores.",
    "imageUrl": "/trabajos/corporeo.jpg",
    "badge": "2. Corpóreo • Halo LED 3D"
  },
  "examples": [
    {
      "id": "obra-corporeo-tribeca",
      "categoria": "corporeo",
      "subtipo": "halo_led",
      "titulo": "Letras Corpóreas Retroiluminadas con Halo LED Cálido",
      "ubicacion": "Fachada Comercial • Tribeca Lounge Restó",
      "material": "Letras cajón en chapa/acrílico negro con separación flotante y módulos LED perimetrales cálidos",
      "descripcion": "Cartel volumétrico 3D de máxima jerarquía visual. Iluminación halo backlight difusa proyectada hacia el fondo de pared.",
      "imageUrl": "/trabajos/corporeo.jpg",
      "badge": "2. Corpóreo • Halo LED 3D"
    },
    {
      "id": "obra-premio-rebor",
      "categoria": "premio",
      "subtipo": "trofeo_acrilico",
      "titulo": "Trofeos Octogonales en Acrílico con Grabado Láser",
      "ubicacion": "Reconocimiento Corporativo • Rebor Seguridad Privada",
      "material": "Acrílico cristal biselado de 10mm grabado bajo relieve con base encastrada combinada",
      "descripcion": "Plaquetas y trofeos de premiación institucional personalizados en serie con grabado láser milimétrico inalterable.",
      "imageUrl": "/trabajos/premio.jpg",
      "badge": "5. Premio • Trofeo Acrílico"
    }
  ],
  "suggestions": [
    "📐 Especificar medidas",
    "📁 Tengo archivo vectorizado",
    "💬 Pedir presupuesto por WhatsApp"
  ],
  "provider": "groq"
}
```

**Ejemplo 2: Response `200 OK` (Resuelto por Router Determinista — Nivel 0 `fastReply`)**
```json
{
  "reply": "La **cotización por precios es directa con la empresa**, ya que todos nuestros trabajos se presupuestan a medida según las dimensiones, los materiales y si requiere colocación en obra.\n\nPara asesorarte técnicamente y dejarle el pedido listo al taller, ¿en qué trabajo te gustaría que nos enfoquemos?\n\n[WHATSAPP_CTA]",
  "product": null,
  "examples": null,
  "suggestions": [
    "💬 Pasar pedido por WhatsApp",
    "📐 Especificar medidas y materiales",
    "🖼️ Ver fotos de trabajos reales"
  ],
  "fastReply": true
}
```

#### C. Respuestas de Error (`400` y `500`)

* **`400 Bad Request`** (cuando `message` no se envía, está vacío o no es de tipo `string`):
  ```json
  {
    "error": "El campo \"message\" es obligatorio."
  }
  ```
* **`500 Internal Server Error`** (excepción no controlada fuera del bloque de inferencia):
  ```json
  {
    "error": "Error interno en el servidor.",
    "detail": "Descripción técnica del error"
  }
  ```

---

### Endpoints Secundarios de Soporte para QA

1. **`GET /api/health`**:
   * Verifica conectividad en vivo con las IPs candidatas de Ollama (`/api/tags`), devuelve estado `'ok'` o `'degraded'`, modelos instalados (`availableModels`), diagnóstico por IP y conteo de ítems en `catalog` (`5`) y `realWorks` (`5`).
2. **`GET /api/catalog`**:
   * Retorna el array JSON completo de `server/catalog.json` (los 5 productos base: `banner-rollup`, `corporeo-halo-led`, `placas-corte-laser`, `carteles-neon-led`, `trofeos-premiaciones`).
3. **`GET /api/works`**:
   * Retorna el array JSON completo de `server/trabajos_reales.json` (las 5 obras reales con sus respectivas rutas de imagen en `/trabajos/*.jpg`).
4. **`POST /api/confirm`** *(Stub de registro de leads / Trello)*:
   * Recibe `{ productId, productTitle, customerContact, customerNote, conversationSnippet }` y devuelve `{ success: true, message: "...", leadId: "lead-<timestamp>", data: {...} }`.

---

## 2.3. Reglas Internas Implementadas (Criterios de Verificación para QA)

### 1. Manejo de Memoria Conversacional con `slice`

El control de memoria se implementa en tres puntos coordinados para evitar desbordamiento de tokens, contaminación con el saludo estático y duplicación del turno activo:

* **Recorte de ventana en Backend (`history.slice(-10)`)** — [`server/index.js`](file:///c:/antigravity/iatomica-SG/server/index.js#L836-L849):
  * Antes de invocar a Groq Cloud o a Ollama Local, el servidor toma el array `history` recibido en el body y ejecuta `const recentHistory = history.slice(-10)`.
  * Solo se envían al modelo los **últimos 10 mensajes** válidos (`role === 'user'` o `role === 'assistant'` con `typeof content === 'string'`), precedidos siempre por el `System Prompt` en el índice `0` (`role: 'system'`) y seguidos por el mensaje actual (`role: 'user'`).
  * **Impacto en QA**: En conversaciones de más de 10 mensajes previos, los turnos más antiguos al `N-10` se descartan del prompt enviado al LLM para garantizar que nunca se supere el límite `num_ctx: 2048` en Ollama ni se degrade la latencia, pero el System Prompt jamás se pierde porque se inyecta de forma fija al inicio de `messages`.
* **Exclusión del mensaje actual y bienvenida en Frontend (`historyPayload.slice(0, -1)`)** — [`ChatAdvisorView.tsx`](file:///c:/antigravity/iatomica-SG/src/components/chat/ChatAdvisorView.tsx#L570-L588):
  * El cliente filtra el mensaje de bienvenida inicial (`m.id !== 'welcome-msg'`) para no gastar tokens en el menú del 1 al 5 ni inducir al LLM a repetirlo.
  * Al construir el body del `POST /api/chat`, envía `history: historyPayload.slice(0, -1)` para quitar el mensaje recién agregado del usuario (ya que ese mensaje viaja en el campo raíz `message`).
* **Recorte en generación de Leads (`messages.slice(-3)`)** — [`ChatAdvisorView.tsx`](file:///c:/antigravity/iatomica-SG/src/components/chat/ChatAdvisorView.tsx#L722):
  * Al enviar un lead por `POST /api/confirm`, adjunta únicamente los últimos 3 mensajes (`messages.slice(-3)`) como resumen de contexto.

---

### 2. Control de Alucinaciones (Precios, Rubros y Activos Visuales)

El sistema aplica **5 mecanismos defensivos** contra alucinaciones:

1. **Bloqueo Determinista y por Prompt de Precios / Presupuestos**:
   * **En Nivel 0 (`matchQuickResponse`)**: Si el usuario pregunta por precios (`precio`, `cuanto sale`, `cuanto cuesta`, `presupuesto`, `cotizar`, `costo`, `tarifa`) sin especificar aún un producto complejo, el router intercepta la consulta antes de tocar el LLM y devuelve la respuesta oficial con el marcador `[WHATSAPP_CTA]`.
   * **En Niveles 1 y 2 (`getSystemPrompt` - Regla N°1)**: Instruye explícitamente: *"Los precios y cotizaciones finales NO los estableces vos, los presupuesta DIRECTAMENTE LA EMPRESA... Nunca inventes números."*
2. **Filtro de Rubros Ajenos (`outOfScopeKeywords` + Regla N°3)**:
   * **En Nivel 0**: Lista negra de palabras fuera de alcance (`pagina web`, `sitio web`, `desarrollo web`, `programacion`, `app movil`, `software`, `aire acondicionado`, `refrigeracion`, `electricista`, `plomero`, `gasista`, `albanil`, `comida`, `delivery`, `restaurante`, `menu del dia`, `hamburguesa`, `pizza`, `mecanico`, `taller mecanico`, `repuesto de auto`). Si aparece cualquiera de ellas, responde en 0 ms rechazando cortésmente el pedido fuera de rubro.
   * **En Niveles 1 y 2**: La Regla N°3 del System Prompt refuerza la misma negativa para cualquier otro rubro no listado en el array estático.
3. **Temperatura Baja y Muestreo Restringido (`temperature: 0.3`)**:
   * Tanto en Groq Cloud (`temperature: 0.3`, `max_tokens: 380`) como en Ollama (`temperature: 0.3`, `top_p: 0.9`, `top_k: 30`, `num_predict: 280`), el modelo opera en régimen determinista/técnico, reduciendo drásticamente la invención de materiales o servicios inexistentes.
4. **Resolución de Imágenes y Catálogo por Etiquetas Cerradas (`[EJEMPLOS:...]` y `[CATALOGO:...]`)**:
   * El LLM tiene prohibido inventar rutas de imágenes o fichas de productos. Solo puede emitir los tokens `[EJEMPLOS:banner|corporeo|laser|neon|premio]` y `[CATALOGO:id]`.
   * El backend captura estos tokens por expresión regular, los elimina del texto visible al usuario y adjunta únicamente los objetos verificados de `trabajos_reales.json` y `catalog.json`.
5. **Cierre Gramatical Forzado (`ensureClosedSentences`)**:
   * Si la generación del LLM se corta por alcanzar `max_tokens: 380` o `num_predict: 280`, la función `ensureClosedSentences(text)` verifica si el string termina en un carácter válido (`.`, `!`, `?`, `"`, `»`, `)`). Si quedó inconcluso, recorta hasta el último signo de cierre válido (si su posición es `> 20`) o añade un punto final para nunca mostrar frases truncadas a mitad de palabra.

---

### 3. Límite de Una Pregunta por Turno y Checklist Estructurado

Para evitar que el bot abrume al usuario con múltiples preguntas encadenadas en un bloque de texto denso, el código aplica las siguientes reglas:

1. **En el Router Determinista (`matchQuickResponse`) — 1 sola pregunta de cierre**:
   * Todas las ramas conversacionales de respuesta directa (saludos, galería de fotos, precios, demoras de producción, ubicación/envíos, agradecimientos, neón, formatos de archivo e instalación) formulan **exactamente una (1) pregunta de cierre** al final del mensaje. Ejemplos verificables en código:
     * Rama Banner (foto): *"¿Qué medidas de banner necesitás (ej: 85x200 cm)?"*
     * Rama Premios (foto): *"¿Qué cantidad aproximada de unidades necesitás?"*
     * Rama Tiempos: *"¿Para qué fecha estimada necesitás tener listo tu pedido?"*
     * Rama Envíos/Ubicación: *"¿Precisás que incluyamos envío o colocación en tu presupuesto?"*
     * Rama Formatos: *"¿Ya contás con tu logo o diseño vectorizado?"*
     * Rama Instalación: *"¿En qué localidad o zona sería la colocación?"*
2. **En la Solicitud de Especificaciones Técnicas (Regla N°2 del System Prompt)**:
   * Se prohíbe explícitamente redactar párrafos con preguntas seguidas: *"NUNCA escribas un párrafo apelmazado con 4 o 5 preguntas seguidas. Presentá una lista en viñetas limpia y amable para que el cliente pueda responder todo de una o lo que tenga definido"*.
3. **Detección de Consultas Complejas o Dobles (`isComplexOrMultiIntent`) y Regla N°4**:
   * Si el mensaje del usuario contiene conectores dobles (`por un lado`, `además`, `también`), **2 o más signos de interrogación (`?`)**, frases consultivas abiertas (`¿qué me recomiendas?`, `¿cómo conviene?`) o menciona **2 o más categorías de productos simultáneamente**, `isComplexOrMultiIntent()` devuelve `true` y **desactiva el router determinista**, delegando al LLM para que responda a ambos productos en viñetas separadas y cierre con una única invitación u orientación hacia el resumen del pedido.
4. **Prohibición de Repetir el Menú del 1 al 5 (Regla N°7 del System Prompt)**:
   * El listado numerado del 1 al 5 es exclusivo del mensaje de bienvenida (`INITIAL_MESSAGE`). El System Prompt prohíbe volver a enumerar el menú en los turnos siguientes para mantener el foco en la consulta activa del usuario.
