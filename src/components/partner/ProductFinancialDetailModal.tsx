import React, { useState, useMemo } from 'react';
import { 
  X, 
  IndianRupee, 
  TrendingUp, 
  RotateCcw, 
  Package, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Layers, 
  Tag, 
  ShieldCheck, 
  AlertTriangle,
  ArrowUpRight,
  Filter,
  Search,
  Download,
  Building2,
  Sparkles
} from 'lucide-react';
import { VendorProduct, VendorOrder } from '../../types';
import { calculateProductFinancials, ProductFinancialSummary } from '../../utils/productFinancials';

interface ProductFinancialDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: VendorProduct | null;
  orders: VendorOrder[];
}

export const ProductFinancialDetailModal: React.FC<ProductFinancialDetailModalProps> = ({
  isOpen,
  onClose,
  product,
  orders
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'returns' | 'economics'>('timeline');
  const [searchSale, setSearchSale] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'delivered' | 'in_transit' | 'returned'>('all');

  const financials: ProductFinancialSummary | null = useMemo(() => {
    if (!product) return null;
    return calculateProductFinancials(product, orders);
  }, [product, orders]);

  if (!isOpen || !product || !financials) return null;

  // Filter sales events
  const filteredSales = financials.salesEvents.filter((ev) => {
    const matchStatus = statusFilter === 'all' || ev.status === statusFilter;
    const matchSearch = 
      !searchSale.trim() ||
      ev.customerName.toLowerCase().includes(searchSale.toLowerCase()) ||
      ev.city.toLowerCase().includes(searchSale.toLowerCase()) ||
      ev.orderId.toLowerCase().includes(searchSale.toLowerCase()) ||
      ev.size.toLowerCase().includes(searchSale.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white border border-[#E5E5E5] rounded-none shadow-none flex flex-col max-h-[92vh] overflow-hidden text-black font-sans">
        
        {/* ================= MODAL HEADER ================= */}
        <div className="px-6 py-4.5 bg-[#F4F4F4] border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-16 rounded-none overflow-hidden bg-black/40 border border-[#E5E5E5] shrink-0 shadow-inner">
              <img 
                src={financials.image} 
                alt={financials.title} 
                className="w-full h-full object-cover object-top" 
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono font-bold text-cyan-300 uppercase bg-cyan-950/80 px-2 py-0.5 rounded-md border border-cyan-500/30">
                  {financials.sku}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  financials.category === 'boys' ? 'bg-[#FA9819]/15 text-[#FD4900] border border-[#FD4900]' : 'bg-[#FD4900]/10 text-[#FD4900] border border-[#FD4900]'
                }`}>
                  {financials.category === 'boys' ? 'Boys Squad' : 'Girls Magic'}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-[#F4F4F4] text-black capitalize border border-[#E5E5E5]">
                  Section: {financials.subcategory}
                </span>
                <span className="text-[10px] text-[#FD4900] font-mono">
                  Batch: {product.batchNumber}
                </span>
                {product.status === 'disabled' ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#FA9819]/15 text-[#FD4900] border border-[#FD4900]">
                    ⏸️ Disabled (Hidden)
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#F4F4F4] text-black border border-[#E5E5E5]">
                    🟢 Live in Store
                  </span>
                )}
              </div>
              <h2 className="text-lg font-display font-bold text-black truncate mt-1">
                {financials.title}
              </h2>
              <p className="text-xs text-[#5A5A5A]">
                Product Sales Timeline, Customer Returns & Profit Valuation Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 text-[#5A5A5A] hover:text-black rounded-none hover:bg-[#F4F4F4] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= 4 FINANCIAL KPI CARDS ================= */}
        <div className="px-6 py-4 bg-[#031C22] border-b border-[#E5E5E5] grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
          
          {/* 1. Net Profit Card */}
          <div className="p-3.5 bg-gradient-to-br from-emerald-950/60 to-emerald-900/30 border border-[#E5E5E5] rounded-none">
            <div className="flex items-center justify-between text-black text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5" />
                <span>Net Mill Profit</span>
              </span>
              <span className="text-[11px] font-mono bg-[#F4F4F4] px-1.5 py-0.2 rounded font-bold">
                {financials.unitMarginPercent}% margin
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-black mt-1">
              ₹{financials.netProfit.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-black mt-0.5">
              ₹{financials.unitMargin} net profit / piece
            </div>
          </div>

          {/* 2. Gross Value / Sales GMV */}
          <div className="p-3.5 bg-gradient-to-br from-amber-950/60 to-amber-900/30 border border-[#FD4900] rounded-none">
            <div className="flex items-center justify-between text-[#FD4900] text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Total Sold Value (GMV)</span>
              </span>
              <span className="text-[11px] font-mono bg-[#FA9819]/15 px-1.5 py-0.2 rounded font-bold">
                {financials.unitsSold} pcs
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-[#FD4900] mt-1">
              ₹{financials.grossRevenue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-[#FD4900]/70 mt-0.5">
              Across {financials.salesEvents.length} order dispatches
            </div>
          </div>

          {/* 3. Returns & Defect Rate */}
          <div className="p-3.5 bg-gradient-to-br from-rose-950/60 to-rose-900/30 border border-[#FD4900] rounded-none">
            <div className="flex items-center justify-between text-[#FD4900] text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Customer Returns</span>
              </span>
              <span className="text-[11px] font-mono bg-[#FD4900]/10 px-1.5 py-0.2 rounded font-bold">
                {financials.returnRatePercent}% rate
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-[#FD4900] mt-1">
              {financials.unitsReturned} pcs
            </div>
            <div className="text-[11px] text-[#FD4900] mt-0.5">
              Refund value: ₹{financials.totalRefunds.toLocaleString('en-IN')}
            </div>
          </div>

          {/* 4. Warehouse Stock Value */}
          <div className="p-3.5 bg-gradient-to-br from-cyan-950/60 to-cyan-900/30 border border-cyan-500/30 rounded-none">
            <div className="flex items-center justify-between text-[#FD4900] text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>Stock Asset Value</span>
              </span>
              <span className="text-[11px] font-mono bg-cyan-500/20 px-1.5 py-0.2 rounded font-bold">
                {financials.currentStock} in stock
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-cyan-300 mt-1">
              ₹{financials.inventoryCostValue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-cyan-200/70 mt-0.5">
              Retail realization: ₹{financials.inventoryRetailValue.toLocaleString('en-IN')}
            </div>
          </div>

        </div>

        {/* ================= NAVIGATION SUB-TABS ================= */}
        <div className="px-6 py-2.5 bg-[#04171C] border-b border-[#E5E5E5] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('timeline')}
              className={`px-3.5 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'timeline'
                  ? 'bg-black text-white shadow-none'
                  : 'text-[#5A5A5A] hover:text-black hover:bg-[#F4F4F4]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Sales Timeline & Order History ({financials.salesEvents.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('returns')}
              className={`px-3.5 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'returns'
                  ? 'bg-[#FD4900] text-white shadow-none'
                  : 'text-[#5A5A5A] hover:text-black hover:bg-[#F4F4F4]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Returns & Quality Exchanges ({financials.returnEvents.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('economics')}
              className={`px-3.5 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'economics'
                  ? 'bg-black text-white shadow-none'
                  : 'text-[#5A5A5A] hover:text-black hover:bg-[#F4F4F4]'
              }`}
            >
              <IndianRupee className="w-3.5 h-3.5" />
              <span>Profit Margin & Unit Economics</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#5A5A5A]">
            <span>Direct Looms MRP: <strong className="text-black font-mono">₹{financials.sellingPrice}</strong></span>
            <span>&bull;</span>
            <span>Mill Cost: <strong className="text-black font-mono">₹{financials.costPrice}</strong></span>
          </div>
        </div>

        {/* ================= SCROLLABLE BODY CONTENT ================= */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ================= TAB 1: SALES TIMELINE ================= */}
          {activeTab === 'timeline' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Monthly Velocity Strip */}
              <div className="p-4 bg-[#F4F4F4] rounded-none border border-[#E5E5E5]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FD4900] flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Monthly Sales & Profit Velocity</span>
                  </span>
                  <span className="text-[11px] text-[#5A5A5A]">
                    Chronological performance since batch creation
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {financials.monthlyBreakdown.map((m) => (
                    <div key={m.month} className="p-3 bg-[#031C22] rounded-none border border-[#E5E5E5] flex items-center justify-between">
                      <div>
                        <span className="text-xs text-[#5A5A5A] font-semibold">{m.month}</span>
                        <div className="text-base font-black font-mono text-black mt-0.5">
                          {m.units} pcs sold
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-xs font-bold text-black">+₹{m.profit.toLocaleString('en-IN')}</div>
                        <div className="text-[10px] text-[#8E8E8E]">Revenue: ₹{m.revenue.toLocaleString('en-IN')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Filters Bar for Sales History */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                  <div className="relative w-full">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E8E8E]" />
                    <input
                      type="text"
                      placeholder="Search customer, order #, city, size..."
                      value={searchSale}
                      onChange={(e) => setSearchSale(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-[#F4F4F4] border border-[#E5E5E5] rounded-none text-black text-xs placeholder:text-[#8E8E8E] focus:outline-none focus:border-[#FD4900]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[#5A5A5A] text-[11px]">Status:</span>
                  <div className="flex items-center gap-1 bg-[#F4F4F4] p-0.5 rounded-none border border-[#E5E5E5]">
                    {(['all', 'delivered', 'in_transit', 'returned'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-none text-xs font-semibold capitalize transition-all cursor-pointer ${
                          statusFilter === st
                            ? 'bg-black text-white shadow-none'
                            : 'text-[#5A5A5A] hover:text-black'
                        }`}
                      >
                        {st === 'all' ? 'All Sales' : st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sales Events Table */}
              <div className="bg-[#F4F4F4] rounded-none border border-[#E5E5E5] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#031C22] border-b border-[#E5E5E5] text-[#5A5A5A] font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Date & Time</th>
                        <th className="py-3 px-3">Order ID</th>
                        <th className="py-3 px-3">Parent Customer & City</th>
                        <th className="py-3 px-3 text-center">Size & Qty</th>
                        <th className="py-3 px-3 text-right">Price Paid</th>
                        <th className="py-3 px-3 text-right">Net Profit</th>
                        <th className="py-3 px-3 text-center">Payment</th>
                        <th className="py-3 px-4 text-center">Delivery Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-sans">
                      {filteredSales.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-[#8E8E8E]">
                            No sales records match the selected filter.
                          </td>
                        </tr>
                      ) : (
                        filteredSales.map((sale) => (
                          <tr key={sale.id} className="hover:bg-[#F4F4F4] transition-colors">
                            <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap">
                              <div className="text-black font-semibold">{sale.orderDate}</div>
                              <div className="text-[#8E8E8E] text-[10px]">{sale.orderTime}</div>
                            </td>

                            <td className="py-3 px-3 font-mono text-[11px] font-bold text-cyan-300">
                              {sale.orderId}
                              <div className="text-[10px] text-[#8E8E8E] font-normal">{sale.trackingNumber}</div>
                            </td>

                            <td className="py-3 px-3">
                              <div className="font-semibold text-black truncate max-w-[160px]">{sale.customerName}</div>
                              <div className="text-[11px] text-[#5A5A5A] flex items-center gap-1">
                                <MapPin className="w-2.5 h-2.5 text-[#FD4900]" />
                                <span>{sale.city}, {sale.state}</span>
                              </div>
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span className="font-mono font-bold bg-[#F4F4F4] px-2 py-0.5 rounded text-black text-[11px]">
                                {sale.size}
                              </span>
                              <span className="text-[#8E8E8E] text-[11px] ml-1.5">
                                x{sale.quantity}
                              </span>
                            </td>

                            <td className="py-3 px-3 text-right font-mono font-bold text-black">
                              ₹{sale.grossAmount}
                            </td>

                            <td className="py-3 px-3 text-right font-mono font-bold text-black">
                              +₹{sale.profitEarned}
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span className="uppercase text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F4F4F4] border border-[#E5E5E5] text-[#5A5A5A]">
                                {sale.paymentMethod}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-center">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                                sale.status === 'delivered'
                                  ? 'bg-[#F4F4F4] text-black border border-[#E5E5E5]'
                                  : sale.status === 'in_transit'
                                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                  : sale.status === 'returned'
                                  ? 'bg-[#FD4900]/10 text-[#FD4900] border border-[#FD4900]'
                                  : 'bg-[#FA9819]/15 text-[#FD4900] border border-[#FD4900]'
                              }`}>
                                {sale.status === 'delivered' && <CheckCircle2 className="w-3 h-3 text-black" />}
                                {sale.status === 'in_transit' && <Truck className="w-3 h-3 text-blue-400" />}
                                {sale.status === 'returned' && <RotateCcw className="w-3 h-3 text-[#FD4900]" />}
                                <span>{sale.status.replace('_', ' ')}</span>
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 2: RETURNS LOG ================= */}
          {activeTab === 'returns' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Returns Quality Benchmark Banner */}
              <div className="p-4 bg-[#F4F4F4] rounded-none border border-[#FD4900] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-none bg-[#FD4900]/10 border border-[#FD4900] flex items-center justify-center text-[#FD4900]">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-black flex items-center gap-2">
                      <span>Total Product Returns: {financials.unitsReturned} garments</span>
                      <span className="text-xs bg-[#FD4900]/10 text-[#FD4900] px-2 py-0.2 rounded-full font-mono">
                        {financials.returnRatePercent}%
                      </span>
                    </h3>
                    <p className="text-xs text-[#5A5A5A]">
                      Tiruppur mill industry average for kids knitwear is ~6.8%. This style maintains a very healthy low defect rate.
                    </p>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span className="text-[11px] text-[#5A5A5A] block">Net Refund Value Impact:</span>
                  <span className="text-base font-bold text-[#FD4900]">-₹{financials.totalRefunds.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Returns Log Items */}
              {financials.returnEvents.length === 0 ? (
                <div className="p-12 text-center bg-[#F4F4F4] rounded-none border border-[#E5E5E5]">
                  <ShieldCheck className="w-10 h-10 text-black mx-auto mb-2" />
                  <p className="font-bold text-black text-sm">Zero Returns Reported!</p>
                  <p className="text-xs text-[#5A5A5A] mt-1">
                    Every piece sold for this style has been kept and satisfied by parents.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {financials.returnEvents.map((ret) => (
                    <div 
                      key={ret.id}
                      className="p-4 bg-[#F4F4F4] rounded-none border border-[#E5E5E5] hover:border-[#E5E5E5] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-cyan-300">{ret.orderId}</span>
                          <span className="text-[#8E8E8E]">&bull;</span>
                          <span className="text-[#5A5A5A] font-mono">{ret.returnDate}</span>
                          <span className="text-[#8E8E8E]">&bull;</span>
                          <span className="bg-[#F4F4F4] px-2 py-0.2 rounded text-[11px] font-mono text-black">
                            Size: {ret.size}
                          </span>
                          <span className="text-[#8E8E8E]">&bull;</span>
                          <span className="text-[#5A5A5A] font-medium">{ret.customerName} ({ret.city}, {ret.state})</span>
                        </div>

                        <div className="text-black text-sm font-semibold flex items-center gap-1.5 pt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#FD4900] shrink-0" />
                          <span>Return Reason: {ret.reason}</span>
                        </div>

                        <div className="text-[11px] text-black flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-black" />
                          <span>Condition: {ret.condition}</span>
                        </div>
                      </div>

                      <div className="text-right sm:shrink-0 font-mono pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5E5E5]">
                        <div className="text-[#FD4900] font-bold text-sm">
                          Refund: ₹{ret.refundAmount}
                        </div>
                        <div className="text-[10px] text-[#8E8E8E]">
                          Reverse Logistics Loss: ₹{ret.lossImpact}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ================= TAB 3: UNIT ECONOMICS & PROFIT WATERFALL ================= */}
          {activeTab === 'economics' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Cost & Profit Waterfall */}
                <div className="p-5 bg-[#F4F4F4] rounded-none border border-[#E5E5E5] space-y-4">
                  <h3 className="text-sm font-bold text-[#FD4900] uppercase tracking-wider flex items-center gap-1.5">
                    <IndianRupee className="w-4 h-4" />
                    <span>Unit Economics Breakdown (Per Piece)</span>
                  </h3>

                  <div className="space-y-2.5 text-xs divide-y divide-white/5 font-sans">
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[#5A5A5A]">Selling Price (Direct Looms MRP):</span>
                      <span className="font-mono font-bold text-black text-sm">₹{financials.sellingPrice}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">100% Combed Yarn & Fabric Knitting:</span>
                      <span className="font-mono text-black">₹{Math.round(financials.costPrice * 0.52)}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Dyeing & Enzyme Bio-Wash Finish:</span>
                      <span className="font-mono text-black">₹{Math.round(financials.costPrice * 0.18)}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Precision Tailoring & Flatlock Stitch:</span>
                      <span className="font-mono text-black">₹{Math.round(financials.costPrice * 0.20)}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Internal Skin-Safe Labels & Packaging:</span>
                      <span className="font-mono text-black">₹{Math.round(financials.costPrice * 0.10)}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 font-bold border-t border-[#E5E5E5]">
                      <span className="text-[#FD4900]">Total Factory Production Cost:</span>
                      <span className="font-mono text-[#FD4900] text-sm">₹{financials.costPrice}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 font-black text-black bg-[#F4F4F4] p-2.5 rounded-none border border-[#E5E5E5]">
                      <span>Net Mill Margin Per Piece:</span>
                      <span className="font-mono text-base">₹{financials.unitMargin} ({financials.unitMarginPercent}%)</span>
                    </div>
                  </div>
                </div>

                {/* Lifetime Product Ledger Valuation */}
                <div className="p-5 bg-[#F4F4F4] rounded-none border border-[#E5E5E5] space-y-4">
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Package className="w-4 h-4" />
                    <span>Total Cumulative Performance Ledger</span>
                  </h3>

                  <div className="space-y-2.5 text-xs divide-y divide-white/5 font-sans">
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[#5A5A5A]">Total Units Dispatched to Parents:</span>
                      <span className="font-mono font-bold text-black">{financials.unitsSold} garments</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Gross Sales Value Generated (GMV):</span>
                      <span className="font-mono font-bold text-black">₹{financials.grossRevenue.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Total Manufacturing COGS:</span>
                      <span className="font-mono text-[#FD4900] font-semibold">-₹{financials.cogs.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Returns Deductions ({financials.unitsReturned} pcs):</span>
                      <span className="font-mono text-[#FD4900] font-semibold">-₹{financials.totalRefunds.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 font-black text-black bg-[#F4F4F4] p-2.5 rounded-none border border-[#E5E5E5]">
                      <span>Total Realized Net Profit:</span>
                      <span className="font-mono text-base">₹{financials.netProfit.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <span className="text-[#5A5A5A]">Warehouse Stock on Loom (Remaining):</span>
                      <span className="font-mono font-bold text-black">{financials.currentStock} pieces</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Unsold Stock Inventory Valuation (Cost):</span>
                      <span className="font-mono font-bold text-cyan-300">₹{financials.inventoryCostValue.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#5A5A5A]">Potential Retail Realization Value:</span>
                      <span className="font-mono font-bold text-[#FD4900]">₹{financials.inventoryRetailValue.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="px-6 py-3.5 bg-[#F4F4F4] border-t border-[#E5E5E5] flex items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-[#5A5A5A]">
            Tiruppur Mill Direct Ledger &bull; SKU: <strong className="text-black font-mono">{financials.sku}</strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#F4F4F4] hover:bg-[#E9ECEF] text-black font-bold text-xs rounded-none transition-colors cursor-pointer"
          >
            Close Report
          </button>
        </div>

      </div>
    </div>
  );
};
