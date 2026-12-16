import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Layers, MessageCircle, Ruler, Minimize2 } from 'lucide-react';
import { useProductStore } from '../../stores/useProductStore';
import { getProductById } from '../../products/productDefinitions';

interface QuoteSummaryCardProps {
  onRequestQuote: () => void;
}

export const QuoteSummaryCard: React.FC<QuoteSummaryCardProps> = ({
  onRequestQuote,
}) => {
  const { configuration } = useProductStore();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const productDef = getProductById(configuration.productId);
  const materialDef = productDef.materials.find(
    (m) => m.id === configuration.materialId
  );
  const printDef = productDef.printMethods.find(
    (p) => p.id === configuration.printMethodId
  );
  const finishDef = productDef.finishes.find(
    (f) => f.id === configuration.finishId
  );
  const structureDef = productDef.structures.find(
    (s) => s.id === configuration.structureId
  );

  const areaM2 = ((configuration.widthCm * configuration.heightCm) / 10000).toFixed(2);

  const shapeNameMap: Record<string, string> = {
    rectangular: 'Rectangular',
    circular: 'Redondo / Circular',
    ovalado: 'Ovalado',
    escudo: 'Forma Escudo / Badge',
    troquelado: 'Troquelado / Libre',
    'letra-corporea': 'Letra Corpórea',
    'plancha-stickers': 'Plancha de Stickers',
  };

  // When completely minimized down, render a slim non-intrusive floating pill at the bottom
  if (isMinimized) {
    return (
      <div className="hidden md:block fixed bottom-3 left-[305px] z-30 transition-all duration-300">
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center space-x-2 bg-slate-900/90 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl shadow-lg border border-slate-700/80 backdrop-blur-md cursor-pointer hover:border-emerald-500/50 transition-all group"
          title="Ver especificaciones del pedido"
        >
          <Layers className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold tracking-wide">
            Especificaciones del Pedido
          </span>
          <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
            Cotizar
          </span>
          <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
        </button>
      </div>
    );
  }

  return (
    <div className="hidden md:block fixed bottom-4 left-[305px] z-30 w-80 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden select-none transition-all duration-300">
      {/* Header bar (Click to toggle detailed breakdown or minimize) */}
      <div className="p-3 bg-slate-900 text-white flex items-center justify-between transition-colors">
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center space-x-2 cursor-pointer flex-1"
          title="Ver detalles adicionales"
        >
          <Layers className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold tracking-wide">
            Especificaciones del Pedido
          </span>
          <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
            Cotizar
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
            title={isExpanded ? 'Ocultar detalles' : 'Ver más detalles'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
            title="Minimizar por debajo de la pantalla"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main summary view */}
      <div className="p-3 space-y-2 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Producto</span>
          <span className="font-medium text-slate-900 truncate max-w-[180px]">{productDef.name}</span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span className="flex items-center space-x-1">
            <Ruler className="w-3 h-3 text-slate-400" />
            <span>Medida</span>
          </span>
          <span className="font-medium text-slate-900">
            {configuration.widthCm} × {configuration.heightCm} cm ({areaM2} m²)
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Material</span>
          <span className="font-medium text-slate-900 truncate max-w-[180px]">
            {materialDef?.name || 'Estándar'} {materialDef?.thickness ? `(${materialDef.thickness})` : ''}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Cantidad</span>
          <span className="font-semibold text-slate-900">
            {configuration.quantity} {configuration.quantity > 1 ? 'unidades' : 'unidad'}
          </span>
        </div>

        {/* Detailed Breakdown Accordion */}
        {isExpanded && (
          <div className="pt-2 mt-2 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg">
            <div className="flex justify-between">
              <span>Forma</span>
              <span className="font-medium text-slate-900">
                {shapeNameMap[configuration.shape || 'rectangular'] || 'Rectangular'}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Impresión</span>
              <span className="font-medium text-slate-900 truncate max-w-[170px]">
                {printDef?.name || 'Estándar'}
              </span>
            </div>

            {finishDef && finishDef.id !== 'sin-terminacion' && (
              <div className="flex justify-between">
                <span>Terminación</span>
                <span className="font-medium text-slate-900 truncate max-w-[170px]">
                  {finishDef.name}
                </span>
              </div>
            )}

            {structureDef && structureDef.id !== 'ninguna' && (
              <div className="flex justify-between">
                <span>Estructura</span>
                <span className="font-medium text-slate-900 truncate max-w-[170px]">
                  {structureDef.name}
                </span>
              </div>
            )}

            <div className="pt-1.5 text-[10px] text-slate-500 italic border-t border-slate-200">
              * El costo exacto de producción e instalación será cotizado por el local.
            </div>
          </div>
        )}

        <button
          onClick={onRequestQuote}
          className="w-full mt-2 flex items-center justify-center space-x-1.5 py-2 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg transition-all shadow-xs cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5 fill-white" />
          <span>Enviar Pedido por WhatsApp</span>
        </button>

        <button
          onClick={() => setIsMinimized(true)}
          className="w-full text-center text-[10px] text-slate-400 hover:text-slate-600 pt-1 cursor-pointer transition-colors"
        >
          ▾ Ocultar / Minimizar abajo
        </button>
      </div>
    </div>
  );
};
