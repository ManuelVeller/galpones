import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Send,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  X,
  User,
  Image as ImageIcon,
  MapPin,
  Layers,
  Paperclip,
  Plus,
  Trash2,
  MessageSquare,
  MessageCircle,
  Menu,
  Check,
} from 'lucide-react';
import { DEFAULT_WHATSAPP_PHONE } from '../../utils/whatsapp';

export interface Product {
  id: string;
  titulo: string;
  categoria: string;
  descripcion: string;
  imageUrl: string;
  badge?: string;
}

export interface RealWorkExample {
  id: string;
  categoria: string;
  subtipo: string;
  titulo: string;
  ubicacion: string;
  material: string;
  descripcion: string;
  imageUrl: string;
  badge?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachedImage?: string; // Data URL de imagen subida por el usuario
  product?: Product | null;
  examples?: RealWorkExample[] | null;
  suggestions?: string[];
  timestamp: string;
}

export interface ChatSession {
  id: string;
  title: string;
  date: string;
  messages: Message[];
  updatedAt: number;
}

export interface CartelOrderSummary {
  tipo: string;
  medidas: string;
  colores: string;
  ubicacion: string;
  material: string;
  iluminacion: string;
  tieneLogoFoto: boolean;
  notas: string;
}

interface ChatAdvisorViewProps {
  onBack?: () => void;
  onOpenDesigner?: (category: 'textil' | 'carteleria') => void;
}

const STORAGE_KEY = 'sg_carteleria_chat_sessions_v2';
const ACTIVE_SESSION_KEY = 'sg_carteleria_active_session_id';

const INITIAL_MESSAGE: Message = {
  id: 'welcome-msg',
  role: 'assistant',
  content:
    '¡Hola! Bienvenida/o a **Soluciones Gráficas**. Soy tu asesor técnico comercial especializado en:\n\n' +
    '• **1. Banner:** Displays roll-up autoenrollables y portabanners para eventos.\n' +
    '• **2. Corpóreo:** Letras con relieve 3D (Polifán para interior o Chapa con Halo LED para exterior).\n' +
    '• **3. Laser:** Placas de consultorio en acrílico cristal con distanciadores y señalética.\n' +
    '• **4. Neon:** Carteles luminosos de Neón LED multicolor de 12V para locales y vidrieras.\n' +
    '• **5. Premios:** Trofeos y plaquetas de reconocimiento en acrílico con grabado láser.\n\n' +
    'Podés explorar fotos de ejemplos reales en la galería del panel izquierdo o preguntarme directamente.\n' +
    '**El presupuesto no lo manejo yo**, pasa a una segunda instancia vía whatsapp con la empresa.\n' +
    '¿Qué trabajo tenés en mente?',
  suggestions: [
    '1. Banner',
    '2. Corpóreo',
    '3. Laser',
    '4. Neon',
    '5. Premios',
  ],
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

export const ChatAdvisorView: React.FC<ChatAdvisorViewProps> = ({
  onBack,
}) => {
  // 1. Estado de Sesiones (localStorage)
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);

  // 2. Estado de Chat & Mensajes
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedImageName, setAttachedImageName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingStatus, setThinkingStatus] = useState<string>('Consultando especificaciones técnicas del taller...');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 3. Modales & Drawers
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<string>('todos');
  const [allWorks, setAllWorks] = useState<RealWorkExample[]>([]);

  // 4. Modal de Resumen y WhatsApp Filter
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [orderSummary, setOrderSummary] = useState<CartelOrderSummary>({
    tipo: 'Cartel Comercial Personalizado',
    medidas: '',
    colores: '',
    ubicacion: 'Exterior (Fachada)',
    material: 'A coordinar',
    iluminacion: 'A coordinar',
    tieneLogoFoto: false,
    notas: '',
  });

  // Modal para confirmar interés (Trello stub)
  const [selectedProductForLead, setSelectedProductForLead] = useState<Product | null>(null);
  const [leadContact, setLeadContact] = useState('');
  const [leadNote, setLeadNote] = useState('');
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadSuccessMessage, setLeadSuccessMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cargar lista de trabajos reales desde el backend
  useEffect(() => {
    fetch('/api/works')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: RealWorkExample[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setAllWorks(data);
        }
      })
      .catch((err) => console.warn('No se pudo cargar /api/works:', err));
  }, []);

  // Cargar sesiones de chat desde localStorage al iniciar
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: ChatSession[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const updatedSessions = parsed.map((s) => ({
            ...s,
            messages: s.messages.map((m, idx) =>
              idx === 0 && m.id === 'welcome-msg' ? INITIAL_MESSAGE : m
            ),
          }));
          setSessions(updatedSessions);
          const lastActiveId = localStorage.getItem(ACTIVE_SESSION_KEY) || updatedSessions[0].id;
          const activeSession = updatedSessions.find((s) => s.id === lastActiveId) || updatedSessions[0];
          setCurrentSessionId(activeSession.id);
          setMessages(activeSession.messages.length > 0 ? activeSession.messages : [INITIAL_MESSAGE]);
          return;
        }
      }
    } catch (err) {
      console.warn('Error al leer historial de localStorage:', err);
    }

    // Si no hay sesiones previas, crear una sesión inicial
    const initialSession: ChatSession = {
      id: `chat-${Date.now()}`,
      title: 'Nueva Consulta de Cartelería',
      date: new Date().toLocaleDateString([], { day: '2-digit', month: 'short' }),
      messages: [INITIAL_MESSAGE],
      updatedAt: Date.now(),
    };
    setSessions([initialSession]);
    setCurrentSessionId(initialSession.id);
    setMessages([INITIAL_MESSAGE]);
  }, []);

  // Guardar sesión activa en localStorage cada vez que cambien los mensajes
  useEffect(() => {
    if (!currentSessionId || messages.length === 0) return;

    setSessions((prevSessions) => {
      const updated = prevSessions.map((session) => {
        if (session.id === currentSessionId) {
          // Generar título automático inteligente a partir del primer mensaje del usuario
          let autoTitle = session.title;
          const firstUserMsg = messages.find((m) => m.role === 'user');
          if (firstUserMsg && session.title === 'Nueva Consulta de Cartelería') {
            autoTitle = firstUserMsg.content.slice(0, 32) + (firstUserMsg.content.length > 32 ? '...' : '');
          }

          return {
            ...session,
            title: autoTitle,
            messages,
            updatedAt: Date.now(),
          };
        }
        return session;
      });

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        localStorage.setItem(ACTIVE_SESSION_KEY, currentSessionId);
      } catch (err) {
        console.warn('Error al guardar en localStorage:', err);
      }

      return updated;
    });
  }, [messages, currentSessionId]);

  // Detector de variables dinámico en el chat para el resumen del pedido
  useEffect(() => {
    const userMsgs = messages.filter((m) => m.role === 'user');
    if (userMsgs.length === 0) return;

    const userTextAll = userMsgs.map((m) => m.content).join(' ').toLowerCase();

    // 1. TIPO DE PRODUCTO: Detectar exactamente lo que la persona pidió (ej. tableros led, neon, etc.)
    let tipo = orderSummary.tipo || 'Cartel Comercial Personalizado';
    if (userTextAll.includes('tablero') && userTextAll.includes('led')) {
      tipo = 'Tableros LED';
    } else if (userTextAll.includes('tableros led') || userTextAll.includes('tablero led')) {
      tipo = 'Tableros LED';
    } else if (userTextAll.includes('pantalla led') || userTextAll.includes('cartel led')) {
      tipo = 'Cartel / Pantalla LED';
    } else if (userTextAll.includes('neon') || userTextAll.includes('neón')) {
      tipo = 'Cartel de Neón LED';
    } else if (
      userTextAll.includes('corporeo') ||
      userTextAll.includes('corpóreo') ||
      userTextAll.includes('letras 3d') ||
      userTextAll.includes('relieve') ||
      userTextAll.includes('letras corporeas')
    ) {
      tipo = 'Letras Corpóreas (Relieve 3D)';
    } else if (
      userTextAll.includes('banner') ||
      userTextAll.includes('rollup') ||
      userTextAll.includes('roll up') ||
      userTextAll.includes('portabanner')
    ) {
      tipo = 'Banner Roll-Up Comercial';
    } else if (
      userTextAll.includes('placa') ||
      userTextAll.includes('consultorio') ||
      userTextAll.includes('distanciador')
    ) {
      tipo = 'Placa en Acrílico Cristal Láser';
    } else if (
      userTextAll.includes('trofeo') ||
      userTextAll.includes('premio') ||
      userTextAll.includes('medalla') ||
      userTextAll.includes('plaqueta')
    ) {
      tipo = 'Trofeos y Premiaciones en Acrílico';
    } else if (
      userTextAll.includes('backlight') ||
      userTextAll.includes('caja de luz') ||
      userTextAll.includes('marquesina')
    ) {
      tipo = 'Caja Lumínica Marquesina Backlight';
    } else if (userTextAll.includes('lona') || userTextAll.includes('frontlight')) {
      tipo = 'Lona Frontlight con Bastidor';
    } else if (
      userTextAll.includes('vehicul') ||
      userTextAll.includes('plotter') ||
      userTextAll.includes('camioneta')
    ) {
      tipo = 'Rotulación Vehicular Comercial';
    } else {
      // Si el usuario especificó una frase personalizada ("quiero X", "busco X", "cotizar X")
      const customMatch = userTextAll.match(
        /(?:quiero|busco|cotizar|presupuesto para|hacen|precio de)\s+(?:un|una|el|la|los|las)?\s*([a-záéíóúñ0-9\s]{3,35})/i
      );
      if (customMatch && customMatch[1]) {
        const raw = customMatch[1].trim();
        tipo = raw.charAt(0).toUpperCase() + raw.slice(1);
      }
    }

    // 2. MEDIDAS: Detectar medidas numéricas (ej: 20x20, 20 x 20 cm, 2x1 m, 85x200, etc.)
    let medidas = orderSummary.medidas || '';
    const dimMatch = userTextAll.match(
      /\b(\d+(?:[.,]\d+)?)\s*(?:x|por|×)\s*(\d+(?:[.,]\d+)?)\s*(cm|m|mts|metros|mm)?\b/i
    );
    if (dimMatch) {
      const val1 = Number(dimMatch[1].replace(',', '.'));
      const val2 = Number(dimMatch[2].replace(',', '.'));
      const defaultUnit = val1 <= 5 && val2 <= 5 ? 'm' : 'cm';
      const unit = dimMatch[3] || defaultUnit;
      medidas = `${dimMatch[1]} × ${dimMatch[2]} ${unit}`;
    }

    // 3. COLORES: Detectar colores mencionados por el cliente
    let colores = orderSummary.colores || '';
    const foundColors: string[] = [];
    const colorMap: { [k: string]: string } = {
      'calido': 'Luz cálida',
      'cálido': 'Luz cálida',
      'frio': 'Luz blanca fría',
      'frío': 'Luz blanca fría',
      'blanco': 'Blanco',
      'negro': 'Negro',
      'rojo': 'Rojo',
      'azul': 'Azul',
      'verde': 'Verde',
      'amarillo': 'Amarillo',
      'rosa': 'Rosa',
      'fucsia': 'Fucsia',
      'dorado': 'Dorado',
      'plateado': 'Plateado',
      'naranja': 'Naranja',
      'multicolor': 'Multicolor',
      'rgb': 'RGB Multicolor',
    };
    for (const [key, label] of Object.entries(colorMap)) {
      if (userTextAll.includes(key) && !foundColors.includes(label)) {
        foundColors.push(label);
      }
    }
    if (foundColors.length > 0) {
      colores = foundColors.join(', ');
    }

    // 4. UBICACIÓN
    let ubicacion = orderSummary.ubicacion || 'Exterior (Fachada)';
    if (
      userTextAll.includes('interior') ||
      userTextAll.includes('oficina') ||
      userTextAll.includes('recepcion') ||
      userTextAll.includes('local') ||
      userTextAll.includes('adentro')
    ) {
      ubicacion = 'Interior (Local/Oficina)';
    } else if (userTextAll.includes('vidriera')) {
      ubicacion = 'Vidriera Comercial';
    } else if (
      userTextAll.includes('exterior') ||
      userTextAll.includes('fachada') ||
      userTextAll.includes('calle') ||
      userTextAll.includes('frente')
    ) {
      ubicacion = 'Exterior (Fachada)';
    }

    // 5. MATERIAL
    let material = orderSummary.material || 'A definir según uso';
    if (userTextAll.includes('polifan') || userTextAll.includes('polifán')) {
      material = 'Polifán de alta densidad';
    } else if (userTextAll.includes('chapa') || userTextAll.includes('galvanizad')) {
      material = 'Chapa galvanizada esmaltada';
    } else if (userTextAll.includes('acrilico') || userTextAll.includes('acrílico')) {
      material = 'Acrílico cristal de alto impacto';
    } else if (userTextAll.includes('mdf') || userTextAll.includes('madera')) {
      material = 'Madera MDF ruteada';
    } else if (userTextAll.includes('neon') || userTextAll.includes('neón')) {
      material = 'Manguera flexible Neón LED 12V';
    } else if (userTextAll.includes('tablero') && userTextAll.includes('led')) {
      material = 'Gabinete metálico con módulos LED';
    } else if (userTextAll.includes('lona')) {
      material = 'Lona Frontlight pesada 510g';
    }

    // 6. ILUMINACIÓN
    let iluminacion = orderSummary.iluminacion || 'A coordinar';
    if (
      userTextAll.includes('halo') ||
      userTextAll.includes('retroiluminad') ||
      userTextAll.includes('indirect')
    ) {
      iluminacion = 'Retroiluminación Halo LED perimetral';
    } else if (
      userTextAll.includes('led') ||
      userTextAll.includes('con luz') ||
      userTextAll.includes('luminos')
    ) {
      iluminacion = 'Iluminación LED interna';
    } else if (userTextAll.includes('sin luz') || userTextAll.includes('sin iluminacion')) {
      iluminacion = 'Sin iluminación';
    }

    const hasImage = messages.some((m) => !!m.attachedImage);

    setOrderSummary((prev) => ({
      ...prev,
      tipo,
      medidas: medidas || prev.medidas,
      colores: colores || prev.colores,
      ubicacion,
      material,
      iluminacion,
      tieneLogoFoto: hasImage || prev.tieneLogoFoto,
    }));
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setThinkingStatus('El asesor está escribiendo...');
      return;
    }
    setThinkingStatus('El asesor está analizando tu consulta de cartelería...');
    const t1 = setTimeout(() => setThinkingStatus('Consultando matriz técnica de taller...'), 2200);
    const t2 = setTimeout(() => setThinkingStatus('Redactando recomendación a medida...'), 5000);
    const t3 = setTimeout(() => setThinkingStatus('Procesando respuesta en servidor local...'), 10000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isLoading]);

  // Iniciar una nueva conversación sin borrar el historial
  const handleCreateNewSession = () => {
    const newSession: ChatSession = {
      id: `chat-${Date.now()}`,
      title: 'Nueva Consulta de Cartelería',
      date: new Date().toLocaleDateString([], { day: '2-digit', month: 'short' }),
      messages: [INITIAL_MESSAGE],
      updatedAt: Date.now(),
    };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    setCurrentSessionId(newSession.id);
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    setAttachedImage(null);
    setAttachedImageName(null);
    setIsSidebarOpen(false);
  };

  // Cambiar a otra conversación previa
  const handleSelectSession = (sessionId: string) => {
    if (sessionId === currentSessionId) {
      setIsSidebarOpen(false);
      return;
    }
    const found = sessions.find((s) => s.id === sessionId);
    if (found) {
      setCurrentSessionId(found.id);
      setMessages(found.messages);
      setInput('');
      setAttachedImage(null);
      setAttachedImageName(null);
      setIsSidebarOpen(false);
    }
  };

  // Borrar una conversación específica
  const handleDeleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    const filtered = sessions.filter((s) => s.id !== sessionId);
    if (filtered.length === 0) {
      handleCreateNewSession();
      return;
    }
    setSessions(filtered);
    if (sessionId === currentSessionId) {
      setCurrentSessionId(filtered[0].id);
      setMessages(filtered[0].messages);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (err) { }
  };

  // Manejo de carga de archivos (logos, imágenes del local)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar los 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setAttachedImage(result);
      setAttachedImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAttachedImage = () => {
    setAttachedImage(null);
    setAttachedImageName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Envío de mensaje
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || input;
    if ((!textToSend.trim() && !attachedImage) || isLoading) return;

    const currentImage = attachedImage;
    const currentImageName = attachedImageName;

    // Limpiar campos de entrada
    if (!customText) setInput('');
    setAttachedImage(null);
    setAttachedImageName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim() || 'Adjunto imagen de referencia para cotizar mi cartel.',
      attachedImage: currentImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setErrorMessage(null);
    setThinkingStatus('Consultando especificaciones técnicas del taller...');

    const t1 = setTimeout(() => {
      setThinkingStatus('Analizando opciones de materiales y medidas...');
    }, 1100);
    const t2 = setTimeout(() => {
      setThinkingStatus('Preparando asesoramiento técnico...');
    }, 2200);

    // Preparar mensaje para backend
    const promptForBackend = currentImageName
      ? `${userMessage.content} (Nota: El cliente adjuntó archivo de logo/referencia: "${currentImageName}")`
      : userMessage.content;

    const historyPayload = updatedMessages
      .filter((m) => m.id !== 'welcome-msg')
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    const startTime = Date.now();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: promptForBackend,
          history: historyPayload.slice(0, -1),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error del servidor (${response.status})`);
      }

      const data = await response.json();

      const elapsed = Date.now() - startTime;
      const MIN_RESPONSE_DELAY_MS = 3000; // Mínimo 3 segundos garantizados en todas las respuestas
      if (elapsed < MIN_RESPONSE_DELAY_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_RESPONSE_DELAY_MS - elapsed));
      }

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Disculpa, no pude procesar la respuesta en este momento.',
        product: data.product || null,
        examples: data.examples || null,
        suggestions: data.suggestions || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error('[CHAT_ERROR]', err);
      setErrorMessage(
        'El asesor virtual local está procesando varias consultas en el servidor. Puedes reintentar ahora.'
      );

      const errorBotMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content:
          '⚠️ *Hubo una demora al conectar con el motor local de IA (Ollama).* Puedes presionar el botón de reintentar o escribir tu consulta nuevamente.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorBotMessage]);
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  // Acción para seleccionar una obra de la galería como referencia en el chat
  const handleSelectWorkAsReference = (work: RealWorkExample) => {
    setIsGalleryModalOpen(false);
    handleSendMessage(`Me interesa un estilo como el de "${work.titulo}" (${work.ubicacion}). ¿Podrías indicarme qué especificaciones y opciones de medidas tiene?`);
  };

  // Función para enviar el resumen previo en el chat y abrir el modal
  const handleTriggerWhatsAppOrder = () => {
    const summaryText = `📋 **Su pedido hasta ahora:**\n` +
      `• **Cartel:** ${orderSummary.tipo}\n` +
      `• **Material:** ${orderSummary.material}\n` +
      `• **Ubicación:** ${orderSummary.ubicacion}\n` +
      `• **Medidas:** ${orderSummary.medidas || 'A coordinar'}\n` +
      `• **Iluminación:** ${orderSummary.iluminacion}\n` +
      `${orderSummary.colores ? `• **Colores:** ${orderSummary.colores}\n` : ''}` +
      `• **Logo / Archivo:** ${orderSummary.tieneLogoFoto ? 'Adjuntaste foto en el chat web' : 'Tengo archivo para enviar'}\n` +
      `${orderSummary.notas ? `• **Notas:** ${orderSummary.notas}\n` : ''}\n` +
      `✨ *Estas son las variables técnicas que le enviaremos a la empresa para que puedan presupuestar tu trabajo con exactitud.*`;

    // Evitar duplicar el resumen si ya es el último mensaje
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg || !lastMsg.content.includes('Su pedido hasta ahora:')) {
      const summaryMsg: Message = {
        id: `summary-${Date.now()}`,
        role: 'assistant',
        content: summaryText,
        suggestions: [
          '💬 Pasar pedido a la empresa por WhatsApp',
          '📐 Cambiar medidas o material',
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, summaryMsg]);
    }

    setIsWhatsAppModalOpen(true);
  };

  // Abrir WhatsApp con el formato exacto de variables del pedido
  const handleOpenWhatsAppFromSummary = () => {
    const text = `👋 *Hola Soluciones Gráficas! Quiero enviar mi pedido consultado en la web:*

📋 *Su pedido hasta ahora:*
• *Cartel:* ${orderSummary.tipo}
• *Material:* ${orderSummary.material}
• *Ubicación:* ${orderSummary.ubicacion}
• *Medidas:* ${orderSummary.medidas || 'A coordinar'}
• *Iluminación:* ${orderSummary.iluminacion}
${orderSummary.colores ? `• *Colores:* ${orderSummary.colores}\n` : ''}• *Logo / Archivo:* ${orderSummary.tieneLogoFoto ? 'Adjunté imagen de referencia en la web' : 'Tengo archivo para enviar'}
${orderSummary.notas ? `• *Detalles adicionales:* ${orderSummary.notas}\n` : ''}
¿Podrían confirmarme el presupuesto y plazo estimado de fabricación?`;

    const url = `https://wa.me/${DEFAULT_WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setIsWhatsAppModalOpen(false);
  };

  const handleProductInterest = (product: Product | RealWorkExample) => {
    const prod: Product = {
      id: product.id,
      titulo: product.titulo,
      categoria: 'Cartelería',
      descripcion: product.descripcion,
      imageUrl: product.imageUrl,
      badge: product.badge,
    };
    setSelectedProductForLead(prod);
    setLeadNote(`Me interesa el modelo "${product.titulo}" para mi negocio.`);
    setLeadSuccessMessage(null);
  };

  const handleConfirmLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForLead) return;

    setIsSubmittingLead(true);
    try {
      const res = await fetch('/api/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProductForLead.id,
          productTitle: selectedProductForLead.titulo,
          customerContact: leadContact || 'Contacto directo desde chat web',
          customerNote: leadNote,
          conversationSnippet: messages.slice(-3).map((m) => `${m.role}: ${m.content}`).join('\n'),
        }),
      });

      if (!res.ok) throw new Error('Error al registrar el contacto');

      setLeadSuccessMessage('¡Solicitud enviada con éxito! Un asesor comercial te contactará a la brevedad.');
      setTimeout(() => {
        setSelectedProductForLead(null);
        setLeadSuccessMessage(null);
      }, 2500);
    } catch (err) {
      alert('No pudimos enviar los datos en este momento. Inténtalo de nuevo.');
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Filtrado de obras para el modal de galería
  const filteredWorks = useMemo(() => {
    if (galleryCategoryFilter === 'todos') return allWorks;
    return allWorks.filter((w) => w.categoria === galleryCategoryFilter);
  }, [allWorks, galleryCategoryFilter]);

  return (
    <div className="flex h-full w-full bg-slate-100/70 overflow-hidden font-sans select-text">
      {/* ========================================================================= */}
      {/* 1. PANEL IZQUIERDO: ACCESO DIRECTO A GALERÍA & HISTORIAL (LOCALSTORAGE)  */}
      {/* ========================================================================= */}
      {/* Overlay móvil */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white border-r border-slate-200/90 flex flex-col transition-transform duration-300 ease-in-out shadow-lg md:shadow-none shrink-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
      >
        {/* Encabezado del Panel Lateral */}
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
              SG
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block leading-tight">Soluciones Gráficas</span>
              <span className="text-[10px] text-slate-400 font-medium">Asesoría de Cartelería</span>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Botón de Nueva Consulta */}
        <div className="p-3">
          <button
            onClick={handleCreateNewSession}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-3.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 text-blue-300" />
            <span>+ Nueva Consulta</span>
          </button>
        </div>

        {/* ACCESO DIRECTO DESTACADO A LA GALERÍA DE TRABAJOS REALES */}
        <div className="px-3 pb-3">
          <div
            onClick={() => setIsGalleryModalOpen(true)}
            className="p-3 bg-gradient-to-br from-blue-50/80 to-slate-50 border border-blue-200/70 hover:border-blue-300 rounded-2xl cursor-pointer transition-all hover:shadow-xs group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center space-x-1.5 text-[11px] font-bold text-blue-700">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Catálogo de Obras</span>
              </span>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full">
                {allWorks.length} fotos
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">
              Acceso directo a trabajos reales del taller (Banners, Corpóreos, Láser, Neón y Premios).
            </p>
            <div className="mt-2.5 flex items-center text-[10px] font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
              <span>Abrir Galería de Fotos</span>
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </div>
          </div>
        </div>

        {/* SECCIÓN DE HISTORIAL DE CONSULTAS (ARCHIVADAS EN LOCALSTORAGE) */}
        <div className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
          <div className="px-1 py-1 flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="flex items-center space-x-1">
              <MessageSquare className="w-3 h-3" />
              <span>Consultas Anteriores</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">({sessions.length})</span>
          </div>

          {sessions.map((sess) => {
            const isActive = sess.id === currentSessionId;
            return (
              <div
                key={sess.id}
                onClick={() => handleSelectSession(sess.id)}
                className={`group flex items-center justify-between p-2.5 rounded-xl text-xs transition-all cursor-pointer ${isActive
                    ? 'bg-slate-900 text-white font-medium shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100/90 font-normal'
                  }`}
              >
                <div className="flex items-center space-x-2 truncate pr-1">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-blue-400' : 'bg-slate-300'}`} />
                  <span className="truncate">{sess.title}</span>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className={`text-[10px] font-mono ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                    {sess.date}
                  </span>
                  <button
                    onClick={(e) => handleDeleteSession(e, sess.id)}
                    className={`p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-600 transition-colors ${isActive ? 'text-slate-300 hover:text-white' : ''
                      }`}
                    title="Borrar consulta"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer del Panel */}
        <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 text-center flex items-center justify-between">
          <span>Historial privado local</span>
          {onBack && (
            <button
              onClick={onBack}
              className="font-semibold text-slate-600 hover:text-slate-950 flex items-center space-x-1"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Volver</span>
            </button>
          )}
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. CONTENEDOR CENTRAL: BLOQUE REDONDEADO EN EL MEDIO DE LA PANTALLA       */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col items-center justify-center p-0 sm:p-4 md:p-6 lg:p-8 h-full overflow-hidden bg-slate-100/75 relative">
        {/* BLOQUE REDONDEADO CENTRAL (CARD UNIFICADA DE LA CONVERSACIÓN) */}
        <div className="w-full max-w-3xl h-full md:max-h-[96vh] flex flex-col bg-white rounded-none sm:rounded-3xl border-0 sm:border border-slate-200/90 shadow-none sm:shadow-xl shadow-slate-900/5 overflow-hidden transition-all">
          {/* Cabecera superior interna del bloque redondeado */}
          <header className="h-14 sm:h-16 shrink-0 border-b border-slate-100 bg-white/95 backdrop-blur-md px-3 sm:px-5 md:px-6 flex items-center justify-between z-20 gap-1.5 sm:gap-3">
            <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0 flex-1 mr-1">
              {/* Botón de abrir menú lateral en móvil */}
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden p-1.5 sm:p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
                title="Abrir historial y galería"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Avatar del Asesor */}
              <div className="relative shrink-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-[11px] sm:text-xs shadow-xs tracking-tight">
                  SG
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2 w-2 sm:h-2.5 sm:w-2.5">
                  <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-500 border-2 border-white"></span>
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center space-x-1.5">
                  <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    Asesor de Cartelería
                  </h1>
                  <span className="hidden sm:inline-flex px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    En línea
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 truncate">
                  <span className="sm:hidden">Atención directa</span>
                  <span className="hidden sm:inline">Asesoría técnica • Precios directo con la empresa</span>
                </p>
              </div>
            </div>

            {/* Acciones de la Cabecera: Acceso a Galería & Pasar a WhatsApp */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              <button
                onClick={() => setIsGalleryModalOpen(true)}
                className="flex items-center space-x-1 p-2 sm:px-2.5 sm:py-1.5 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition-all cursor-pointer shrink-0"
                title="Ver fotos de trabajos reales"
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Ver Obras</span>
              </button>

              <button
                onClick={() => handleTriggerWhatsAppOrder()}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-xs hover:shadow-sm active:scale-95 transition-all cursor-pointer shrink-0"
                title="Enviar pedido por WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5 text-white shrink-0 fill-white/20" />
                <span className="hidden sm:inline">Enviar pedido por WhatsApp</span>
                <span className="sm:hidden">WhatsApp</span>
              </button>
            </div>
          </header>

          {/* CUERPO DEL CHAT CON SCROLL INTERNO */}
          <main className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-6 space-y-3.5 sm:space-y-4 w-full bg-slate-50/50 overscroll-contain">

            {/* LISTA DE MENSAJES */}
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              const isLastMessage = index === messages.length - 1;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
                >
                  <div
                    className={`flex items-end space-x-2 max-w-[94%] sm:max-w-[85%] ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                      }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-6.5 h-6.5 rounded-full shrink-0 flex items-center justify-center text-xs shadow-2xs ${isUser
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-900 text-white font-bold text-[9px] tracking-tight'
                        }`}
                    >
                      {isUser ? <User className="w-3 h-3" /> : 'SG'}
                    </div>

                    {/* Burbuja de Texto */}
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${isUser
                          ? 'bg-slate-900 text-white rounded-br-xs shadow-xs'
                          : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-xs shadow-2xs'
                        }`}
                    >
                      {/* Foto adjunta del usuario si subió logo o fachada */}
                      {msg.attachedImage && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-slate-700/60 bg-black/20 max-w-[240px]">
                          <img
                            src={msg.attachedImage}
                            alt="Imagen adjunta de referencia"
                            className="w-full max-h-48 object-cover"
                          />
                          <div className="px-2 py-1 text-[10px] text-slate-300 bg-slate-950/80 flex items-center justify-between">
                            <span className="flex items-center space-x-1">
                              <ImageIcon className="w-3 h-3" />
                              <span>Logo / Foto adjunta</span>
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="whitespace-pre-line space-y-1.5">
                        {msg.content.replace(/\[WHATSAPP_CTA\]/gi, '').split('\n\n').map((paragraph, pIdx) => (
                          <p key={pIdx}>
                            {paragraph.split('**').map((chunk, cIdx) =>
                              cIdx % 2 === 1 ? (
                                <strong key={cIdx} className={isUser ? 'font-bold text-white' : 'font-bold text-slate-950'}>
                                  {chunk}
                                </strong>
                              ) : (
                                chunk
                              )
                            )}
                          </p>
                        ))}
                      </div>

                      {/* Botón directo de WhatsApp para cotización con la empresa */}
                      {!isUser && (msg.content.includes('[WHATSAPP_CTA]') || msg.content.toLowerCase().includes('cotizacion por precios es directa')) && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col space-y-2">
                          <div className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 flex items-center space-x-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Cotización personalizada directa con la empresa</span>
                          </div>
                          <button
                            onClick={() => handleOpenWhatsAppFromSummary()}
                            className="w-full py-2.5 px-3.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Pasar pedido a la empresa por WhatsApp</span>
                          </button>
                        </div>
                      )}

                      <span
                        className={`block text-[9px] mt-1 text-right font-mono ${isUser ? 'text-slate-400' : 'text-slate-400'
                          }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>

                  {/* Sugerencias Rápidas Clicables (Chips) */}
                  {!isUser && msg.suggestions && msg.suggestions.length > 0 && isLastMessage && (
                    <div className="flex flex-wrap gap-1.5 pt-1 ml-0 sm:ml-8">
                      {msg.suggestions.map((sug, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSendMessage(sug)}
                          disabled={isLoading}
                          className="text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 px-2.5 sm:px-3 py-1.5 rounded-full shadow-2xs active:scale-95 transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <span>{sug}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Grilla de Ejemplos de Trabajos Reales */}
                  {msg.examples && msg.examples.length > 0 && (
                    <div className="w-full ml-0 sm:ml-8 mt-2 space-y-2">
                      <div className="flex items-center justify-between text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <span className="flex items-center space-x-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                          <span>Ejemplos Reales ({msg.examples.length})</span>
                        </span>
                        <button
                          onClick={() => setIsGalleryModalOpen(true)}
                          className="text-[11px] font-bold text-blue-600 hover:underline lowercase tracking-normal"
                        >
                          ver todos
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                        {msg.examples.map((work) => (
                          <div
                            key={work.id}
                            className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-xs transition-all flex flex-col group"
                          >
                            <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                              <img
                                src={work.imageUrl}
                                alt={work.titulo}
                                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                                loading="lazy"
                              />
                              {work.badge && (
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-900/90 text-white backdrop-blur-xs">
                                  {work.badge}
                                </span>
                              )}
                            </div>

                            <div className="p-2.5 flex-1 flex flex-col justify-between space-y-1.5">
                              <div>
                                <div className="flex items-center space-x-1 text-[10px] text-slate-500 mb-0.5">
                                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="truncate">{work.ubicacion}</span>
                                </div>
                                <h3 className="text-xs font-bold text-slate-900 leading-snug">
                                  {work.titulo}
                                </h3>
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                                  {work.descripcion}
                                </p>
                              </div>

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                                <span className="text-[10px] text-slate-400 truncate max-w-[130px]">
                                  {work.material}
                                </span>
                                <button
                                  onClick={() => handleProductInterest(work)}
                                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center space-x-0.5 cursor-pointer"
                                >
                                  <span>Consultar</span>
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Indicador de escritura y pensamiento */}
            {isLoading && (
              <div className="flex items-center space-x-2 text-slate-500 text-xs ml-8 py-1">
                <div className="flex space-x-1 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-2xs items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-bounce"></span>
                  <span className="ml-2 text-[10px] font-medium text-slate-600 animate-pulse">
                    {thinkingStatus}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </main>

          {/* BARRA DE ENTRADA INTEGRADA EN LA BASE DEL BLOQUE REDONDEADO */}
          <footer className="border-t border-slate-100 bg-white/95 backdrop-blur-md p-2.5 sm:p-3.5 md:p-4 shrink-0 z-20 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
            <div className="w-full space-y-1.5">
              {/* Banner de error si falla la conexión */}
              {errorMessage && (
                <div className="flex items-center justify-between bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-1.5 text-xs animate-in fade-in">
                  <span>{errorMessage}</span>
                  <button
                    onClick={() => setErrorMessage(null)}
                    className="p-0.5 rounded text-amber-600 hover:text-amber-900 cursor-pointer"
                    title="Cerrar aviso"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Vista previa de imagen seleccionada antes de enviar */}
              {attachedImage && (
                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl px-3 py-1.5 text-xs">
                  <div className="flex items-center space-x-2 truncate">
                    <img src={attachedImage} alt="Preview" className="w-6 h-6 object-cover rounded-md border border-blue-300" />
                    <span className="font-medium text-blue-900 truncate">
                      {attachedImageName || 'Foto / Logo adjunto listo para enviar'}
                    </span>
                  </div>
                  <button
                    onClick={handleRemoveAttachedImage}
                    className="p-1 rounded-full text-blue-600 hover:text-blue-900 hover:bg-blue-100 cursor-pointer"
                    title="Quitar imagen"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Input para adjuntar archivo oculto */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />

              <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-slate-400 focus-within:bg-white rounded-2xl shadow-2xs transition-all px-2.5 py-1">
                {/* Botón de Adjuntar Logo / Foto */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-all cursor-pointer shrink-0"
                  title="Subir foto o logo para el cartel"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Escribe tu consulta o adjunta tu logo con el clip..."
                  disabled={isLoading}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden resize-none max-h-28 min-h-[34px] py-1.5 px-2 leading-relaxed"
                />

                <button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || (!input.trim() && !attachedImage)}
                  className="ml-1.5 p-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0 shadow-xs"
                  title="Enviar mensaje"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pt-0.5">
                <span className="hidden sm:inline">Enter envía • Clip 📎 adjunta foto de logo o fachada</span>
                <span className="sm:hidden text-slate-400">📎 Podés adjuntar foto de tu logo o fachada</span>
                <span className="text-[10px] text-slate-400">Atención directa</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MODAL DE GALERÍA DE TRABAJOS REALES (ACCESO DIRECTO SIN SALIR DEL CHAT) */}
      {/* ========================================================================= */}
      {isGalleryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
            {/* Header del Modal */}
            <div className="p-3.5 sm:p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                  Catálogo Fotográfico de Obras
                </span>
                <h2 className="text-sm sm:text-lg font-bold text-slate-900 mt-1">
                  Trabajos Reales Realizados en el Taller
                </h2>
              </div>
              <button
                onClick={() => setIsGalleryModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filtros de Categoría con scroll suave en mobile */}
            <div className="px-3 sm:px-5 py-2.5 border-b border-slate-100 bg-slate-50/50 flex flex-nowrap overflow-x-auto sm:flex-wrap gap-1.5 shrink-0 no-scrollbar">
              {[
                { id: 'todos', label: 'Todos' },
                { id: 'banner', label: '1. Banner' },
                { id: 'corporeo', label: '2. Corpóreo' },
                { id: 'laser', label: '3. Laser' },
                { id: 'neon', label: '4. Neon' },
                { id: 'premio', label: '5. Premio' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setGalleryCategoryFilter(cat.id)}
                  className={`text-xs px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer shrink-0 active:scale-95 ${galleryCategoryFilter === cat.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
                    }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Grilla de Fotos */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredWorks.map((work) => (
                <div
                  key={work.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <img
                      src={work.imageUrl}
                      alt={work.titulo}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    {work.badge && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/90 text-white backdrop-blur-xs">
                        {work.badge}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center space-x-1 text-[10px] text-slate-500 mb-1">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{work.ubicacion}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 leading-snug">
                        {work.titulo}
                      </h4>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {work.descripcion}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex items-center space-x-1 text-[10px] text-slate-500">
                        <Layers className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{work.material}</span>
                      </div>

                      <button
                        onClick={() => handleSelectWorkAsReference(work)}
                        className="w-full py-2 px-3 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center space-x-1 shadow-xs"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Preguntar por este estilo</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Modal */}
            <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span>Al elegir un modelo se continuará la charla en tu chat actual sin perder mensajes.</span>
              <button
                onClick={() => setIsGalleryModalOpen(false)}
                className="font-bold text-slate-700 hover:text-slate-950 px-3 py-1 rounded-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. MODAL: REPASO DEL PEDIDO PREVIO A WHATSAPP (EL BOT COMO FILTRO)        */}
      {/* ========================================================================= */}
      {isWhatsAppModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-slate-100 space-y-3.5 sm:space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Filtro Comercial para WhatsApp
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                  Enviar pedido por WhatsApp
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verificá los datos técnicos de tu consulta antes de enviar el mensaje a WhatsApp:
                </p>
              </div>
              <button
                onClick={() => setIsWhatsAppModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tarjeta con los datos filtrados en tiempo real */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-2.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Tipo de Cartel</label>
                  <input
                    type="text"
                    value={orderSummary.tipo}
                    onChange={(e) => setOrderSummary({ ...orderSummary, tipo: e.target.value })}
                    className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Medidas Estimadas</label>
                  <input
                    type="text"
                    placeholder="Ej. 20 x 20 cm o 2m x 60cm"
                    value={orderSummary.medidas}
                    onChange={(e) => setOrderSummary({ ...orderSummary, medidas: e.target.value })}
                    className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Colores / Iluminación</label>
                  <input
                    type="text"
                    placeholder="Ej. Rojo y blanco, luz cálida..."
                    value={orderSummary.colores}
                    onChange={(e) => setOrderSummary({ ...orderSummary, colores: e.target.value })}
                    className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Ubicación</label>
                  <select
                    value={orderSummary.ubicacion}
                    onChange={(e) => setOrderSummary({ ...orderSummary, ubicacion: e.target.value })}
                    className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  >
                    <option value="Exterior (Fachada)">Exterior (Fachada)</option>
                    <option value="Interior (Local/Oficina)">Interior (Local/Oficina)</option>
                    <option value="Vidriera Comercial">Vidriera Comercial</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Material Sugerido</label>
                  <input
                    type="text"
                    value={orderSummary.material}
                    onChange={(e) => setOrderSummary({ ...orderSummary, material: e.target.value })}
                    className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Tipo de Iluminación</label>
                <input
                  type="text"
                  value={orderSummary.iluminacion}
                  onChange={(e) => setOrderSummary({ ...orderSummary, iluminacion: e.target.value })}
                  className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Notas adicionales o consultas</label>
                <textarea
                  rows={2}
                  value={orderSummary.notas}
                  onChange={(e) => setOrderSummary({ ...orderSummary, notas: e.target.value })}
                  placeholder="Ej. Pared de ladrillo a la vista, necesitamos colocación en obra..."
                  className="w-full mt-0.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-blue-500 resize-none"
                />
              </div>

              {orderSummary.tieneLogoFoto && (
                <div className="flex items-center space-x-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Se incluirá referencia de imagen/logo en el mensaje.</span>
                </div>
              )}
            </div>

            {/* Botones de acción del Modal: adaptados a pantalla pequeña */}
            <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsWhatsAppModalOpen(false)}
                className="w-full sm:flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 active:scale-95 transition-all cursor-pointer"
              >
                Volver al chat
              </button>
              <button
                type="button"
                onClick={handleOpenWhatsAppFromSummary}
                className="w-full sm:flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-white/20" />
                <span>Enviar pedido por WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MODAL DE CONFIRMACIÓN DE INTERÉS EN MODELO ESPECÍFICO (TRELLO STUB)     */}
      {/* ========================================================================= */}
      {selectedProductForLead && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  Presupuesto de Cartelería
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {selectedProductForLead.titulo}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProductForLead(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {leadSuccessMessage ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                <p className="text-sm font-semibold text-slate-800">{leadSuccessMessage}</p>
              </div>
            ) : (
              <form onSubmit={handleConfirmLead} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tu teléfono WhatsApp o Correo:
                  </label>
                  <input
                    type="text"
                    required
                    value={leadContact}
                    onChange={(e) => setLeadContact(e.target.value)}
                    placeholder="Ej. +54 9 11 1234-5678 o nombre@email.com"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-slate-50 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Medidas estimadas, detalles o dudas:
                  </label>
                  <textarea
                    rows={3}
                    value={leadNote}
                    onChange={(e) => setLeadNote(e.target.value)}
                    placeholder="Ej. Medida aproximada 20x20 o 2m x 50cm, para frente de local en exterior..."
                    className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-slate-50 focus:bg-white transition-all resize-none"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProductForLead(null)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingLead}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    {isSubmittingLead ? 'Enviando...' : 'Solicitar Presupuesto'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
