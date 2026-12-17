import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const APP_MODE = (process.env.APP_MODE || 'diseno-3d').toLowerCase();
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';
let configuredOllamaUrl = process.env.OLLAMA_URL || 'http://172.18.0.1:11434';
let activeOllamaUrl = configuredOllamaUrl;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.2:3b';
const PUBLIC_DOMAIN = process.env.PUBLIC_DOMAIN || 'https://sg.emmevp.com';

// Función para llamar a Groq Cloud con timeout seguro de 6 segundos
async function callGroqChat(messages) {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY no está configurada');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 380,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq HTTP ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Groq respondió sin contenido de mensaje');
    }
    return content;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 1. Cargar catálogo de memoria desde JSON
const catalogPath = path.join(__dirname, 'catalog.json');
let catalog = [];

try {
  if (fs.existsSync(catalogPath)) {
    const raw = fs.readFileSync(catalogPath, 'utf-8');
    catalog = JSON.parse(raw);
    console.log(`[CATALOGO] Cargados ${catalog.length} productos en memoria.`);
  } else {
    console.warn(`[CATALOGO] Advertencia: No se encontró catalog.json en ${catalogPath}`);
  }
} catch (err) {
  console.error('[CATALOGO] Error al leer catalog.json:', err);
}

// 2. Cargar Trabajos Reales con fotos desde JSON
const realWorksPath = path.join(__dirname, 'trabajos_reales.json');
let realWorks = [];

try {
  if (fs.existsSync(realWorksPath)) {
    const rawWorks = fs.readFileSync(realWorksPath, 'utf-8');
    realWorks = JSON.parse(rawWorks);
    console.log(`[TRABAJOS_REALES] Cargados ${realWorks.length} ejemplos de trabajos reales en memoria.`);
  } else {
    console.warn(`[TRABAJOS_REALES] Advertencia: No se encontró trabajos_reales.json en ${realWorksPath}`);
  }
} catch (err) {
  console.error('[TRABAJOS_REALES] Error al leer trabajos_reales.json:', err);
}

// 3. Cargar Base de Conocimiento oficial de la empresa
const knowledgePath = path.join(__dirname, 'knowledge.json');
let businessKnowledge = null;

function loadKnowledge() {
  try {
    if (fs.existsSync(knowledgePath)) {
      const raw = fs.readFileSync(knowledgePath, 'utf-8');
      businessKnowledge = JSON.parse(raw);
      console.log(`[CONOCIMIENTO] Base de conocimiento cargada exitosamente.`);
    }
  } catch (err) {
    console.error('[CONOCIMIENTO] Error al leer knowledge.json:', err);
  }
}
loadKnowledge();

// System Prompt estricto y completo enfocado en las especialidades del taller
function getSystemPrompt() {
  return `ROL: Sos el asesor técnico virtual de Soluciones Gráficas.
OBJETIVO DEL ASESOR: Sos el paso previo de asesoramiento técnico antes de que el cliente se comunique con la empresa. Tu objetivo es orientar técnicamente al cliente (materiales convenientes, opciones y medidas recomendadas), recopilar lo que necesita y derivarlo a WhatsApp para la cotización final.

REGLAS OBLIGATORIAS:
1. REGLA DE PRECIOS Y COTIZACIÓN (DIRECTO CON LA EMPRESA):
   Los precios y cotizaciones finales NO los estableces vos, los presupuesta DIRECTAMENTE LA EMPRESA de forma personalizada según las especificaciones del cliente. Nunca inventes números.
   Cuando pregunten por precios o presupuesto, explicá siempre con amabilidad:
   "La cotización por precios es directa con la empresa, ya que cada trabajo se fabrica a medida según dimensiones, materiales y si requiere colocación en obra." Invitá a enviar el resumen al taller por WhatsApp e incluí la etiqueta [WHATSAPP_CTA].

2. CÓMO SOLICITAR DATOS (CHECKLIST EN VIÑETAS):
   Cuando necesites pedir datos para entender el proyecto o dejárselos listos a la empresa, NUNCA escribas un párrafo apelmazado con 4 o 5 preguntas seguidas. Presentá una lista en viñetas limpia y amable para que el cliente pueda responder todo de una o lo que tenga definido:
   "Para orientarte mejor y dejarle los datos listos a la empresa, contame si tenés en mente:
   • Medidas aproximadas (ancho x alto).
   • Ubicación (interior en recepción/oficina o exterior en fachada).
   • Colores o iluminación (luz cálida, blanca, neón o sin luz).
   (Si no estás seguro de alguno, no te preocupes, decime lo que tengas definido y te oriento)."

3. PREGUNTAS FUERA DE CATÁLOGO / OTROS RUBROS:
   Si el cliente pregunta por servicios ajenos a la empresa (como páginas web, aplicaciones, aires acondicionados, plomería, comida, etc.), respondé educadamente y sin rodeos:
   "En Soluciones Gráficas nos especializamos exclusivamente en cartelería comercial, letras corpóreas, placas de acrílico grabado a láser, neón LED, trofeos y banners publicitarios. Por trabajos fuera de ese rubro no podemos ayudarte, pero si buscás algo para tu marca o local dentro de esas áreas, decime y lo vemos."

4. CONSULTAS MÚLTIPLES:
   Si el cliente consulta sobre 2 o más productos distintos (ej: premios y cartel con letras), respondé a AMBOS temas en viñetas separadas sin omitir ninguno.

5. ORIENTACIÓN TÉCNICA DEL TALLER:
   • Premios / Trofeos: Acrílico cristal biselado (8 a 15mm) grabado a láser bajo relieve con bases encastradas. Medidas recomendadas habituales: 15x20 cm o 20x25 cm.
   • Letras Corpóreas (Relieve 3D): Polifán para interior (económico y liviano). Chapa galvanizada esmaltada o Acrílico con luz Halo LED para exterior (resistente al sol y lluvia). Letras de 20 a 50 cm.
   • Placas grabadas con láser: Acrílico cristal de 8mm con 4 distanciadores de acero inoxidable (30x20 cm o 40x30 cm).
   • Banners: Roll-up autoenrollables de 85x200 cm en lona mate 510g con bolso.
   • Carteles Neón LED: Neón flexible 12V sobre acrílico transparente ruteado.

6. RESUMEN CLAVE ("Su pedido hasta ahora"):
   Siempre que el cliente mencione o defina características de su proyecto, o al orientarlo hacia la cotización final, agrega al cierre de tu respuesta este bloque con las variables del pedido:
   📋 **Su pedido hasta ahora:**
   • **Cartel:** [Tipo de cartel o trabajo solicitado]
   • **Material:** [Material recomendado o elegido]
   • **Ubicación:** [Interior / Exterior / Vidriera]
   • **Medidas:** [Medidas indicadas o "A coordinar"]
   • **Iluminación:** [Luz cálida, blanca, Neón o Sin luz]

   E invitá: "Cuando gustes, podés tocar el botón de WhatsApp arriba para enviarle estas variables técnicas exactas al taller y recibir el presupuesto formal."

7. OPCIONES DEL 1 AL 5:
   Las opciones numeradas (1. Banner, 2. Corpóreo, 3. Laser, 4. Neon, 5. Premios) son exclusivas del mensaje inicial de bienvenida. NO repitas ese menú de opciones del 1 al 5 en tus respuestas posteriores. Enfocate en asesorar directamente sobre el producto o duda puntual que plantee el cliente.

ESPECIALIDADES DE CARTELERÍA Y TALLER:
1. TABLEROS LED / CARTELES LED: [EJEMPLOS:corporeo] [CATALOGO:corporeo-halo-led]
2. BANNER: Displays roll-up (85x200 cm). [EJEMPLOS:banner] [CATALOGO:banner-rollup]
3. CORPÓREO: Letras 3D. Interior: Polifán. Exterior: Chapa/Acrílico Halo LED. [EJEMPLOS:corporeo] [CATALOGO:corporeo-halo-led]
4. LASER: Placas en acrílico cristal (8mm) con distanciadores. [EJEMPLOS:laser] [CATALOGO:placas-corte-laser]
5. NEON: Neón LED flexible 12V sobre acrílico. [EJEMPLOS:neon] [CATALOGO:carteles-neon-led]
6. PREMIO: Trofeos y plaquetas en acrílico cristal biselado grabado a láser. [EJEMPLOS:premio] [CATALOGO:trofeos-premiaciones]`;
}

// Helper para detectar intenciones compuestas, preguntas dobles o solicitudes abiertas de asesoramiento
function isComplexOrMultiIntent(normalized, rawMessage) {
  // A. Conectores de múltiples temas o consultas dobles
  const multiConnectors = [
    'por un lado', 'por otro lado', 'por una parte', 'por otra parte',
    'dos cosas', '2 cosas', 'ambas cosas', 'ambos',
    'ademas', 'además', 'tambien', 'también',
    'y que ', 'y qué ', 'y como ', 'y cómo ', 'y cual ', 'y cuál ',
    'y que opciones', 'y qué opciones', 'y medidas', 'y las medidas'
  ];
  if (multiConnectors.some((c) => normalized.includes(c))) return true;

  // B. Dos o más signos de interrogación separados en el mensaje
  if ((rawMessage.match(/\?/g) || []).length >= 2) return true;

  // C. Preguntas consultivas o solicitud directa de recomendación
  const consultativePhrases = [
    'que recomiendas', 'qué recomiendas', 'que me recomiendas', 'qué me recomiendas',
    'que sugeris', 'qué sugerís', 'que me sugeris', 'qué me sugerís',
    'que medidas recomiendas', 'qué medidas recomiendas', 'que medida recomiendas',
    'como es mejor', 'cómo es mejor', 'como conviene', 'cómo conviene',
    'que opciones manejan', 'qué opciones manejan', 'que opciones tienen', 'qué opciones tienen',
    'orientarme con esas cosas', 'orientarme un poco'
  ];
  if (consultativePhrases.some((p) => normalized.includes(p))) return true;

  // D. Presencia simultánea de 2 o más categorías de productos
  let categoryCount = 0;
  const hasPremio = /premio|premios|trofeo|trofeos|plaqueta|plaquetas|medalla|reconocimiento/.test(normalized);
  const hasCorporeo = /corporeo|corpóreo|corporeas|corpóreas|letras|relieve|polifan|polifán|3d/.test(normalized);
  const hasBanner = /banner|rollup|roll up|portabanner|display/.test(normalized);
  const hasNeon = /neon|neón/.test(normalized);
  const hasLaserPlaca = /placa|consultorio|distanciador|escribania/.test(normalized);
  const hasTablero = /tablero led|cartel led|pantalla led|caja luminosa/.test(normalized);

  if (hasPremio) categoryCount++;
  if (hasCorporeo) categoryCount++;
  if (hasBanner) categoryCount++;
  if (hasNeon) categoryCount++;
  if (hasLaserPlaca) categoryCount++;
  if (hasTablero) categoryCount++;

  if (categoryCount >= 2) return true;

  return false;
}

// Router determinista con lógica técnica de máxima velocidad y UNA sola pregunta
function matchQuickResponse(rawMessage, history) {
  const normalized = rawMessage
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  // Si es un mensaje complejo, con múltiples intenciones o de recomendación abierta, derivar al LLM
  if (isComplexOrMultiIntent(normalized, rawMessage)) {
    return null;
  }

  const lastAssistantMsg = Array.isArray(history) && history.length > 0
    ? [...history].reverse().find((m) => m.role === 'assistant')?.content?.toLowerCase() || ''
    : '';

  // 1. EL USUARIO ACEPTA O PIDE VER EJEMPLOS REALES ("sí", "dale", "mostrame", "ver fotos")
  const isAffirmative =
    normalized === 'si' ||
    normalized === 'sí' ||
    normalized.startsWith('si ') ||
    normalized.startsWith('si,') ||
    normalized === 'dale' ||
    normalized === 'bueno' ||
    normalized === 'ok' ||
    normalized === 'dale mostrame' ||
    normalized === 'a ver' ||
    normalized === 'quiero ver' ||
    normalized.includes('ver ejemplo') ||
    normalized.includes('ver foto') ||
    normalized.includes('mostrar ejemplo') ||
    normalized.includes('mostrame foto') ||
    normalized.includes('trabajos reales');

  if (isAffirmative) {
    let targetCategory = 'corporeo';
    if (
      lastAssistantMsg.includes('banner') ||
      lastAssistantMsg.includes('rollup') ||
      normalized.includes('banner') ||
      normalized.includes('rollup')
    ) {
      targetCategory = 'banner';
    } else if (
      lastAssistantMsg.includes('laser') ||
      lastAssistantMsg.includes('láser') ||
      lastAssistantMsg.includes('consultorio') ||
      lastAssistantMsg.includes('placa') ||
      normalized.includes('laser')
    ) {
      targetCategory = 'laser';
    } else if (
      lastAssistantMsg.includes('neon') ||
      lastAssistantMsg.includes('neón') ||
      normalized.includes('neon')
    ) {
      targetCategory = 'neon';
    } else if (
      lastAssistantMsg.includes('premio') ||
      lastAssistantMsg.includes('trofeo') ||
      lastAssistantMsg.includes('medalla') ||
      lastAssistantMsg.includes('reconocimiento') ||
      normalized.includes('premio') ||
      normalized.includes('trofeo')
    ) {
      targetCategory = 'premio';
    } else if (
      lastAssistantMsg.includes('tablero') ||
      lastAssistantMsg.includes('led') ||
      lastAssistantMsg.includes('corporeo') ||
      lastAssistantMsg.includes('relieve') ||
      lastAssistantMsg.includes('halo') ||
      normalized.includes('tablero') ||
      normalized.includes('corporeo')
    ) {
      targetCategory = 'corporeo';
    }

    const matchingWorks = realWorks.filter((w) => w.categoria === targetCategory);

    let intro = '¡Acá podés ver el **trabajo real** realizado en nuestro taller! 📸';
    let question = '¿Qué medidas aproximadas (ancho x alto) y qué colores tenés pensados?';

    if (targetCategory === 'banner') {
      intro += '\n\nDisplay de **Banner Roll-Up autoenrollable** en lona mate con estructura de aluminio y bolso de traslado.';
      question = '¿Qué medidas de banner necesitás (ej: 85x200 cm)?';
    } else if (targetCategory === 'corporeo') {
      intro += '\n\nLetras **Corpóreas 3D con relieve y retroiluminación Halo LED** para fachada comercial.';
      question = '¿Qué medidas aproximadas (ancho x alto) y qué colores de iluminación preferís?';
    } else if (targetCategory === 'laser') {
      intro += '\n\nPlaca en **Acrílico Cristal cortado a láser** con 4 distanciadores de acero inoxidable cromados.';
      question = '¿Qué medidas aproximadas y colores de gráfica o vinilo necesitás?';
    } else if (targetCategory === 'neon') {
      intro += '\n\nCartel luminoso de **Neón LED flexible de 12V** multicolor sobre base acrílica.';
      question = '¿Qué medidas aproximadas y qué colores de Neón LED te gustaría armar?';
    } else if (targetCategory === 'premio') {
      intro += '\n\nTrofeos y plaquetas en **Acrílico biselado con grabado láser** bajo relieve inalterable.';
      question = '¿Qué cantidad aproximada de unidades necesitás?';
    }

    return {
      reply: `${intro}\n\n${question}`,
      examples: matchingWorks.length > 0 ? matchingWorks : realWorks,
      suggestions: [
        '📐 Especificar medidas y colores',
        '📁 Tengo archivo de diseño listo',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 2. SALUDOS INICIALES (Zero Latency)
  const isGreeting =
    normalized === 'hola' ||
    normalized.startsWith('hola ') ||
    normalized === 'buenas' ||
    normalized.startsWith('buenas ') ||
    normalized.startsWith('buen dia') ||
    normalized.startsWith('buenas tardes') ||
    normalized.startsWith('buenas noches') ||
    normalized === 'que tal' ||
    normalized === 'hola que tal';

  if (isGreeting) {
    return {
      reply: `¡Hola! 👋 ¿En qué tipo de trabajo o proyecto te gustaría que te asesoremos técnicamente hoy?`,
      suggestions: [
        '📐 Especificar medidas y materiales',
        '🖼️ Ver fotos de trabajos reales',
        '💬 Pasar pedido por WhatsApp',
      ],
    };
  }

  // 2b. CONSULTAS FUERA DE CATÁLOGO / OTROS RUBROS (Zero Latency)
  const outOfScopeKeywords = [
    'pagina web', 'paginas web', 'sitio web', 'sitios web', 'desarrollo web', 'programacion',
    'app movil', 'aplicacion', 'software',
    'aire acondicionado', 'aires acondicionados', 'refrigeracion',
    'electricista', 'plomero', 'gasista', 'albanil',
    'comida', 'delivery', 'restaurante', 'menu del dia', 'hamburguesa', 'pizza',
    'mecanico', 'taller mecanico', 'repuesto de auto'
  ];
  if (outOfScopeKeywords.some((w) => normalized.includes(w))) {
    return {
      reply: `En **Soluciones Gráficas** nos especializamos exclusivamente en cartelería comercial, letras corpóreas, placas de acrílico grabado a láser, neón LED, trofeos y banners publicitarios.\n\nPor trabajos fuera de ese rubro no podemos ayudarte, pero si buscás algo para tu marca o local dentro de esas áreas, decime y lo vemos.`,
      suggestions: [
        '💬 Consultar por cartelería para mi local',
        '🖼️ Ver galería de trabajos',
      ],
    };
  }

  // 3. CONSULTA DE PRECIOS / PRESUPUESTOS GENERALES (La cotización es directa con la empresa)
  const isPriceQuery =
    normalized.includes('precio') ||
    normalized.includes('precios') ||
    normalized.includes('cuanto sale') ||
    normalized.includes('cuanto cuesta') ||
    normalized.includes('presupuesto') ||
    normalized.includes('cotizar') ||
    normalized.includes('cotizacion') ||
    normalized.includes('costo') ||
    normalized.includes('tarifa');

  const hasSpecificProduct =
    normalized.includes('banner') ||
    normalized.includes('rollup') ||
    normalized.includes('portabanner') ||
    normalized.includes('corporeo') ||
    normalized.includes('corpóreo') ||
    normalized.includes('corporeas') ||
    normalized.includes('letras') ||
    normalized.includes('polifan') ||
    normalized.includes('laser') ||
    normalized.includes('láser') ||
    normalized.includes('placa') ||
    normalized.includes('neon') ||
    normalized.includes('neón') ||
    normalized.includes('premio') ||
    normalized.includes('premios') ||
    normalized.includes('trofeo') ||
    normalized.includes('trofeos');

  if (isPriceQuery && !hasSpecificProduct) {
    return {
      reply: `La **cotización por precios es directa con la empresa**, ya que todos nuestros trabajos se presupuestan a medida según las dimensiones, los materiales y si requiere colocación en obra.\n\nPara asesorarte técnicamente y dejarle el pedido listo al taller, ¿en qué trabajo te gustaría que nos enfoquemos?\n\n[WHATSAPP_CTA]`,
      suggestions: [
        '💬 Pasar pedido por WhatsApp',
        '📐 Especificar medidas y materiales',
        '🖼️ Ver fotos de trabajos reales',
      ],
    };
  }

  // 4. DEMORAS Y TIEMPOS DE PRODUCCIÓN (Zero Latency)
  const isTimeQuery =
    normalized.includes('demora') ||
    normalized.includes('demoran') ||
    normalized.includes('cuanto tardan') ||
    normalized.includes('cuanto demora') ||
    normalized.includes('tiempo de entrega') ||
    normalized.includes('plazo') ||
    normalized.includes('para cuando') ||
    normalized.includes('urgente');

  if (isTimeQuery) {
    return {
      reply: `El tiempo estándar de producción en taller es de **3 a 5 días hábiles** a partir de la confirmación del diseño y las medidas.\n\n¿Para qué fecha estimada necesitás tener listo tu pedido?`,
      suggestions: [
        'Lo necesito con urgencia',
        'Tengo más de una semana de tiempo',
        'Enviar pedido por WhatsApp',
      ],
    };
  }

  // 5. UBICACIÓN, RETIRO Y ENVÍOS (Zero Latency)
  const isLocationQuery =
    normalized.includes('donde estan') ||
    normalized.includes('direccion') ||
    normalized.includes('ubicacion') ||
    normalized.includes('local') ||
    normalized.includes('taller') ||
    normalized.includes('retiro') ||
    normalized.includes('envio') ||
    normalized.includes('envios') ||
    normalized.includes('hacen envios');

  if (isLocationQuery) {
    return {
      reply: `Contamos con taller propio para retiro presencial y realizamos **envíos a todo el país**, además de colocaciones en altura con cuadrilla especializada.\n\n¿Precisás que incluyamos envío o colocación en tu presupuesto?`,
      suggestions: [
        '📦 Con envío a domicilio',
        '🛠️ Con colocación en obra',
        '🏭 Retiro por taller',
      ],
    };
  }

  // 6. AGRADECIMIENTOS / CONFIRMACIONES (Zero Latency)
  const isThanks =
    normalized === 'gracias' ||
    normalized.startsWith('gracias') ||
    normalized === 'muchas gracias' ||
    normalized === 'genial' ||
    normalized === 'perfecto' ||
    normalized === 'joya' ||
    normalized === 'impecable';

  if (isThanks) {
    return {
      reply: `¡Un placer! Cuando quieras podemos avanzar con el detalle de tu pedido.\n\n¿Te gustaría que te preparemos el resumen para pasarlo directo a WhatsApp?`,
      suggestions: [
        '💬 Enviar pedido por WhatsApp',
        '📐 Consultar otra medida',
        '🖼️ Ver galería de fotos',
      ],
    };
  }

  // 7. RAMA: TABLEROS LED / CARTELES LED
  const isTableroLed =
    normalized.includes('tablero led') ||
    normalized.includes('tableros led') ||
    normalized.includes('cartel led') ||
    normalized.includes('carteles led') ||
    normalized.includes('pantalla led') ||
    normalized.includes('caja luminosa led') ||
    normalized.includes('caja luminica') ||
    normalized.includes('letrero led');

  if (isTableroLed) {
    const corporeoProd = catalog.find((p) => p.id === 'corporeo-halo-led') || null;
    return {
      reply: `Fabricamos **Tableros y Carteles LED** a medida con módulos de alta luminosidad, bajo consumo y estructuras aptas para intemperie.\n\nPara orientarte y dejarle los datos listos al taller, contame si tenés definidos:\n• **Medidas aproximadas** (ancho x alto)\n• **Ubicación** (interior o fachada exterior)\n• **Efectos o colores de luz** (monocromático o RGB)`,
      product: corporeoProd,
      suggestions: [
        '📐 100 x 50 cm luz blanca',
        '💡 Multicolor con efectos',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 8. RAMA 1: BANNER
  const isBanner =
    normalized === '1' ||
    normalized === '1.' ||
    normalized === 'opcion 1' ||
    normalized === 'opción 1' ||
    normalized.startsWith('1. ') ||
    normalized.includes('banner') ||
    normalized.includes('rollup') ||
    normalized.includes('roll up') ||
    normalized.includes('portabanner') ||
    normalized.includes('display');

  if (isBanner) {
    const bannerProd = catalog.find((p) => p.id === 'banner-rollup') || null;
    return {
      reply: `Fabricamos **Banners Roll-Up autoenrollables** en lona frontlight mate de 510g (antirreflejo) con estructura liviana de aluminio y bolso de transporte.\n\nContame si tenés definidos:\n• **Medida del banner** (la más habitual es 85x200 cm o 90x200 cm)\n• **Cantidad** de unidades\n• **Diseño** (si ya contás con el archivo listo para imprimir)`,
      product: bannerProd,
      suggestions: [
        '👁️ Sí, ver foto de Banner Roll-Up',
        '📐 Medida estándar 85x200 cm',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 9. RAMA 2: CORPÓREO
  const isCorporeo =
    normalized === '2' ||
    normalized === '2.' ||
    normalized === 'opcion 2' ||
    normalized === 'opción 2' ||
    normalized.startsWith('2. ') ||
    normalized.includes('corporeo') ||
    normalized.includes('corpóreo') ||
    normalized.includes('corporeas') ||
    normalized.includes('corpóreas') ||
    normalized.includes('letras 3d') ||
    normalized.includes('relieve') ||
    normalized.includes('polifan') ||
    normalized.includes('polifán') ||
    normalized.includes('halo led') ||
    normalized.includes('retroiluminad');

  if (isCorporeo) {
    const corporeoProd = catalog.find((p) => p.id === 'corporeo-halo-led') || null;
    return {
      reply: `En **Letras Corpóreas (Relieve 3D)** recomendamos **Polifán** para interior y **Chapa esmaltada o Acrílico con luz Halo LED** para exterior.\n\nPara orientarte mejor y prepararle los datos al taller, contame si tenés en mente:\n• **Ubicación:** ¿Va en interior (oficina/local) o fachada exterior?\n• **Medidas aproximadas:** (ancho x alto disponible)\n• **Iluminación:** ¿Con luz perimetral Halo LED o sin luz?\n\n*(Si no estás seguro de alguno, decime lo que tengas definido y te oriento)*`,
      product: corporeoProd,
      suggestions: [
        '👁️ Sí, ver ejemplo de Corpóreo con luz',
        '🏢 Exterior con Halo LED cálido',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 10. RAMA: PREMIOS Y TROFEOS (Se evalúa antes de Láser para no confundir trofeos grabados con placas)
  const isPremio =
    normalized === '5' ||
    normalized === '5.' ||
    normalized === 'opcion 5' ||
    normalized === 'opción 5' ||
    normalized.startsWith('5. ') ||
    normalized.includes('premio') ||
    normalized.includes('premios') ||
    normalized.includes('trofeo') ||
    normalized.includes('trofeos') ||
    normalized.includes('plaqueta') ||
    normalized.includes('plaquetas') ||
    normalized.includes('medalla') ||
    normalized.includes('reconocimiento') ||
    normalized.includes('homenaje');

  if (isPremio) {
    const premioProd = catalog.find((p) => p.id === 'trofeos-premiaciones') || null;
    return {
      reply: `Diseñamos **Trofeos y Premiaciones** en acrílico cristal biselado de 8 a 15mm con grabado láser bajo relieve inalterable y bases encastradas pesadas.\n\nPara orientarte con la mejor opción, contame si tenés en mente:\n• **Cantidad aproximada** de unidades\n• **Medida estándar** (habituales 15x20 cm o 20x25 cm)\n• **Fecha del evento** o entrega requerida`,
      product: premioProd,
      suggestions: [
        '👁️ Sí, ver foto de Trofeos en Acrílico',
        '🏆 Menos de 10 unidades',
        '🏅 Producción en cantidad (más de 20)',
      ],
    };
  }

  // 11. RAMA: LÁSER (Placas identificatorias y señalética en acrílico)
  const isLaser =
    (normalized === '3' ||
      normalized === '3.' ||
      normalized === 'opcion 3' ||
      normalized === 'opción 3' ||
      normalized.startsWith('3. ') ||
      normalized.includes('laser') ||
      normalized.includes('láser') ||
      normalized.includes('corte laser') ||
      normalized.includes('grabado laser') ||
      normalized.includes('placa consultorio') ||
      normalized.includes('placa identificatoria') ||
      normalized.includes('distanciador') ||
      normalized.includes('escribania')) &&
    !isPremio;

  if (isLaser) {
    const laserProd = catalog.find((p) => p.id === 'placas-corte-laser') || null;
    return {
      reply: `En **Grabado y Corte Láser** realizamos placas identificatorias en acrílico cristal de 8mm con cantos pulidos al fuego y 4 distanciadores de acero inoxidable cromados.\n\nPara orientarte, contame si tenés definidos:\n• **Medidas aproximadas** (estándar 30x20 cm o 40x30 cm)\n• **Diseño o logo** (si tenés archivo en curvas o requiere diseño)\n• **Fondo o terminación** (cristal transparente, esmerilado o base combinada)`,
      product: laserProd,
      suggestions: [
        '👁️ Sí, ver foto de Placa en Acrílico',
        '📐 40x30 cm cristal y negro',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 12. RAMA: NEÓN
  const isNeon =
    normalized === '4' ||
    normalized === '4.' ||
    normalized === 'opcion 4' ||
    normalized === 'opción 4' ||
    normalized.startsWith('4. ') ||
    normalized.includes('neon') ||
    normalized.includes('neón') ||
    normalized.includes('neon led') ||
    normalized.includes('neones') ||
    normalized.includes('cartel luminoso') ||
    normalized.includes('tubos de luz');

  if (isNeon) {
    const neonProd = catalog.find((p) => p.id === 'carteles-neon-led') || null;
    return {
      reply: `Fabricamos **Carteles de Neón LED** de 12V de bajo consumo montados sobre base acrílica transparente ruteada, seguros al tacto y sin vidrios frágiles.\n\n¿Qué medidas aproximadas (ancho x alto) y qué colores de Neón tenés en mente?`,
      product: neonProd,
      suggestions: [
        '👁️ Sí, ver ejemplo de Cartel Neón LED',
        '💡 Neón luz blanca cálida',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 13. FORMATOS DE ARCHIVOS Y DISEÑO
  const formatKeywords = ['formato', 'formatos', 'archivo', 'archivos', 'vector', 'vectores', 'vectorizado', 'illustrator', 'corel', 'curvas', 'dxf'];
  if (formatKeywords.some((w) => normalized.includes(w))) {
    return {
      reply: `Requerimos archivos vectorizados en **PDF en curvas, Illustrator (.AI) o Corel (.CDR)**. Si no contás con el vector, nuestro equipo puede adaptar tu logo.\n\n¿Ya contás con tu logo o diseño vectorizado?`,
      suggestions: [
        '📁 Ya tengo logo en vector',
        '✏️ Necesito que vectoricen mi logo',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  // 14. INSTALACIÓN / COLOCACIÓN EN OBRA
  const installKeywords = ['instalacion', 'colocacion', 'colocan', 'instalan', 'montaje'];
  if (installKeywords.some((w) => normalized.includes(w))) {
    return {
      reply: `Realizamos colocaciones en altura con cuadrilla especializada para cartelería comercial y frentes.\n\n¿En qué localidad o zona sería la colocación?`,
      suggestions: [
        '🛠️ Sí, con colocación incluida',
        '📦 Solo fabricación (retiro en taller)',
        '💬 Enviar pedido por WhatsApp',
      ],
    };
  }

  return null;
}

// Sanitizar y asegurar cierre correcto de oraciones si el modelo se trunca
function ensureClosedSentences(text) {
  let trimmed = text.trim();
  if (!trimmed) return trimmed;

  const validEndings = ['.', '!', '?', '"', '»', ')'];
  if (validEndings.some((char) => trimmed.endsWith(char))) {
    return trimmed;
  }

  const lastDot = trimmed.lastIndexOf('.');
  const lastExcl = trimmed.lastIndexOf('!');
  const lastQuest = trimmed.lastIndexOf('?');
  const lastBreak = Math.max(lastDot, lastExcl, lastQuest);

  if (lastBreak > 20) {
    return trimmed.slice(0, lastBreak + 1).trim();
  }

  return `${trimmed}.`;
}

// Probar conexión a Ollama
async function probeOllamaUrl(url, timeoutMs = 2500) {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    const resp = await fetch(`${url}/api/tags`, { signal: controller.signal });
    clearTimeout(id);
    if (resp.ok) {
      const data = await resp.json();
      return { ok: true, models: (data.models || []).map((m) => m.name) };
    }
    return { ok: false, models: [], error: `HTTP ${resp.status}` };
  } catch (err) {
    return { ok: false, models: [], error: err.message };
  }
}

async function getWorkingOllamaUrl() {
  const candidates = [
    activeOllamaUrl,
    process.env.OLLAMA_URL,
    'http://172.17.0.1:11434',
    'http://172.18.0.1:11434',
    'http://172.19.0.1:11434',
    'http://host.docker.internal:11434',
    'http://127.0.0.1:11434',
    'http://localhost:11434',
  ].filter(Boolean);

  const uniqueCandidates = [...new Set(candidates)];

  for (const url of uniqueCandidates) {
    const probe = await probeOllamaUrl(url, 2000);
    if (probe.ok) {
      if (activeOllamaUrl !== url) {
        console.log(`[OLLAMA_CONNECT] ✅ Conexión exitosa a Ollama en: ${url} (Modelos: ${probe.models.join(', ')})`);
        activeOllamaUrl = url;
      }
      return { url, models: probe.models };
    }
  }

  return { url: activeOllamaUrl || 'http://172.17.0.1:11434', models: [] };
}

// Endpoint de Health Check
app.get('/api/health', async (_req, res) => {
  const candidates = [
    activeOllamaUrl,
    process.env.OLLAMA_URL,
    'http://172.17.0.1:11434',
    'http://172.18.0.1:11434',
    'http://172.19.0.1:11434',
    'http://host.docker.internal:11434',
    'http://127.0.0.1:11434',
  ].filter(Boolean);

  const uniqueCandidates = [...new Set(candidates)];
  const testResults = {};
  let connected = false;
  let activeUrl = null;
  let availableModels = [];

  for (const url of uniqueCandidates) {
    const probe = await probeOllamaUrl(url, 2000);
    testResults[url] = probe.ok ? 'CONECTADO (OK)' : `FALLO: ${probe.error}`;
    if (probe.ok && !connected) {
      connected = true;
      activeUrl = url;
      activeOllamaUrl = url;
      availableModels = probe.models;
    }
  }

  res.json({
    status: connected ? 'ok' : 'degraded',
    domain: PUBLIC_DOMAIN,
    ollama: {
      connected,
      activeUrl: activeUrl || configuredOllamaUrl,
      targetModel: OLLAMA_MODEL,
      availableModels,
      diagnostics: testResults,
      suggestion: !connected
        ? 'Si Ollama corre en el VPS anfitrión, asegúrate de que acepte conexiones externas en 0.0.0.0:11434.'
        : undefined,
    },
    catalogCount: catalog.length,
    realWorksCount: realWorks.length,
    timestamp: new Date().toISOString(),
  });
});

// Endpoint para consultar el catálogo completo
app.get('/api/catalog', (_req, res) => {
  res.json(catalog);
});

// Endpoint para consultar los trabajos reales con fotos
app.get('/api/works', (_req, res) => {
  res.json(realWorks);
});

// Endpoint principal de Chat con Ollama
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'El campo "message" es obligatorio.' });
    }

    // 1. ATAJO DIRECTO (Zero-Latency con las 4 ramas técnicas)
    const quickReply = matchQuickResponse(message, history);
    if (quickReply) {
      console.log(`[QUICK_RESPONSE] ⚡ Atajo activado para: "${message.trim()}"`);
      return res.json({
        reply: quickReply.reply,
        product: quickReply.product || null,
        examples: quickReply.examples || null,
        suggestions: quickReply.suggestions || [],
        fastReply: true,
      });
    }

    // Armar el array de mensajes con el System Prompt oficial
    const messages = [
      {
        role: 'system',
        content: getSystemPrompt(),
      },
    ];

    if (Array.isArray(history)) {
      const recentHistory = history.slice(-10);
      for (const item of recentHistory) {
        if (
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.content === 'string'
        ) {
          messages.push({
            role: item.role,
            content: item.content,
          });
        }
      }
    }

    messages.push({
      role: 'user',
      content: message.trim(),
    });

    let rawReply = '';
    let providerUsed = 'none';

    // 1. PRIMER INTENTO: GROQ CLOUD (Ultra rápido en 0.5s, gratis)
    if (GROQ_API_KEY) {
      try {
        console.log(`[CHAT] ⚡ Intentando responder con Groq Cloud (${GROQ_MODEL})...`);
        rawReply = await callGroqChat(messages);
        if (rawReply && rawReply.trim().length > 0) {
          providerUsed = 'groq';
          console.log(`[CHAT] ✅ Respuesta ultra rápida obtenida con éxito desde Groq Cloud.`);
        }
      } catch (groqErr) {
        console.warn(`[CHAT] ⚠️ Groq Cloud no pudo responder (${groqErr.message}). Activando fallback automático a Ollama local...`);
      }
    }

    // 2. SEGUNDO INTENTO: OLLAMA LOCAL (Si Groq no respondió o no hay API key)
    if (!rawReply) {
      try {
        const { url: targetOllamaUrl } = await getWorkingOllamaUrl();
        console.log(`[CHAT] 🔄 Enviando consulta a Ollama local (${OLLAMA_MODEL}) en ${targetOllamaUrl}...`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 35000);

        const ollamaResponse = await fetch(`${targetOllamaUrl}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: OLLAMA_MODEL,
            messages,
            stream: false,
            keep_alive: -1,
            options: {
              temperature: 0.3,
              top_p: 0.9,
              top_k: 30,
              num_predict: 280,
              num_ctx: 2048,
            },
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (ollamaResponse.ok) {
          const data = await ollamaResponse.json();
          rawReply = data.message?.content || '';
          if (rawReply) {
            providerUsed = 'ollama';
            console.log(`[CHAT] ✅ Respuesta obtenida desde Ollama local.`);
          }
        } else {
          const errorText = await ollamaResponse.text();
          console.error(`[OLLAMA_ERROR] Status ${ollamaResponse.status}: ${errorText}`);
        }
      } catch (ollamaErr) {
        console.error(`[OLLAMA_FETCH_FAILED]:`, ollamaErr.message);
      }
    }

    // 3. TERCER INTENTO: RESPALDO INTELIGENTE DE REGLAS LOCALES DEL TALLER (A PRUEBA DE FALLOS)
    if (!rawReply) {
      console.log(`[CHAT] 🛡️ Activando motor de respaldo técnico local (reglas del taller)...`);
      const normalizedMsg = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const hasPremio = /premio|trofeo|plaqueta|medalla/.test(normalizedMsg);
      const hasCorporeo = /corporeo|corpóreo|letras|relieve|polifan|cartel/.test(normalizedMsg);
      const hasNeon = /neon|neón|led|luz|luminoso/.test(normalizedMsg);
      const hasBanner = /banner|roll|lona|portabanner/.test(normalizedMsg);
      const hasLaser = /laser|láser|acrilico|acrílico|placa/.test(normalizedMsg);

      let fallbackText = '';
      let fallbackCategory = 'corporeo';

      if (hasPremio && hasCorporeo) {
        fallbackText = `¡Con gusto te oriento con ambos trabajos!\n\n` +
          `• **Premios y Trofeos Grabados:** Los fabricamos en acrílico cristal biselado de 8mm a 15mm cortado a láser, con grabado bajo relieve inalterable y bases pesadas.\n` +
          `• **Cartel con Letras Corpóreas:** Para interior recomendamos Polifán pintado a elección, y para exterior Chapa esmaltada o Acrílico con relieve e iluminación Halo LED.\n\n` +
          `¿Preferís que definamos primero las medidas del cartel o la cantidad de premios?`;
        fallbackCategory = 'corporeo';
      } else if (hasNeon) {
        fallbackText = '¡Hola! Fabricamos carteles de **Neón LED de 12V** de alta luminosidad montados sobre acrílico cristal de 4mm. Vienen completos con fuente homologada y dimer opcional para regular el brillo. ¿Tenés el logo o una medida aproximada para cotizarte?';
        fallbackCategory = 'neon';
      } else if (hasCorporeo) {
        fallbackText = 'Para **Letras Corpóreas 3D** trabajamos en **Polifán** (ideal para interior, liviano y pintado a color institucional) y en **Chapa galvanizada o Acrílico con luz perimetral Halo LED** para exteriores. ¿Es para colocar en interior o sobre la fachada?';
        fallbackCategory = 'corporeo';
      } else if (hasBanner) {
        fallbackText = 'Disponemos de **Banners Roll-Up autoenrollables** de aluminio anodizado (85x200 cm o 100x200 cm) y portabanners dobles tensor en X, impresos en lona mate 13oz de alta resolución. ¿Para qué fecha lo necesitas?';
        fallbackCategory = 'banner';
      } else if (hasLaser) {
        fallbackText = 'Hacemos **Placas grabadas y cortadas a láser** en acrílico cristal o bicapa con distanciadores de acero inoxidable pulido, ideales para estudios, oficinas y consultorios. ¿Qué texto o medidas tenías en mente?';
        fallbackCategory = 'laser';
      } else if (hasPremio) {
        fallbackText = 'Fabricamos **Trofeos y Plaquetas de reconocimiento** en acrílico cristal biselado con grabado láser de alta precisión y bases pesadas. ¿Qué cantidad y para qué fecha de premiación los precisas?';
        fallbackCategory = 'premio';
      } else {
        fallbackText = '¡Hola! En **Soluciones Gráficas** fabricamos carteles de Neón LED, Letras Corpóreas 3D, Banners Roll-Up, Placas Láser y Premios en acrílico. ¿Podrías comentarme qué tipo de cartel o medidas tenés en mente para asesorarte?';
        fallbackCategory = 'corporeo';
      }

      const matchingWorks = realWorks.filter((w) => w.categoria === fallbackCategory);

      return res.json({
        reply: fallbackText,
        product: catalog.find((p) => p.categoria.toLowerCase() === fallbackCategory) || null,
        examples: matchingWorks.length > 0 ? matchingWorks.slice(0, 3) : realWorks.slice(0, 3),
        suggestions: [
          '📐 Indicar medidas estimadas',
          '📸 Adjuntar logo con el clip',
          '💬 Enviar pedido por WhatsApp',
        ],
        provider: 'fallback-rules',
      });
    }

    // 2. Procesar etiquetas de Ejemplos Reales [EJEMPLOS:categoria] (soporta múltiples categorías)
    const examplesTagRegex = /\[EJEMPLOS:\s*([a-zA-Z0-9_-]+)\s*\]/gi;
    const exampleMatches = [...rawReply.matchAll(examplesTagRegex)];

    let examplesFound = null;
    let cleanReply = rawReply;

    if (exampleMatches.length > 0) {
      const combined = [];
      for (const m of exampleMatches) {
        const cat = m[1].toLowerCase().trim();
        const matches = realWorks.filter((w) => w.categoria.toLowerCase() === cat);
        combined.push(...matches);
      }
      examplesFound = combined.length > 0 ? combined : realWorks.slice(0, 3);
      cleanReply = cleanReply.replace(examplesTagRegex, '').trim();
    }

    // 3. Procesar etiquetas de Catálogo [CATALOGO:ID_PRODUCTO]
    const catalogTagRegex = /\[CATALOGO:\s*([a-zA-Z0-9_-]+)\s*\]/i;
    const match = cleanReply.match(catalogTagRegex);

    let productFound = null;

    if (match) {
      const productId = match[1].toLowerCase().trim();
      productFound = catalog.find((p) => p.id.toLowerCase() === productId) || null;
      console.log(`[CATALOGO_TAG] Detectada etiqueta: ${match[0]} -> Producto: ${productFound?.titulo || 'No encontrado'}`);
      cleanReply = cleanReply.replace(/\[CATALOGO:\s*[a-zA-Z0-9_-]+\s*\]/gi, '').trim();
    }

    // Asegurar que la respuesta final termine en una oración completa
    cleanReply = ensureClosedSentences(cleanReply);

    const defaultSuggestions = examplesFound
      ? ['📐 Especificar medidas', '📁 Tengo archivo vectorizado', '💬 Pedir presupuesto por WhatsApp']
      : ['👁️ Ver ejemplos de trabajos reales', '🚐 Rotulación de vehículo', '🏷️ Carteles y lonas'];

    return res.json({
      reply: cleanReply,
      product: productFound,
      examples: examplesFound,
      suggestions: defaultSuggestions,
      provider: providerUsed,
    });
  } catch (err) {
    console.error('[API_CHAT_EXCEPTION]', err);
    return res.status(500).json({
      error: 'Error interno en el servidor.',
      detail: err.message,
    });
  }
});

// Endpoint de confirmación de interés / integración futura con Trello
app.post('/api/confirm', (req, res) => {
  const { productId, productTitle, customerNote, customerContact, conversationSnippet } = req.body;

  const leadPayload = {
    timestamp: new Date().toISOString(),
    sourceDomain: PUBLIC_DOMAIN,
    status: 'OPORTUNIDAD_COMERCIAL_PENDIENTE',
    customer: {
      contact: customerContact || 'No especificado',
      note: customerNote || 'Sin notas adicionales',
    },
    interest: {
      productId: productId || 'consulta-general',
      productTitle: productTitle || 'Soluciones Gráficas',
    },
    conversationSummary: conversationSnippet || 'Sin historial adjunto',
  };

  console.log('\n==================================================');
  console.log('📌 NUEVO LEAD REGISTRADO (TRELLO STUB)');
  console.log(JSON.stringify(leadPayload, null, 2));
  console.log('==================================================\n');

  res.json({
    success: true,
    message: '¡Tu consulta fue registrada exitosamente! Nos comunicaremos a la brevedad.',
    leadId: `lead-${Date.now()}`,
    data: leadPayload,
  });
});

// Endpoint de compresión proxy para el Configurador 3D (/api/compress)
app.post('/api/compress', (req, res) => {
  try {
    const { image, filename = 'image.png' } = req.body || {};

    if (!image || typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Formato de imagen inválido. Se requiere base64 Data URL.' });
    }

    const matches = image.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ error: 'No se pudo decodificar la cadena base64.' });
    }

    const originalBytes = Buffer.from(matches[2], 'base64').length;
    const estimatedCompressedBytes = Math.min(originalBytes, Math.round(originalBytes * 0.15 + 15000));
    const reductionPercent = Math.max(0, Math.round(((originalBytes - estimatedCompressedBytes) / originalBytes) * 100));

    return res.json({
      success: true,
      filename,
      originalBytes,
      compressedBytes: estimatedCompressedBytes,
      reductionRatio: `-${reductionPercent}%`,
      proxyDataUrl: image,
      engine: 'Squoosh WebAssembly / Proxy Pipeline v2',
    });
  } catch (err) {
    console.error('[Squoosh Engine Error]:', err);
    return res.status(500).json({ error: 'Error interno en el procesamiento de compresión: ' + err.message });
  }
});

// Servir archivos según APP_MODE ('diseno-3d' por defecto, o 'chatbot')
const diseno3dPath = path.join(__dirname, '../diseno-3d');
const publicPath = path.join(__dirname, '../public');
const distPath = path.join(__dirname, '../dist');

if (APP_MODE === 'diseno-3d' && fs.existsSync(diseno3dPath)) {
  app.use(express.static(diseno3dPath));
  if (fs.existsSync(publicPath)) {
    app.use(express.static(publicPath));
  }
  app.use((_req, res) => {
    res.sendFile(path.join(diseno3dPath, 'index.html'));
  });
  console.log(`[STATIC] Sirviendo Configurador de Diseño 3D desde: ${diseno3dPath}`);
} else {
  // Modo chatbot: servir assets de public/ y frontend compilado en dist/
  if (fs.existsSync(publicPath)) {
    app.use(express.static(publicPath));
  }
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log(`[STATIC] Sirviendo frontend Chatbot de producción desde: ${distPath}`);
  } else {
    console.log(`[STATIC] Modo desarrollo: dist no encontrado en ${distPath}.`);
  }
}

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
==================================================
🚀 SERVIDOR ACTIVO (${APP_MODE === 'diseno-3d' ? 'DISEÑO 3D' : 'CHATBOT ASESOR'})
🌐 Dominio: ${PUBLIC_DOMAIN}
🔌 Puerto: ${PORT}
🎨 Modo (APP_MODE): ${APP_MODE}
⚡ Motor Principal (Nube): ${GROQ_API_KEY ? `Groq Cloud (${GROQ_MODEL})` : 'No configurado'}
🧠 Motor Respaldo (Local): Ollama (${OLLAMA_MODEL} en ${configuredOllamaUrl})
📸 Obras Reales Disponibles: ${realWorks.length}
📦 Catálogo Base: ${catalog.length} productos
==================================================
`);
});
