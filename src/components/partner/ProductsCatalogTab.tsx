import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Edit3, 
  Layers, 
  Copy, 
  Trash2, 
  Plus, 
  Download, 
  Check, 
  AlertTriangle, 
  XCircle,
  MoreVertical,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { VendorProduct, ProductStatus } from '../../types';

interface ProductsCatalogTabProps {
  products: VendorProduct[];
  onUpdateProduct: (product: VendorProduct) => void;
  onDeleteProduct: (productId: string) => void;
  onOpenEditProduct: (product: VendorProduct) => void;
  onOpenAddProduct: () => void;
  onOpenSizeMatrix: (product: VendorProduct) => void;
}

export const ProductsCatalogTab: React.FC<ProductsCatalogTabProps> = ({
  products,
  onUpdateProduct,
  onDeleteProduct,
  onOpenEditProduct,
  onOpenAddProduct,
  onOpenSizeMatrix
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'low_stock' | 'out_of_stock' | 'drafts'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'boys' | 'girls'>('all');
  const [searchLocal, setSearchLocal] = useState('');
  const [sortBy, setSortBy] = useState<'stock-asc' | 'stock-desc' | 'sold-desc' | 'price-desc'>('sold-desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Inline Quick Stock Edit
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState<number>(0);

  // Tab counts
  const countAll = products.length;
  const countLowStock = products.filter(p => p.stockTotal > 0 && p.stockTotal < 20).length;
  const countOutOfStock = products.filter(p => p.stockTotal === 0).length;
  const countDrafts = products.filter(p => p.status === 'draft').length;

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Status Tab filter
    if (filterTab === 'low_stock') {
      list = list.filter(p => p.stockTotal > 0 && p.stockTotal < 20);
    } else if (filterTab === 'out_of_stock') {
      list = list.filter(p => p.stockTotal === 0);
    } else if (filterTab === 'drafts') {
      list = list.filter(p => p.status === 'draft');
    }

    // Category filter
    if (categoryFilter !== 'all') {
      list = list.filter(p => p.category === categoryFilter);
    }

    // Search query
    if (searchLocal.trim()) {
      const q = searchLocal.toLowerCase().trim();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === 'stock-asc') {
      list.sort((a, b) => a.stockTotal - b.stockTotal);
    } else if (sortBy === 'stock-desc') {
      list.sort((a, b) => b.stockTotal - a.stockTotal);
    } else if (sortBy === 'sold-desc') {
      list.sort((a, b) => b.unitsSold - a.unitsSold);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, filterTab, categoryFilter, searchLocal, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  // Bulk Selection
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedProducts.map(p => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Status toggle
  const toggleProductStatus = (product: VendorProduct) => {
    const nextStatus: ProductStatus = product.status === 'active' ? 'draft' : 'active';
    onUpdateProduct({ ...product, status: nextStatus });
  };

  // Inline Quick Stock
  const startEditingStock = (product: VendorProduct) => {
    setEditingStockId(product.id);
    setTempStockValue(product.stockTotal);
  };

  const saveInlineStock = (product: VendorProduct) => {
    const val = Math.max(0, Number(tempStockValue) || 0);
    // Distribute stock proportionally or evenly
    const sizeCount = product.sizes.length || 1;
    const perSize = Math.floor(val / sizeCount);
    const remainder = val % sizeCount;
    
    const updatedSizeStock: Record<string, number> = {};
    product.sizes.forEach((s, idx) => {
      updatedSizeStock[s] = perSize + (idx === 0 ? remainder : 0);
    });

    onUpdateProduct({
      ...product,
      stockTotal: val,
      sizeStock: updatedSizeStock
    });
    setEditingStockId(null);
  };

  const handleDuplicateProduct = (product: VendorProduct) => {
    const newProduct: VendorProduct = {
      ...product,
      id: `copy-${Date.now()}`,
      title: `${product.title} (Copy)`,
      sku: `${product.sku}-CP`,
      unitsSold: 0,
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0]
    };
    onUpdateProduct(newProduct);
  };

  const exportCSV = () => {
    const headers = ['SKU', 'Title', 'Category', 'Fabric', 'GSM', 'Cost Price', 'Selling Price', 'Stock', 'Units Sold', 'Status'];
    const rows = filteredProducts.map(p => [
      p.sku,
      `"${p.title.replace(/"/g, '""')}"`,
      p.genderLabel,
      `"${p.fabric.replace(/"/g, '""')}"`,
      p.gsm,
      p.costPrice,
      p.price,
      p.stockTotal,
      p.unitsSold,
      p.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `xapic_catalog_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      
      {/* Quick Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => { setFilterTab('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterTab === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            All Products ({countAll})
          </button>

          <button
            onClick={() => { setFilterTab('low_stock'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterTab === 'low_stock'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <AlertTriangle size={13} className={filterTab === 'low_stock' ? 'text-white' : 'text-amber-500'} />
            <span>Low Stock ({countLowStock})</span>
          </button>

          <button
            onClick={() => { setFilterTab('out_of_stock'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterTab === 'out_of_stock'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <XCircle size={13} className={filterTab === 'out_of_stock' ? 'text-white' : 'text-rose-500'} />
            <span>Out of Stock ({countOutOfStock})</span>
          </button>

          <button
            onClick={() => { setFilterTab('drafts'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterTab === 'drafts'
                ? 'bg-slate-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Drafts ({countDrafts})
          </button>
        </div>

        {/* Action: Export CSV + Add Product */}
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shadow-2xs"
            title="Download CSV Catalog Sheet"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onOpenAddProduct}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <Plus size={14} />
            <span>Add Style</span>
          </button>
        </div>
      </div>

      {/* Secondary Filter & Bulk Controls */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        
        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-60">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search style, SKU, fabric..."
              value={searchLocal}
              onChange={(e) => { setSearchLocal(e.target.value); setCurrentPage(1); }}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-800"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-xs font-medium">
            <button
              onClick={() => { setCategoryFilter('all'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                categoryFilter === 'all' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => { setCategoryFilter('boys'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                categoryFilter === 'boys' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600'
              }`}
            >
              Boys (15)
            </button>
            <button
              onClick={() => { setCategoryFilter('girls'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                categoryFilter === 'girls' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600'
              }`}
            >
              Girls (15)
            </button>
          </div>
        </div>

        {/* Sort Selector & Results Count */}
        <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
          {selectedIds.length > 0 && (
            <span className="text-indigo-600 font-semibold">
              {selectedIds.length} styles selected
            </span>
          )}

          <div className="flex items-center gap-1.5 text-slate-500">
            <span className="whitespace-nowrap">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-medium focus:outline-none cursor-pointer"
            >
              <option value="sold-desc">Units Sold (High to Low)</option>
              <option value="stock-asc">Stock Level (Lowest First)</option>
              <option value="stock-desc">Stock Level (Highest First)</option>
              <option value="price-desc">Selling Price (High to Low)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Main SaaS Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === paginatedProducts.length && paginatedProducts.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-3">Garment Style</th>
                <th className="py-3.5 px-3">SKU & Batch</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3">Fabric & GSM</th>
                <th className="py-3.5 px-3 text-center">Tiruppur Hub Stock</th>
                <th className="py-3.5 px-3">Cost / Selling (Margin)</th>
                <th className="py-3.5 px-3 text-right">Units Sold</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-700 text-sm">No styles match current filter criteria</p>
                    <p className="text-xs text-slate-500 mt-1">Try resetting search keywords or category filters.</p>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  const marginPercent = Math.round(((item.price - item.costPrice) / item.price) * 100);
                  const isLow = item.stockTotal > 0 && item.stockTotal < 20;
                  const isOut = item.stockTotal === 0;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isSelected ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(item.id)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>

                      {/* Image & Style Title */}
                      <td className="py-3.5 px-3 min-w-[220px]">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-10 h-13 object-cover object-top rounded-lg border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate" title={item.title}>
                              {item.title}
                            </p>
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium">
                              {item.tag}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU & Batch */}
                      <td className="py-3.5 px-3 font-mono text-slate-600">
                        <span className="font-bold text-slate-800">{item.sku}</span>
                        <p className="text-[10px] text-slate-400">{item.batchNumber}</p>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-3">
                        <span className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          item.category === 'boys'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-pink-50 text-pink-700'
                        }`}>
                          {item.genderLabel}
                        </span>
                      </td>

                      {/* Fabric & GSM */}
                      <td className="py-3.5 px-3 max-w-[180px]">
                        <p className="text-slate-800 truncate font-medium">{item.fabric}</p>
                        <span className="text-[10px] text-indigo-700 bg-indigo-50 font-mono px-1.5 py-0.5 rounded font-semibold">
                          {item.gsm} GSM
                        </span>
                      </td>

                      {/* Stock Level with Inline Quick-Edit & Size Matrix */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          
                          {/* Stock Counter / Inline editor */}
                          {editingStockId === item.id ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={tempStockValue}
                                onChange={(e) => setTempStockValue(Number(e.target.value))}
                                className="w-16 px-1.5 py-0.5 text-xs border border-indigo-500 rounded font-mono font-bold text-center"
                                autoFocus
                              />
                              <button
                                onClick={() => saveInlineStock(item)}
                                className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                                title="Save Stock"
                              >
                                <Check size={12} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditingStock(item)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold transition-all ${
                                isOut
                                  ? 'bg-rose-100 text-rose-800 hover:ring-2 hover:ring-rose-400'
                                  : isLow
                                  ? 'bg-amber-100 text-amber-800 hover:ring-2 hover:ring-amber-400'
                                  : 'bg-emerald-100 text-emerald-800 hover:ring-2 hover:ring-emerald-400'
                              }`}
                              title="Click to inline-edit stock"
                            >
                              <span>{item.stockTotal} pcs</span>
                              <span className="text-[9px] font-normal underline">edit</span>
                            </button>
                          )}

                          {/* Size Matrix Trigger */}
                          <button
                            onClick={() => onOpenSizeMatrix(item)}
                            className="text-[10px] text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 font-medium hover:underline"
                          >
                            <Layers size={10} />
                            <span>Size Matrix</span>
                          </button>
                        </div>
                      </td>

                      {/* Cost / Selling / Margin */}
                      <td className="py-3.5 px-3 font-mono">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-slate-900">₹{item.price}</span>
                          <span className="text-[10px] text-slate-400">/ ₹{item.costPrice}</span>
                        </div>
                        <span className="text-[10px] text-emerald-700 font-bold">
                          {marginPercent}% Margin
                        </span>
                      </td>

                      {/* Units Sold */}
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-800">
                        {item.unitsSold}
                      </td>

                      {/* Status Toggle (Active / Draft) */}
                      <td className="py-3.5 px-3 text-center">
                        <button
                          onClick={() => toggleProductStatus(item)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                            item.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {item.status === 'active' ? 'Active' : 'Draft'}
                        </button>
                      </td>

                      {/* Action Menu */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenEditProduct(item)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Edit Style Details"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDuplicateProduct(item)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Duplicate Style"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove style "${item.title}" from partner hub?`)) {
                                onDeleteProduct(item.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-3.5 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <strong className="text-slate-900">{Math.min(filteredProducts.length, (currentPage - 1) * itemsPerPage + 1)}</strong> to{' '}
            <strong className="text-slate-900">{Math.min(filteredProducts.length, currentPage * itemsPerPage)}</strong> of{' '}
            <strong className="text-slate-900">{filteredProducts.length}</strong> styles
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono font-semibold px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
