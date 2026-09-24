import React, { useState, useEffect } from 'react';
import { X, Upload, Check, AlertCircle } from 'lucide-react';
import { VendorProduct, Gender } from '../../types';

interface AddEditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: VendorProduct | null;
  onSaveProduct: (product: VendorProduct) => void;
}

const standardSizes = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'];

export const AddEditProductModal: React.FC<AddEditProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaveProduct
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Gender>('boys');
  const [sku, setSku] = useState('');
  const [fabric, setFabric] = useState('');
  const [gsm, setGsm] = useState<number>(220);
  const [price, setPrice] = useState<number>(899);
  const [costPrice, setCostPrice] = useState<number>(380);
  const [tag, setTag] = useState('100% Organic');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['2-3Y', '4-5Y', '6-7Y', '8-9Y']);
  const [sizeStock, setSizeStock] = useState<Record<string, number>>({
    '2-3Y': 25,
    '4-5Y': 35,
    '6-7Y': 20,
    '8-9Y': 15,
    '10-12Y': 10
  });

  useEffect(() => {
    if (productToEdit) {
      setTitle(productToEdit.title);
      setCategory(productToEdit.category);
      setSku(productToEdit.sku);
      setFabric(productToEdit.fabric);
      setGsm(productToEdit.gsm);
      setPrice(productToEdit.price);
      setCostPrice(productToEdit.costPrice);
      setTag(productToEdit.tag);
      setDescription(productToEdit.description);
      setImage(productToEdit.image);
      setSelectedSizes(productToEdit.sizes);
      setSizeStock(productToEdit.sizeStock || {});
    } else {
      // Default new product values
      const rndSku = `XAP-${category === 'boys' ? 'B' : 'G'}${Math.floor(10 + Math.random() * 89)}-ORG`;
      setTitle('');
      setCategory('boys');
      setSku(rndSku);
      setFabric('100% Pure Combed Cotton Single Jersey');
      setGsm(200);
      setPrice(799);
      setCostPrice(320);
      setTag('New Arrival');
      setDescription('Precision tailored at Tiruppur mills with certified combed organic yarn.');
      setImage('https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop');
      setSelectedSizes(['2-3Y', '4-5Y', '6-7Y', '8-9Y']);
      setSizeStock({ '2-3Y': 25, '4-5Y': 35, '6-7Y': 20, '8-9Y': 15, '10-12Y': 10 });
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const toggleSize = (s: string) => {
    if (selectedSizes.includes(s)) {
      setSelectedSizes(selectedSizes.filter(x => x !== s));
    } else {
      setSelectedSizes([...selectedSizes, s]);
      if (!sizeStock[s]) {
        setSizeStock(prev => ({ ...prev, [s]: 15 }));
      }
    }
  };

  const updateStockForSize = (s: string, val: number) => {
    setSizeStock(prev => ({ ...prev, [s]: Math.max(0, val) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !sku.trim()) return;

    const totalStock = selectedSizes.reduce((acc, s) => acc + (sizeStock[s] || 0), 0);

    const updatedProduct: VendorProduct = {
      id: productToEdit ? productToEdit.id : `prod-${Date.now()}`,
      title: title.trim(),
      category,
      genderLabel: category === 'boys' ? 'Boys' : 'Girls',
      price: Number(price),
      originalPrice: Math.round(Number(price) * 1.35),
      sizes: selectedSizes,
      tag: tag.trim() || 'Organic Cotton',
      rating: productToEdit?.rating || 4.8,
      reviewsCount: productToEdit?.reviewsCount || 12,
      image: image.trim() || 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop',
      description: description.trim(),
      sku: sku.trim().toUpperCase(),
      costPrice: Number(costPrice),
      fabric: fabric.trim() || 'Combed Cotton',
      gsm: Number(gsm) || 200,
      stockTotal: totalStock,
      sizeStock,
      status: productToEdit ? productToEdit.status : 'active',
      unitsSold: productToEdit?.unitsSold || 0,
      batchNumber: productToEdit?.batchNumber || `TP-BATCH-2026-${Math.floor(100 + Math.random() * 899)}`,
      createdAt: productToEdit?.createdAt || new Date().toISOString().split('T')[0],
    };

    onSaveProduct(updatedProduct);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Slide-over Container */}
      <div className="relative w-full max-w-xl bg-white shadow-2xl h-full flex flex-col z-10 animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {productToEdit ? 'Edit Garment Specification' : 'Add New Tiruppur Style'}
            </h2>
            <p className="text-xs text-slate-500">
              Configure product details, fabric composition, and size stock distribution
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          
          {/* Title & SKU */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Style Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Linen Blend Cuban Collar Shirt"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Batch SKU *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="XAP-B01-LNN"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-mono font-bold uppercase text-slate-900"
              />
            </div>
          </div>

          {/* Category & Tag */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Target Gender
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Gender)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
              >
                <option value="boys">Boys Collection</option>
                <option value="girls">Girls Collection</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Highlight Badge Tag
              </label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g. 100% Organic, Bestseller"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
              />
            </div>
          </div>

          {/* Fabric Composition & GSM (Tiruppur Specific) */}
          <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-2xl space-y-3">
            <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
              Fabric & Textile Specifications
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 text-[10px] uppercase mb-1">
                  Yarn & Weave Details
                </label>
                <input
                  type="text"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  placeholder="e.g. 240 GSM Linen Blend & Coconut Shell Buttons"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 text-[10px] uppercase mb-1">
                  GSM Weight
                </label>
                <input
                  type="number"
                  value={gsm}
                  onChange={(e) => setGsm(Number(e.target.value))}
                  placeholder="180 - 320"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Pricing: MRP vs Partner Cost */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Selling Price / MRP (₹)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Mill Partner Cost Price (₹)
              </label>
              <input
                type="number"
                value={costPrice}
                onChange={(e) => setCostPrice(Number(e.target.value))}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
              />
            </div>
          </div>

          {/* Sizes and Size-Wise Stock Matrix */}
          <div className="space-y-3">
            <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
              Available Sizes & Inventory Breakdown
            </label>

            <div className="grid grid-cols-5 gap-2">
              {standardSizes.map((s) => {
                const isSelected = selectedSizes.includes(s);
                return (
                  <div
                    key={s}
                    className={`p-2.5 rounded-xl border transition-all text-center ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50'
                        : 'border-slate-200 bg-slate-50 opacity-60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSize(s)}
                      className="font-mono font-bold text-xs block w-full mb-1"
                    >
                      {s}
                    </button>
                    {isSelected ? (
                      <input
                        type="number"
                        min="0"
                        value={sizeStock[s] || 0}
                        onChange={(e) => updateStockForSize(s, Number(e.target.value))}
                        className="w-full p-1 bg-white border border-slate-300 rounded font-mono text-center text-xs font-bold text-slate-900"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-400">Disabled</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Image URL & Preview */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
              Apparel Image URL
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800"
              />
              {image && (
                <img
                  src={image}
                  alt="Preview"
                  className="w-12 h-14 object-cover object-top rounded-lg border border-slate-200 shrink-0"
                />
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Garment Narrative & Washing Note
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe comfort, breathability, and finishing..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
            />
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Check size={14} />
              <span>{productToEdit ? 'Save Changes' : 'Publish Style'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
