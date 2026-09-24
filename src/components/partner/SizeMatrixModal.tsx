import React, { useState, useEffect } from 'react';
import { X, Layers, Plus, Minus, Check, RefreshCw, AlertTriangle } from 'lucide-react';
import { VendorProduct } from '../../types';

interface SizeMatrixModalProps {
  product: VendorProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveSizeStock: (productId: string, updatedSizes: Record<string, number>) => void;
}

export const SizeMatrixModal: React.FC<SizeMatrixModalProps> = ({
  product,
  isOpen,
  onClose,
  onSaveSizeStock
}) => {
  const [localStock, setLocalStock] = useState<Record<string, number>>({});

  useEffect(() => {
    if (product && product.sizeStock) {
      setLocalStock({ ...product.sizeStock });
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleAdjust = (size: string, delta: number) => {
    setLocalStock(prev => {
      const current = prev[size] || 0;
      return { ...prev, [size]: Math.max(0, current + delta) };
    });
  };

  const handleDirectChange = (size: string, val: number) => {
    setLocalStock(prev => ({
      ...prev,
      [size]: Math.max(0, val)
    }));
  };

  const handleQuickRestockAll = (amount: number) => {
    setLocalStock(prev => {
      const next = { ...prev };
      product.sizes.forEach(s => {
        next[s] = (next[s] || 0) + amount;
      });
      return next;
    });
  };

  const handleSave = () => {
    onSaveSizeStock(product.id, localStock);
    onClose();
  };

  const totalPieces = Object.values(localStock).reduce((acc, n) => acc + (n || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Layers size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Size Inventory Matrix</h3>
              <p className="text-xs text-slate-500 font-mono">
                {product.sku} &bull; Tiruppur Central Unit #1
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Product Quick Info Card */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={product.image}
              alt={product.title}
              className="w-12 h-14 object-cover object-top rounded-xl border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-bold text-xs text-slate-900 truncate">{product.title}</p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">{product.fabric} &bull; {product.gsm} GSM</p>
              <span className="text-[10px] text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full inline-block mt-1">
                {product.genderLabel}
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs text-slate-400 block">Total Batch Stock</span>
            <span className="font-mono text-xl font-bold text-slate-900">{totalPieces} pcs</span>
          </div>
        </div>

        {/* Matrix Grid */}
        <div className="p-5 space-y-3.5 max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Size Variation</span>
            <span>Pieces In Hub &amp; Restock</span>
          </div>

          <div className="space-y-2.5">
            {product.sizes.map((size) => {
              const qty = localStock[size] || 0;
              const isOut = qty === 0;
              const isLow = qty > 0 && qty < 10;

              return (
                <div
                  key={size}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isOut
                      ? 'border-rose-200 bg-rose-50/40'
                      : isLow
                      ? 'border-amber-200 bg-amber-50/40'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-14 font-mono font-bold text-slate-900 text-sm bg-white py-1 px-2 rounded-lg border border-slate-200 text-center">
                      {size}
                    </span>
                    <div>
                      <span className={`text-xs font-mono font-bold ${
                        isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-emerald-700'
                      }`}>
                        {qty} pieces
                      </span>
                      <p className="text-[10px] text-slate-400">
                        {isOut ? 'Out of Stock' : isLow ? 'Running Low' : 'Optimal'}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjust(size, -5)}
                      className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-mono font-bold text-slate-600"
                      title="-5 pieces"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjust(size, -1)}
                      className="p-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700"
                      title="-1 piece"
                    >
                      <Minus size={13} />
                    </button>

                    <input
                      type="number"
                      min="0"
                      value={qty}
                      onChange={(e) => handleDirectChange(size, Number(e.target.value))}
                      className="w-14 py-1 text-center font-mono font-bold text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                    />

                    <button
                      type="button"
                      onClick={() => handleAdjust(size, 1)}
                      className="p-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700"
                      title="+1 piece"
                    >
                      <Plus size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjust(size, 5)}
                      className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-mono font-bold text-slate-600"
                      title="+5 pieces"
                    >
                      +5
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Bulk Batch Action */}
          <div className="pt-2 flex items-center justify-between text-xs text-slate-600">
            <span className="text-[11px] text-slate-400">Bulk mill refill:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickRestockAll(10)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-semibold"
              >
                +10 each
              </button>
              <button
                type="button"
                onClick={() => handleQuickRestockAll(25)}
                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-semibold"
              >
                +25 each
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Check size={14} />
            <span>Update Size Stock</span>
          </button>
        </div>

      </div>
    </div>
  );
};
