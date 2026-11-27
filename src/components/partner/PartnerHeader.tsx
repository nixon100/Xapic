import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  Plus, 
  Calendar, 
  Menu, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  ChevronDown,
  X,
  Crown,
  LogOut,
  ShoppingBag,
  FileText
} from 'lucide-react';
import { PartnerNavTab, DateRangeOption, VendorNotification, AuthUser } from '../../types';

interface PartnerHeaderProps {
  currentTab: PartnerNavTab;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  dateRange: DateRangeOption;
  onDateRangeChange: (range: DateRangeOption) => void;
  notifications: VendorNotification[];
  onMarkNotificationRead: (id: string) => void;
  onOpenAddProduct: () => void;
  onSwitchToStore: () => void;
  onOpenDocsModal?: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const PartnerHeader: React.FC<PartnerHeaderProps> = ({
  currentTab,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  notifications,
  onMarkNotificationRead,
  onOpenAddProduct,
  onSwitchToStore,
  onOpenDocsModal,
  currentUser,
  onLogout
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setIsDateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const titles: Record<PartnerNavTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Dashboard Overview',
      subtitle: 'Real-time sales, order streams & mill production status'
    },
    products: {
      title: 'Products Catalog',
      subtitle: 'Manage 30 apparel styles, fabric specs & size inventory'
    },
    orders: {
      title: 'Orders & Shipments',
      subtitle: '12 active parent orders across Indian metro hubs'
    },
    analytics: {
      title: 'Sales, Returns & Profit Ledger',
      subtitle: 'Drill down into every category to inspect individual product sales dates, returns, net profit & asset value'
    },
    settlement: {
      title: 'Settlement & Payouts',
      subtitle: 'Weekly remittances, GST invoice logs & SME bank ledger'
    },
    settings: {
      title: 'Mill Settings',
      subtitle: 'Tiruppur warehouse addresses, BlueDart APIs & preferences'
    }
  };

  const dateOptions: { id: DateRangeOption; label: string }[] = [
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: 'quarter', label: 'This Quarter' },
    { id: 'ytd', label: 'Year to Date' },
  ];

  const currentDateLabel = dateOptions.find(d => d.id === dateRange)?.label || 'Last 30 Days';

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        
        {/* Left: Mobile hamburger & Page Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>

          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {titles[currentTab]?.title}
            </h1>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              {titles[currentTab]?.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Live Search Bar */}
        <div className="hidden lg:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search SKUs, styles, customer orders, fabrics..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all text-slate-800 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Right Actions: Date Filter, Notifications, Store Switch, Add Product */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Date Range Picker Dropdown */}
          <div className="relative" ref={dateRef}>
            <button
              onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
            >
              <Calendar size={13} className="text-slate-500" />
              <span>{currentDateLabel}</span>
              <ChevronDown size={13} className="text-slate-400 ml-0.5" />
            </button>

            {isDateMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-40 py-1 text-xs">
                {dateOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      onDateRangeChange(opt.id);
                      setIsDateMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 transition-colors ${
                      dateRange === opt.id
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PDF Changelog & Docs Button */}
          <button
            onClick={onOpenDocsModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-all shadow-2xs cursor-pointer"
            title="Download PDF & View Recent Changes (அறிக்கை)"
          >
            <FileText size={13} className="text-amber-600" />
            <span>PDF அறிக்கை</span>
          </button>

          {/* Switch to Storefront Button */}
          <button
            onClick={onSwitchToStore}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/80 rounded-xl transition-all"
            title="Preview customer-facing e-commerce storefront"
          >
            <ExternalLink size={13} className="text-emerald-600" />
            <span className="hidden sm:inline">Customer Store</span>
          </button>

          {/* Notification Center */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
              aria-label="View notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden text-xs animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Notifications</span>
                    <span className="bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded-full text-[10px]">
                      {unreadCount} new
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">Tiruppur Hub Dispatch</span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => onMarkNotificationRead(n.id)}
                      className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 ${
                        !n.read ? 'bg-indigo-50/30' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'stock' ? (
                          <AlertTriangle size={15} className="text-amber-500" />
                        ) : n.type === 'order' ? (
                          <TrendingUp size={15} className="text-indigo-600" />
                        ) : (
                          <CheckCircle2 size={15} className="text-emerald-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <p className="font-semibold text-slate-900 truncate">{n.title}</p>
                          <span className="text-[10px] text-slate-400 shrink-0 ml-2">{n.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">{n.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary CTA: Add Product */}
          <button
            onClick={onOpenAddProduct}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Plus size={15} />
            <span>Add Product</span>
          </button>

          {/* Admin User Info Pill */}
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-xl text-xs font-bold text-amber-900">
              <Crown size={13} className="text-amber-600 fill-current" />
              <span>Admin: @{currentUser?.username || 'admin'}</span>
            </div>

            <button
              onClick={onSwitchToStore}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title="Return to Customer Storefront"
            >
              <ShoppingBag size={13} />
              <span>Storefront</span>
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                title="Logout of Admin Portal"
              >
                <LogOut size={13} />
                <span>Logout</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
