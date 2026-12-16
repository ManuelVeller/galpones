import React, { useState, useEffect } from 'react';
import type Konva from 'konva';
import {
  X,
  MessageCircle,
  UploadCloud,
  CheckCircle2,
  Copy,
  Download,
  Building2,
  Mail,
  Phone,
  User,
  ExternalLink,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useProductStore } from '../../stores/useProductStore';
import { useCanvasStore } from '../../stores/useCanvasStore';
import { useQuoteStore } from '../../stores/useQuoteStore';
import { getProductById } from '../../products/productDefinitions';
import {
  buildWhatsAppMessage,
  openWhatsAppUrl,
  uploadImageToCloud,
  type CustomerContactData,
} from '../../utils/whatsapp';

interface WhatsAppOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  stageRef: React.RefObject<Konva.Stage | null>;
}

export const WhatsAppOrderModal: React.FC<WhatsAppOrderModalProps> = ({
  isOpen,
  onClose,
  stageRef,
}) => {
  const { configuration } = useProductStore();
  const { elements } = useCanvasStore();
  const { quote } = useQuoteStore();

  const productDef = getProductById(configuration.productId);

  // Form Fields initialized from localStorage for convenience
  const [fullName, setFullName] = useState(() => localStorage.getItem('sg_customer_name') || '');
  const [email, setEmail] = useState(() => localStorage.getItem('sg_customer_email') || '');
  const [companyName, setCompanyName] = useState(() => localStorage.getItem('sg_customer_company') || '');
  const [phone, setPhone] = useState(() => localStorage.getItem('sg_customer_phone') || '');
  const [notes, setNotes] = useState('');

  // Image capture and cloud link states
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  // Capture canvas and upload to cloud whenever modal opens
  useEffect(() => {
    if (!isOpen) return;

    setNameError(null);
    try {
      if (stageRef.current) {
        // High-definition snapshot
        const dataUrl = stageRef.current.toDataURL({ pixelRatio: 1.5 });
        if (dataUrl) {
          setPreviewDataUrl(dataUrl);
          setIsUploading(true);
          uploadImageToCloud(dataUrl)
            .then((cloudUrl) => {
              setImageUrl(cloudUrl);
            })
            .finally(() => {
              setIsUploading(false);
            });
        }
      }
    } catch (err) {
      console.warn('No se pudo capturar el canvas Konva:', err);
      setIsUploading(false);
    }
  }, [isOpen, stageRef]);

  if (!isOpen) return null;

  const customerData: CustomerContactData = {
    fullName,
    email: email.trim() || undefined,
    companyName: companyName.trim() || undefined,
    phone: phone.trim() || undefined,
    notes: notes.trim() || undefined,
  };

  // Generate real-time preview of the exact message
  const preparedMessage = buildWhatsAppMessage({
    config: configuration,
    quote,
    elements,
    customer: customerData,
    imageUrl,
  });

  const handleCopyImage = async () => {
    if (!previewDataUrl) return;
    try {
      const response = await fetch(previewDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch (e) {
      // Fallback
      alert('Podés guardar la imagen con el botón Descargar o adjuntarla directamente desde tu dispositivo.');
    }
  };

  const handleDownloadImage = () => {
    if (!previewDataUrl) return;
    const a = document.createElement('a');
    a.href = previewDataUrl;
    a.download = `cartel-${productDef.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || fullName.trim().length < 2) {
      setNameError('Por favor ingresá tu nombre y apellido para el mensaje.');
      return;
    }

    // Persist customer data in localStorage
    localStorage.setItem('sg_customer_name', fullName.trim());
    if (email.trim()) localStorage.setItem('sg_customer_email', email.trim());
    if (companyName.trim()) localStorage.setItem('sg_customer_company', companyName.trim());
    if (phone.trim()) localStorage.setItem('sg_customer_phone', phone.trim());

    // Open WhatsApp
    openWhatsAppUrl({
      config: configuration,
      quote,
      elements,
      customer: customerData,
      imageUrl,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 select-none overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header with WhatsApp Theme */}
        <div className="p-4 bg-emerald-600 text-white flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 fill-white text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-wide">
                Enviar Pedido Personalizado por WhatsApp
              </h3>
              <p className="text-[11px] text-emerald-100 font-medium">
                Mensaje automático con todas las especificaciones y vista previa del cartel
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
            title="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - 2 Columns on Desktop */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Column: Customer Form & Sign Variables Summary */}
          <form onSubmit={handleSend} id="whatsapp-order-form" className="md:col-span-6 space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5 mb-1">
                <User className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tus Datos de Contacto</span>
              </h4>
              <p className="text-[11px] text-slate-500">
                Se incluirán en el saludo inicial para que el taller sepa quién encarga el cartel.
              </p>
            </div>

            {/* Nombre y Apellido (Requerido) */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Nombre y Apellido <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="Ej. Manuel Veller"
                  className={`w-full text-xs font-medium text-slate-900 bg-slate-50 border rounded-xl px-3 py-2.5 focus:bg-white focus:outline-none transition-all ${
                    nameError
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                  autoFocus
                />
              </div>
              {nameError && (
                <p className="text-[11px] text-rose-600 font-medium mt-1">{nameError}</p>
              )}
            </div>

            {/* Empresa / Marca & Teléfono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                  <Building2 className="w-3 h-3 text-slate-400" />
                  <span>Empresa / Marca <span className="text-slate-400 text-[10px] font-normal">(opcional)</span></span>
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ej. Mi Negocio SRL"
                  className="w-full text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:border-emerald-500 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span>Teléfono <span className="text-slate-400 text-[10px] font-normal">(opcional)</span></span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej. +54 9 11 ..."
                  className="w-full text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:border-emerald-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                <Mail className="w-3 h-3 text-slate-400" />
                <span>Correo Electrónico <span className="text-slate-400 text-[10px] font-normal">(opcional)</span></span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                className="w-full text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:border-emerald-500 focus:outline-none transition-all"
              />
            </div>

            {/* Observaciones */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notas / Aclaraciones de Producción <span className="text-slate-400 text-[10px] font-normal">(opcional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Detalles sobre instalación, tipo de pared, fecha límite de entrega..."
                className="w-full text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:border-emerald-500 focus:outline-none transition-all resize-none"
              />
            </div>

            {/* Mini Summary Card of the Cartel */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between items-center font-bold text-slate-900">
                <span className="truncate pr-2">{productDef.name}</span>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                  A cotizar por el local
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Medidas: {configuration.widthCm}×{configuration.heightCm} cm</span>
                <span>Cant: {configuration.quantity} {configuration.quantity > 1 ? 'unidades' : 'unidad'}</span>
              </div>
            </div>
          </form>

          {/* Right Column: Visual Mockup & Live WhatsApp Chat Bubble Preview */}
          <div className="md:col-span-6 flex flex-col space-y-3.5">
            {/* 1. Visual Card: Foto del Cartel Construido */}
            <div className="bg-slate-900 rounded-xl p-3 text-white flex flex-col shadow-inner">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-100">
                    Cartel Construido (Diseño Visual)
                  </span>
                </div>

                {/* Cloud Link Badge */}
                {isUploading ? (
                  <div className="flex items-center space-x-1 text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full">
                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    <span>Generando enlace...</span>
                  </div>
                ) : imageUrl ? (
                  <div className="flex items-center space-x-1 text-[10px] text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                    <span>Enlace en la nube listo</span>
                  </div>
                ) : null}
              </div>

              {/* Picture Display Box */}
              <div className="relative bg-slate-950/80 rounded-lg border border-slate-800 flex items-center justify-center p-2 min-h-[130px] max-h-[170px] overflow-hidden group">
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt="Cartel Construido"
                    className="max-h-[150px] max-w-full object-contain rounded-md drop-shadow-md transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-500 text-xs py-6">
                    <UploadCloud className="w-8 h-8 mb-1 opacity-50" />
                    <span>Generando captura...</span>
                  </div>
                )}
              </div>

              {/* Action Buttons for the Image */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleCopyImage}
                  disabled={!previewDataUrl}
                  className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  title="Copiar imagen al portapapeles para pegar en WhatsApp"
                >
                  {copyFeedback ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-300">¡Imagen Copiada!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-slate-300" />
                      <span>Copiar Imagen</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadImage}
                  disabled={!previewDataUrl}
                  className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  title="Descargar imagen PNG a tu computadora"
                >
                  <Download className="w-3 h-3 text-slate-300" />
                  <span>Descargar PNG</span>
                </button>
              </div>
            </div>

            {/* 2. WhatsApp Bubble Chat Preview */}
            <div className="flex-1 flex flex-col">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <MessageCircle className="w-3 h-3 text-emerald-600" />
                <span>Vista Previa del Mensaje de WhatsApp</span>
              </span>

              <div className="flex-1 bg-[#ECE5DD] border border-[#d1d7db] rounded-xl p-3 flex flex-col justify-end overflow-hidden shadow-xs">
                {/* Simulated WhatsApp Bubble */}
                <div className="bg-[#E7FFDB] text-slate-900 border border-[#b2e29f] rounded-2xl rounded-tr-xs p-3 shadow-2xs text-[11px] leading-relaxed max-h-[170px] overflow-y-auto space-y-1 font-mono whitespace-pre-wrap select-text">
                  {preparedMessage}
                </div>
                <div className="flex justify-end items-center space-x-1 pt-1 text-[10px] text-slate-500 font-medium">
                  <span>Se abrirá directamente en WhatsApp con tu texto listo</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-xl transition-all cursor-pointer"
          >
            Volver a Editar
          </button>

          <button
            type="submit"
            form="whatsapp-order-form"
            className="flex items-center space-x-2 px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer transform active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Abrir en WhatsApp</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </button>
        </div>
      </div>
    </div>
  );
};
