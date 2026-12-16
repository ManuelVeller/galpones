# Soluciones Gráficas — Asesor Técnico Comercial con IA
## Manual de Producto, Filosofía de Diseño y Guía de Uso

---

## 1. ¿Cómo está pensado el Asesor? (Visión y Filosofía)

En el rubro de la cartelería, corpóreos y gráfica comercial, **el mayor cuello de botella en ventas son las consultas no cualificadas**:
* Clientes que preguntan *"¿cuánto sale un cartel?"* sin saber medidas, materiales ni si va en interior o exterior.
* Pérdida de horas de atención respondiendo preguntas repetitivas sobre materiales o formatos de archivos.
* Esperas largas para el cliente que enfrían la venta antes de llegar a WhatsApp.

El **Asesor Virtual Inteligente** fue concebido como un **filtro técnico-comercial activo**. No es un simple "bot de preguntas frecuentes" ni un formulario rígido: es un asesor que simula la atención de un experto de taller que comprende la necesidad del cliente, le aconseja la mejor solución técnica y lo guía para que llegue a WhatsApp con su **pedido pre-armado y listo para presupuestar**.

```
[ Cliente entra con una idea ] 
            │
            ▼
[ Asesor Virtual con IA (Ollama Llama 3.2) ]
            │
    ┌───────┴───────────────────────┐
    ▼                               ▼
(Interior)                      (Exterior)
Recomienda Polifán          Recomienda Chapa / Halo LED
    │                               │
    └───────┬───────────────────────┘
            ▼
[ Solicita Medidas aproximadas y Colores ]
            │
            ▼
[ Botón 1-Clic: Envío de Resumen Estructurado a WhatsApp ]
```

---

## 2. Los 4 Pilares del Sistema

### 1. Costo Cero Real (Sin cobro por tokens)
* **Motor Local Autónomo:** Utiliza **Ollama con el modelo Llama 3.2 (3B)** corriendo en el propio servidor VPS de la empresa.
* **Sin APIs de terceros:** No consume OpenAI, Claude ni servicios de suscripción mensual por uso. Se pueden procesar 10 o 10.000 conversaciones sin pagar un solo centavo de tokens.

### 2. Conversación Natural y Pausada (Mínimo 2 segundos)
* Para evitar la sensación de "máquina automática" que contesta en 0 milisegundos, el sistema tiene una **demora intencional mínima de 2 segundos** con un indicador de pensamiento animado (`"Analizando opciones técnicas..."`).
* Esto genera confianza, da la sensación de que alguien del taller está revisando el requerimiento y mejora la percepción de calidad.

### 3. Capacidad Multi-Consulta (Atención punto por punto)
* Si un cliente pregunta por dos cosas distintas (ej: *"quiero premios grabados y también un cartel con letras para el torneo"*), el asesor **no descarta ninguna**.
* Responde de forma estructurada con viñetas para cada producto, ofreciendo medidas recomendadas y cerrando con una sola pregunta orientadora para no abrumar al cliente.

### 4. Soporte Visual de Trabajos Reales
* El bot no sólo describe: cuando habla de un corpóreo, un cartel de neón o una placa láser, el sistema adjunta automáticamente **fotografías de trabajos reales realizados en el taller**, junto con la ubicación y las especificaciones exactas.

---

## 3. La Base de Conocimiento Cargada (El "Por Qué" de cada información)

La inteligencia del asesor se apoya en 5 especialidades nucleares del taller, con reglas técnicas estrictas diseñadas para **proteger los márgenes y tiempos del taller**:

| Especialidad | Materiales que recomienda | ¿Por qué esta recomendación? | Pregunta clave que hace el bot |
| :--- | :--- | :--- | :--- |
| **1. Letras Corpóreas (Relieve 3D)** | **Interior:** Polifán de alta densidad pintado.<br>**Exterior:** Chapa galvanizada o Acrílico con luz **Halo LED**. | El polifán al exterior se degrada con sol y granizo. La chapa o acrílico sellado IP65 garantiza durabilidad comercial sin reclamos. | *¿Qué medidas aproximadas (ancho x alto) y qué colores o iluminación tenés pensados?* |
| **2. Placas y Señalética Láser** | Acrílico cristal de 8mm con cantos pulidos al fuego y **4 distanciadores de acero inoxidable**. | El láser no corta metal ni PVC (por emanación de gases tóxicos). El acrílico cristal con distanciadores cromados da presencia profesional para consultorios y estudios. | *¿Qué medidas (ej: 30x20 o 40x30 cm) y qué texto o logo necesitás en la placa?* |
| **3. Trofeos y Premiaciones** | Acrílico cristal de 8 a 15mm biselado con grabado bajo relieve milimétrico y base encastrada. | El grabado láser bajo relieve es inalterable en el tiempo (no se despega como un vinilo o sticker). | *¿Qué cantidad aproximada de unidades necesitás y para qué fecha es el evento?* |
| **4. Banners y Displays** | Roll-Up autoenrollable (85x200 o 90x200 cm) en **lona frontlight mate 510g** con bolso. | La lona mate evita los reflejos molestos en fotos y flashes durante eventos y exposiciones. El mecanismo autoenrollable protege la gráfica en traslados. | *¿Qué medidas de banner tenés pensadas para el evento?* |
| **5. Neón LED** | Manguera flexible Neón LED 12V montada sobre base de acrílico ruteado transparente. | No utiliza tubos de vidrio frágiles con gas de alta tensión. Es seguro al tacto, consume muy poca energía y resiste golpes leves en locales comerciales. | *¿Qué frase, palabra o logo y qué colores de neón te gustaría armar?* |

> ⚠️ **¿Por qué el bot nunca inventa precios exactos?**  
> En cartelería, cotizar a ciegas genera pérdidas o presupuestos erróneos. El bot aclara amablemente que *"todos los trabajos se presupuestan a medida según dimensiones, material y si requiere colocación en obra"*, guiando al cliente a definir las variables antes de cerrar el número en WhatsApp.

---

## 4. Guía de Uso Paso a Paso

### A. Para el Cliente que visita la Web

1. **Ingreso directo:** Al ingresar a la web, el cliente hace clic en **"Asesor Virtual con IA"**.
2. **Interfaz envolvente:** La conversación se presenta en una tarjeta central flotante y redondeada (`rounded-[28px]`), limpia y libre de distracciones.
3. **Planteo de la idea:** El cliente puede escribir con sus propias palabras, por ejemplo:
   > *"Hola, quiero abrir una barbería y necesito un cartel para la fachada con luz y una placa para la recepción."*
4. **Respuesta guiada:** En 2 a 3 segundos, el asesor:
   * Le explica que para la fachada exterior conviene chapa o acrílico con luz Halo LED cálida o blanca.
   * Le recomienda para la recepción acrílico cristal con distanciadores de acero.
   * Le muestra ejemplos fotográficos de obras similares.
   * Le pregunta las medidas aproximadas.
5. **Cierre a WhatsApp con 1 clic:** Con solo tocar el botón verde **"Enviar pedido por WhatsApp"**, se abre un chat directo con el vendedor con un mensaje pre-formateado que incluye:
   * Tipo de producto.
   * Medidas estimadas.
   * Materiales conversados.
   * Si adjuntó logo o foto en el chat.

### B. Para el Equipo Comercial y Ventas

1. **Recepción del Lead:** En lugar de recibir un mensaje genérico como *"Hola precio"*, el vendedor recibe en su WhatsApp:
   ```text
   👋 Hola Soluciones Gráficas! Quiero enviar mi pedido consultado en la web:
   📋 Detalle del pedido:
   • Producto: Letras Corpóreas con luz Halo LED
   • Medidas: 200 x 50 cm
   • Ubicación: Fachada exterior
   • Material: Chapa esmaltada negra con Halo LED blanco cálido
   • Logo: Adjunté imagen de referencia en la web
   ¿Podrían confirmarme el presupuesto y plazo estimado de fabricación?
   ```
2. **Cierre inmediato:** El vendedor ya cuenta con todos los datos necesarios para cotizar en minutos, reduciendo los tiempos de respuesta y multiplicando la tasa de conversión.

---

## 5. Resumen de Características Técnicas

* **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS con micro-animaciones e interfaz de tarjeta flotante redondeada (`rounded-[28px]`, sombra suave y scroll embebido).
* **Backend:** Node.js 20 con Express + Middleware CORS + almacenamiento de catálogo y obras reales en memoria.
* **Modelo IA:** Ollama (`llama3.2:3b`), temperatura calibrada en `0.3` para rigor técnico y ventana de contexto de 2048 tokens.
* **Despliegue:** Contenedor Docker multi-stage optimizado para Debian Slim en Coolify (VPS Linux con Traefik y SSL automático).
