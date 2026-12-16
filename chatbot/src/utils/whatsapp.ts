import type { CanvasElement, ProductConfiguration, QuoteBreakdown } from '../types';
import { getProductById } from '../products/productDefinitions';

// Default WhatsApp phone number (Argentina country code +54)
export const DEFAULT_WHATSAPP_PHONE = '5491130004455';

export interface CustomerContactData {
  fullName: string;
  email?: string;
  phone?: string;
  companyName?: string;
  notes?: string;
}

export interface WhatsAppMessageParams {
  config: ProductConfiguration;
  quote?: QuoteBreakdown;
  elements: CanvasElement[];
  customer?: CustomerContactData;
  imageUrl?: string | null;
}

/**
 * Uploads canvas preview image (base64) to public cloud host to generate
 * a shareable direct image link that WhatsApp can unfurl into a rich preview card.
 */
export async function uploadImageToCloud(dataUrl: string): Promise<string | null> {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();

    const formData = new FormData();
    formData.append('file', blob, 'cartel-diseno.png');

    const uploadRes = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!uploadRes.ok) return null;
    const json = await uploadRes.json();
    if (json.status === 'success' && json.data?.url) {
      // tmpfiles direct download/image link requires /dl/
      return json.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
    }
    return null;
  } catch (err) {
    console.warn('No se pudo subir la imagen a la nube:', err);
    return null;
  }
}

/**
 * Formats human-readable shape description
 */
function getShapeSummary(shape?: string): string {
  const shapeNameMap: Record<string, string> = {
    rectangular: 'Rectangular',
    circular: 'Redondo / Circular',
    ovalado: 'Ovalado',
    escudo: 'Forma Escudo / Badge',
    troquelado: 'Troquelado / Forma Libre',
    'letra-corporea': 'Silueta Letra Corpórea',
    'plancha-stickers': 'Plancha de Stickers',
  };
  return shapeNameMap[shape || 'rectangular'] || 'Rectangular';
}

/**
 * Builds the prepared WhatsApp message with custom variables, contact details,
 * and visual photo/link according to the required specification.
 */
export function buildWhatsAppMessage({
  config,
  elements,
  customer,
  imageUrl,
}: WhatsAppMessageParams): string {
  const productDef = getProductById(config.productId);
  const materialDef = productDef.materials.find((m) => m.id === config.materialId);
  const printDef = productDef.printMethods.find((p) => p.id === config.printMethodId);
  const finishDef = productDef.finishes.find((f) => f.id === config.finishId);
  const structureDef = productDef.structures.find((s) => s.id === config.structureId);

  // Check if any element has light effects
  const lightElements = elements.filter(
    (el) => el.lightEffect && el.lightEffect.type !== 'none'
  );

  let lightSummary = 'Sin luces';
  if (lightElements.length > 0) {
    const typesStr = Array.from(
      new Set(lightElements.map((el) => el.lightEffect?.type))
    )
      .map((t) => {
        if (t === 'neon-front') return 'Neón LED Frontal';
        if (t === 'backlight') return 'Retroiluminación LED (Backlight)';
        if (t === 'led-bulbs') return 'Luces LED Puntuales (Focos)';
        return t;
      })
      .join(', ');
    lightSummary = `${typesStr} (${lightElements.length} ${
      lightElements.length === 1 ? 'elemento' : 'elementos'
    })`;
  }

  const structureSummary =
    structureDef && structureDef.id !== 'ninguna'
      ? structureDef.name
      : 'Sin estructura adicional';

  const shapeSummary = getShapeSummary(config.shape);

  // Determine color / background summary
  let colorSummary = 'Blanco Estándar';
  if (productDef.category === 'textil') {
    colorSummary = config.garmentColor || '#1E293B';
  } else if (config.cartelBg) {
    if (config.cartelBg.pattern === 'solido') {
      colorSummary = `Color Sólido (${config.cartelBg.primaryColor})`;
    } else {
      colorSummary = `Estilo ${config.cartelBg.pattern} (${config.cartelBg.primaryColor} / ${config.cartelBg.secondaryColor})`;
    }
  }

  // Greeting format requested by user:
  // "Hola soy {nombre}, te escribo con el fín de la construcción de un cartel con estas características {variables}."
  const clientName = customer?.fullName?.trim() ? customer.fullName.trim() : '[Nombre y Apellido]';

  const areaM2 = ((config.widthCm * config.heightCm) / 10000).toFixed(2);

  const lines: string[] = [
    `👋 *Hola soy ${clientName}, te escribo con el fín de la construcción de un cartel con estas características:*`,
    ``,
    `📌 *Producto:* ${productDef.name} (${productDef.category.toUpperCase()})`,
    `📐 *Tamaño / Medidas:* ${config.widthCm} × ${config.heightCm} cm (${areaM2} m²)`,
    `🧱 *Material:* ${materialDef?.name || 'Estándar'} ${materialDef?.thickness ? `(${materialDef.thickness})` : ''}`,
    `🎨 *Color / Fondo:* ${colorSummary}`,
    `🔷 *Forma:* ${shapeSummary}`,
    `🖨️ *Técnica / Impresión:* ${printDef?.name || 'Estándar'}`,
    `✨ *Terminación:* ${finishDef?.name || 'Sin terminación'}`,
    `🦵 *Estructura / Montaje:* ${structureSummary}`,
    `💡 *Iluminación / Efectos:* ${lightSummary}`,
    `🔢 *Cantidad:* ${config.quantity} ${config.quantity > 1 ? 'unidades' : 'unidad'}`,
  ];

  // Textile-specific extras if applicable
  if (productDef.category === 'textil') {
    lines.splice(
      6,
      0,
      `📍 *Ubicación de Estampa:* ${config.printPlacement || 'Frente Pecho'}`
    );
  }

  // Add Contact Information Block if provided
  const contactLines: string[] = [];
  if (customer?.fullName?.trim()) {
    contactLines.push(`👤 *Nombre y Apellido:* ${customer.fullName.trim()}`);
  }
  if (customer?.companyName?.trim()) {
    contactLines.push(`🏢 *Empresa / Marca:* ${customer.companyName.trim()}`);
  }
  if (customer?.email?.trim()) {
    contactLines.push(`✉️ *Email:* ${customer.email.trim()}`);
  }
  if (customer?.phone?.trim()) {
    contactLines.push(`📱 *Teléfono de Contacto:* ${customer.phone.trim()}`);
  }
  if (customer?.notes?.trim()) {
    contactLines.push(`📝 *Observaciones:* ${customer.notes.trim()}`);
  }

  if (contactLines.length > 0) {
    lines.push(``);
    lines.push(`📋 *Mis Datos de Contacto:*`);
    lines.push(...contactLines);
  }

  // Visual Part: Photo / Link
  lines.push(``);
  if (imageUrl) {
    lines.push(`🖼️ *Visualización del Cartel Diseñado:* ${imageUrl}`);
  } else {
    lines.push(`📸 *Diseño Visual:* Adjunto la foto de la vista previa del cartel diseñado.`);
  }

  lines.push(``);
  lines.push(`Quedo a la espera de su respuesta para coordinar la producción y entrega. ¡Muchas gracias!`);

  return lines.join('\n');
}

/**
 * Opens WhatsApp Web or WhatsApp App with the fully prepared message.
 */
export function openWhatsAppUrl({
  config,
  quote,
  elements,
  customer,
  imageUrl,
  phoneNumber = DEFAULT_WHATSAPP_PHONE,
}: WhatsAppMessageParams & { phoneNumber?: string }) {
  const message = buildWhatsAppMessage({
    config,
    quote,
    elements,
    customer,
    imageUrl,
  });

  const encodedText = encodeURIComponent(message);
  const cleanPhone = phoneNumber ? phoneNumber.replace(/[^0-9]/g, '') : '';

  const url = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodedText}`
    : `https://api.whatsapp.com/send?text=${encodedText}`;

  window.open(url, '_blank', 'noopener,noreferrer');
}
