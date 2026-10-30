import React, { useState, useMemo } from 'react';
import { 
  IndianRupee, 
  TrendingUp, 
  RotateCcw, 
  Package, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Eye, 
  Calendar, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  Download,
  Building2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { VendorProduct, VendorOrder, Gender } from '../../types';
import { MAIN_CATEGORY_TABS, SUBCATEGORIES_BY_GENDER, getProductSubcategory } from '../../data/categories';
import { calculateProductFinancials, ProductFinancialSummary } from '../../utils/productFinancials';

interface ProductProfitAnalyticsTabProps {
  products: VendorProduct[];
  orders: VendorOrder[];
  onOpenProductDetail: (product: VendorProduct) => void;
}

export const ProductProfitAnalyticsTab: React.FC<ProductProfitAnalyticsTabProps> = ({
  products,
  orders,
  onOpenProductDetail
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'boys' | 'girls'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'profit-desc' | 'sold-desc' | 'returns-desc' | 'stock-desc' | 'margin-desc'>('profit-desc');

  // Calculate financials for all products
  const productFinancialsList: ProductFinancialSummary[] = useMemo(() => {
    return products.map((p) => calculateProductFinancials(p, orders));
  }, [products, orders]);

  // Filter & Sort
  const filteredFinancials = useMemo(() => {
    let list = productFinancialsList;

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Subcategory filter
    if (selectedSubcategory !== 'all') {
      list = list.filter((p) => p.subcategory === selectedSubcategory);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
      );
    }

    // Sort
    return [...list].sort((a, b) => {
      if (sortBy === 'profit-desc') return b.netProfit - a.netProfit;
      if (sortBy === 'sold-desc') return b.unitsSold - a.unitsSold;
      if (sortBy === 'returns-desc') return b.unitsReturned - a.unitsReturned;
      if (sortBy === 'stock-desc') return b.currentStock - a.currentStock;
      if (sortBy === 'margin-desc') return b.unitMarginPercent - a.unitMarginPercent;
      return 0;
    });
  }, [productFinancialsList, selectedCategory, selectedSubcategory, searchQuery, sortBy]);

  // Aggregated totals for the selected category & section
  const totals = useMemo(() => {
    const totalRevenue = filteredFinancials.reduce((acc, p) => acc + p.grossRevenue, 0);
    const totalProfit = filteredFinancials.reduce((acc, p) => acc + p.netProfit, 0);
    const totalSold = filteredFinancials.reduce((acc, p) => acc + p.unitsSold, 0);
    const totalReturns = filteredFinancials.reduce((acc, p) => acc + p.unitsReturned, 0);
    const totalStock = filteredFinancials.reduce((acc, p) => acc + p.currentStock, 0);
    const totalInventoryValue = filteredFinancials.reduce((acc, p) => acc + p.inventoryCostValue, 0);
    const overallMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;
    const overallReturnRate = totalSold > 0 ? Number(((totalReturns / totalSold) * 100).toFixed(1)) : 0;

    return {
      totalRevenue,
      totalProfit,
      totalSold,
      totalReturns,
      totalStock,
      totalInventoryValue,
      overallMargin,
      overallReturnRate,
      productCount: filteredFinancials.length
    };
  }, [filteredFinancials]);

  // Export CSV of this category's financials
  const exportCategoryCSV = () => {
    const headers = [
      'Product Title',
      'SKU',
      'Category',
      'Section',
      'Selling Price',
      'Cost Price',
      'Margin Per Pc',
      'Margin %',
      'Units Sold',
      'Gross Revenue',
      'Units Returned',
      'Return Rate %',
      'Total Refunds',
      'Net Profit',
      'Stock Pieces',
      'Inventory Cost Value'
    ];

    const rows = filteredFinancials.map((p) => [
      `"${p.title.replace(/"/g, '""')}"`,
      p.sku,
      p.category,
      p.subcategory,
      p.sellingPrice,
      p.costPrice,
      p.unitMargin,
      `${p.unitMarginPercent}%`,
      p.unitsSold,
      p.grossRevenue,
      p.unitsReturned,
      `${p.returnRatePercent}%`,
      p.totalRefunds,
      p.netProfit,
      p.currentStock,
      p.inventoryCostValue
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `xapic_${selectedCategory}_${selectedSubcategory}_profit_ledger.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* ================= TOP HEADER BANNER ================= */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700">
              <IndianRupee className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Product Sales, Returns & Profit Ledger
              </h2>
              <p className="text-xs text-slate-500">
                Explore individual garment sales dates, customer return logs, realized mill profit, and inventory valuation across every category.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={exportCategoryCSV}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start md:self-center"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Financial Ledger CSV</span>
        </button>
      </div>

      {/* ================= CATEGORY & SUBCATEGORY SELECTOR ================= */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        
        {/* Main Category Tabs (All / Boys / Girls) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mr-1">
              Select Category:
            </span>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => { setSelectedCategory('all'); setSelectedSubcategory('all'); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Categories (Common)
              </button>
              <button
                onClick={() => { setSelectedCategory('boys'); setSelectedSubcategory('all'); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'boys'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Boys Squad ({productFinancialsList.filter((p) => p.category === 'boys').length})
              </button>
              <button
                onClick={() => { setSelectedCategory('girls'); setSelectedSubcategory('all'); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'girls'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Girls Magic ({productFinancialsList.filter((p) => p.category === 'girls').length})
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Showing <strong className="text-slate-800">{filteredFinancials.length}</strong> styles in current view
          </div>
        </div>

        {/* Subcategories (Sections) Chips */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Garment Section / Subcategory:
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {SUBCATEGORIES_BY_GENDER[selectedCategory].map((sub) => {
              const isSelected = selectedSubcategory === sub.id;
              const count = productFinancialsList.filter((p) => {
                const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
                const matchSub = sub.id === 'all' || p.subcategory === sub.id;
                return matchCat && matchSub;
              }).length;

              return (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSubcategory(sub.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  <span>{sub.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= CATEGORY AGGREGATE SUMMARY BANNER ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Net Profit */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Realized Net Profit</span>
            <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
              {totals.overallMargin}% avg
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-600 mt-1">
            ₹{totals.totalProfit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            After COGS, dyeing & reverse return costs
          </div>
        </div>

        {/* Total Gross Revenue */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Sales Value (GMV)</span>
            <span className="text-[10px] font-mono bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded">
              {totals.totalSold} sold
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 mt-1">
            ₹{totals.totalRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Across {totals.productCount} active styles
          </div>
        </div>

        {/* Customer Returns */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Customer Returns</span>
            <span className="text-[10px] font-mono bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded">
              {totals.overallReturnRate}% rate
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-rose-600 mt-1">
            {totals.totalReturns} garments
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Healthy low sizing defect benchmark
          </div>
        </div>

        {/* Warehouse Inventory Cost Value */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Warehouse Stock Value</span>
            <span className="text-[10px] font-mono bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.2 rounded">
              {totals.totalStock} in stock
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-cyan-700 mt-1">
            ₹{totals.totalInventoryValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Asset value ready at Tiruppur mills
          </div>
        </div>

      </div>

      {/* ================= SEARCH & SORT CONTROLS ================= */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search style, SKU, section..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-800"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium whitespace-nowrap">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="profit-desc">Highest Net Profit (₹)</option>
            <option value="sold-desc">Highest Units Sold</option>
            <option value="returns-desc">Highest Returns Count</option>
            <option value="margin-desc">Highest Margin %</option>
            <option value="stock-desc">Remaining Stock (High to Low)</option>
          </select>
        </div>
      </div>

      {/* ================= INDIVIDUAL PRODUCTS FINANCIAL TABLE ================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <span>Garment Financial Breakdown</span>
            <span className="text-[11px] text-slate-400 normal-case font-normal">
              (Click any product to inspect sales timeline & customer return logs)
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 font-semibold">
            {filteredFinancials.length} Products
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Garment Style</th>
                <th className="py-3 px-3">Category & Section</th>
                <th className="py-3 px-3 text-right">Selling Price</th>
                <th className="py-3 px-3 text-right">Mill Cost</th>
                <th className="py-3 px-3 text-center">Margin</th>
                <th className="py-3 px-3 text-center">Units Sold</th>
                <th className="py-3 px-3 text-center">Returns</th>
                <th className="py-3 px-3 text-right">Gross GMV</th>
                <th className="py-3 px-3 text-right">Net Profit</th>
                <th className="py-3 px-4 text-center">Sales & Return Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFinancials.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-700 text-sm">No products found in this section</p>
                    <p className="text-xs text-slate-500 mt-1">Try resetting the subcategory filter.</p>
                  </td>
                </tr>
              ) : (
                filteredFinancials.map((fin) => {
                  const originalProduct = products.find((p) => p.id === fin.productId) || products[0];

                  return (
                    <tr
                      key={fin.productId}
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => onOpenProductDetail(originalProduct)}
                    >
                      {/* Product Thumbnail & Title */}
                      <td className="py-3.5 px-4 min-w-[220px]">
                        <div className="flex items-center gap-3">
                          <img
                            src={fin.image}
                            alt={fin.title}
                            className="w-10 h-13 object-cover object-top rounded-lg border border-slate-200 shrink-0 shadow-2xs"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                                {fin.title}
                              </p>
                              {originalProduct?.status === 'disabled' && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full shrink-0">
                                  Disabled
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[10px] text-slate-400 font-semibold uppercase">
                              {fin.sku}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category & Section */}
                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.2 rounded-full ${
                            fin.category === 'boys' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                          }`}>
                            {fin.category === 'boys' ? 'Boys' : 'Girls'}
                          </span>
                          <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded capitalize">
                            {fin.subcategory}
                          </span>
                        </div>
                      </td>

                      {/* Selling Price */}
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹{fin.sellingPrice}
                      </td>

                      {/* Cost Price */}
                      <td className="py-3.5 px-3 text-right font-mono text-slate-500">
                        ₹{fin.costPrice}
                      </td>

                      {/* Margin */}
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          {fin.unitMarginPercent}%
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          ₹{fin.unitMargin}/pc
                        </div>
                      </td>

                      {/* Units Sold */}
                      <td className="py-3.5 px-3 text-center font-mono">
                        <span className="font-bold text-slate-800 text-xs">
                          {fin.unitsSold} pcs
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {fin.currentStock} in stock
                        </div>
                      </td>

                      {/* Returns */}
                      <td className="py-3.5 px-3 text-center">
                        <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-full ${
                          fin.unitsReturned > 0 ? 'bg-rose-50 text-rose-700' : 'bg-slate-50 text-slate-500'
                        }`}>
                          {fin.unitsReturned} returned
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {fin.returnRatePercent}% rate
                        </div>
                      </td>

                      {/* Gross GMV */}
                      <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-700">
                        ₹{fin.grossRevenue.toLocaleString('en-IN')}
                      </td>

                      {/* Net Profit */}
                      <td className="py-3.5 px-3 text-right font-mono">
                        <div className="text-sm font-black text-emerald-600">
                          ₹{fin.netProfit.toLocaleString('en-IN')}
                        </div>
                      </td>

                      {/* Action Button */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenProductDetail(originalProduct);
                          }}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 mx-auto shadow-2xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Inspect Dates & Profit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
