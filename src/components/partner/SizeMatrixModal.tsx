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
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-none shadow-none border border-[#E5E5E5] overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-[#E5E5E5] bg-[#F4F4F4] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-[#F4F4F4] text-[#FD4900] flex items-center justify-center shrink-0">
              <Layers size={20} />
            </div>
            <div>
              <h3 className="font-bold text-black text-sm">Size Inventory Matrix</h3>
              <p className="text-xs text-[#5A5A5A] font-mono">
                {product.sku} &bull; Tiruppur Central Unit #1
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8E8E8E] hover:text-[#5A5A5A] rounded-none hover:bg-slate-200/60 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Product Quick Info Card */}
        <div className="p-5 border-b border-[#E5E5E5] flex items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={product.image}
              alt={product.title}
              className="w-12 h-14 object-cover object-top rounded-none border border-[#E5E5E5] shrink-0"
            />
            <div className="min-w-0">
              <p className="font-bold text-xs text-black truncate">{product.title}</p>
              <p className="text-[11px] text-[#5A5A5A] font-mono mt-0.5">{product.fabric} &bull; {product.gsm} GSM</p>
              <span className="text-[10px] text-[#FD4900] font-semibold bg-[#F4F4F4] px-2 py-0.5 rounded-full inline-block mt-1">
                {product.genderLabel}
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs text-[#8E8E8E] block">Total Batch Stock</span>
            <span className="font-mono text-xl font-bold text-black">{totalPieces} pcs</span>
          </div>
        </div>

        {/* Matrix Grid */}
        <div className="p-5 space-y-3.5 max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between text-xs text-[#5A5A5A] mb-1">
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
                  className={`p-3 rounded-none border transition-all flex items-center justify-between gap-3 ${
                    isOut
                      ? 'border-rose-200 bg-rose-50/40'
                      : isLow
                      ? 'border-amber-200 bg-amber-50/40'
                      : 'border-[#E5E5E5] bg-[#F4F4F4]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-14 font-mono font-bold text-black text-sm bg-white py-1 px-2 rounded-none border border-[#E5E5E5] text-center">
                      {size}
                    </span>
                    <div>
                      <span className={`text-xs font-mono font-bold ${
                        isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-black'
                      }`}>
                        {qty} pieces
                      </span>
                      <p className="text-[10px] text-[#8E8E8E]">
                        {isOut ? 'Out of Stock' : isLow ? 'Running Low' : 'Optimal'}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjust(size, -5)}
                      className="px-2 py-1 bg-white hover:bg-[#F4F4F4] border border-[#E5E5E5] rounded-none text-[10px] font-mono font-bold text-[#5A5A5A]"
                      title="-5 pieces"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjust(size, -1)}
                      className="p-1 bg-white hover:bg-[#F4F4F4] border border-[#E5E5E5] rounded-none text-[#5A5A5A]"
                      title="-1 piece"
                    >
                      <Minus size={13} />
                    </button>

                    <input
                      type="number"
                      min="0"
                      value={qty}
                      onChange={(e) => handleDirectChange(size, Number(e.target.value))}
                      className="w-14 py-1 text-center font-mono font-bold text-xs bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-black"
                    />

                    <button
                      type="button"
                      onClick={() => handleAdjust(size, 1)}
                      className="p-1 bg-white hover:bg-[#F4F4F4] border border-[#E5E5E5] rounded-none text-[#5A5A5A]"
                      title="+1 piece"
                    >
                      <Plus size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjust(size, 5)}
                      className="px-2 py-1 bg-white hover:bg-[#F4F4F4] border border-[#E5E5E5] rounded-none text-[10px] font-mono font-bold text-[#5A5A5A]"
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
          <div className="pt-2 flex items-center justify-between text-xs text-[#5A5A5A]">
            <span className="text-[11px] text-[#8E8E8E]">Bulk mill refill:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickRestockAll(10)}
                className="px-2.5 py-1 bg-[#F4F4F4] hover:bg-slate-200 rounded-none text-[#5A5A5A] font-semibold"
              >
                +10 each
              </button>
              <button
                type="button"
                onClick={() => handleQuickRestockAll(25)}
                className="px-2.5 py-1 bg-[#F4F4F4] hover:bg-[#F4F4F4] text-[#FD4900] rounded-none font-semibold"
              >
                +25 each
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F4F4F4] border-t border-[#E5E5E5] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-[#F4F4F4] border border-[#E5E5E5] text-[#5A5A5A] text-xs font-semibold rounded-none"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold rounded-none shadow-none transition-colors flex items-center gap-1.5"
          >
            <Check size={14} />
            <span>Update Size Stock</span>
          </button>
        </div>

      </div>
    </div>
  );
};
