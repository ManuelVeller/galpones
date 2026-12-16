import React, { useState } from 'react';
import {
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  Sparkles,
  Box,
  MessageCircle,
  ArrowLeft,
  FolderOpen,
} from 'lucide-react';
import { useCanvasStore } from '../../stores/useCanvasStore';
import { useHistoryStore } from '../../stores/useHistoryStore';
import { useProductStore } from '../../stores/useProductStore';
import { useQuoteStore } from '../../stores/useQuoteStore';
import { openWhatsAppUrl } from '../../utils/whatsapp';
import { getProductById } from '../../products/productDefinitions';

interface TopHeaderProps {
  viewMode: '2d' | '3d';
  onToggleViewMode: () => void;
  onOpenTemplates?: () => void;
  onRequestQuote?: () => void;
  onExportPng?: () => void;
  onNavigateHome?: () => void;
  onOpenGallery?: () => void;
  onOpenWhatsApp?: () => void;
  onOpenChat?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  viewMode,
  onToggleViewMode,
  onNavigateHome,
  onOpenGallery,
  onOpenWhatsApp,
  onOpenChat,
}) => {
  const [designName, setDesignName] = useState('Soluciones Gráficas');

  const { canUndo, canRedo, undo, redo } = useHistoryStore();
  const {
    showBleed,
    showSafeArea,
    previewMode,
    toggleBleed,
    toggleSafeArea,
    setPreviewMode,
    elements,
  } = useCanvasStore();

  const { configuration } = useProductStore();
  const { quote } = useQuoteStore();
  const currentProduct = getProductById(configuration.productId);

  const handleSendWhatsApp = () => {
    if (onOpenWhatsApp) {
      onOpenWhatsApp();
    } else {
      openWhatsAppUrl({
        config: configuration,
        quote,
        elements,
      });
    }
  };

  return (
    <header className="h-14 sm:h-16 bg-slate-50/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between text-slate-800 shrink-0 z-30 select-none border-b border-slate-200/60 gap-2 overflow-x-auto">
      {/* Left section: Back button, Brand Pill & Editable Design Title */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        {onNavigateHome && (
          <button
            onClick={onNavigateHome}
            className="flex items-center space-x-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 sm:px-3 py-1.5 rounded-full transition-all shadow-2xs cursor-pointer"
            title="Cambiar categoría de producto (Textil / Cartelería)"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Categorías</span>
          </button>
        )}

        <div className="flex items-center space-x-1.5 sm:space-x-2 bg-blue-600 text-white px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold tracking-wider shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-200" />
          <span className="hidden sm:inline">SOLUCIONES GRÁFICAS</span>
          <span className="sm:hidden text-[10px]">SG</span>
        </div>

        {currentProduct.category === 'carteleria' && onOpenGallery && (
          <button
            onClick={onOpenGallery}
            className="flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 sm:px-3 py-1.5 rounded-full transition-all shadow-2xs cursor-pointer"
            title="Abrir catálogo de diseños y biblioteca de medios"
          >
            <FolderOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden md:inline">Biblioteca de Medios</span>
            <span className="md:hidden">Catálogo</span>
          </button>
        )}

        {onOpenChat && (
          <button
            onClick={onOpenChat}
            className="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full transition-all shadow-2xs cursor-pointer"
            title="Abrir Asesoría Virtual con IA"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Asesor IA</span>
          </button>
        )}

        <div className="h-4 w-px bg-slate-300/60 hidden sm:block" />

        <input
          type="text"
          value={designName}
          onChange={(e) => setDesignName(e.target.value)}
          className="text-xs font-semibold text-slate-900 bg-transparent hover:bg-white/60 focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded-lg px-2.5 py-1 outline-none transition-all w-40 md:w-48 truncate hidden sm:block"
          title="Editar nombre del proyecto"
        />
      </div>

      {/* Center section: Floating Pill for View Modes & History */}
      <div className="flex items-center space-x-1.5 bg-white border border-slate-200/80 p-1 rounded-full shadow-2xs">
        {/* 2D / 3D Mode Switcher */}
        <button
          onClick={onToggleViewMode}
          className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded-full font-semibold transition-all ${
            viewMode === '3d'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span>{viewMode === '3d' ? 'Vista 3D' : 'Cambiar a 3D'}</span>
        </button>

        <div className="h-4 w-px bg-slate-200 mx-1" />

        <button
          onClick={undo}
          disabled={!canUndo}
          className="p-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
          title="Deshacer (Ctrl+Z)"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={redo}
          disabled={!canRedo}
          className="p-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
          title="Rehacer (Ctrl+Shift+Z)"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>

        {viewMode === '2d' && (
          <>
            <div className="h-4 w-px bg-slate-200 mx-1" />

            <button
              onClick={toggleBleed}
              className={`px-2.5 py-1 text-[11px] rounded-full font-medium transition-all ${
                showBleed
                  ? 'bg-amber-50 text-amber-900 border border-amber-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Sangrado
            </button>

            <button
              onClick={toggleSafeArea}
              className={`px-2.5 py-1 text-[11px] rounded-full font-medium transition-all ${
                showSafeArea
                  ? 'bg-blue-50 text-blue-900 border border-blue-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Área Segura
            </button>

            <div className="h-4 w-px bg-slate-200 mx-1" />

            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded-full font-medium transition-all ${
                previewMode
                  ? 'bg-slate-950 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {previewMode ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-blue-400" />
                  <span>Editor</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>Vista Previa</span>
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* Right section: Direct WhatsApp Action */}
      <div className="flex items-center space-x-2 shrink-0">
        <button
          onClick={handleSendWhatsApp}
          className="flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-full transition-all shadow-sm cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 fill-white shrink-0" />
          <span className="hidden sm:inline">Enviar Pedido por WhatsApp</span>
          <span className="sm:hidden">WhatsApp</span>
        </button>
      </div>
    </header>
  );
};
