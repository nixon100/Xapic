import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Truck, 
  BarChart3, 
  CreditCard, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Building2, 
  ExternalLink, 
  Sparkles,
  Layers,
  ChevronDown
} from 'lucide-react';
import { PartnerNavTab } from '../../types';

interface PartnerSidebarProps {
  currentTab: PartnerNavTab;
  onSelectTab: (tab: PartnerNavTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  pendingOrdersCount: number;
  lowStockCount: number;
  onSwitchToStore: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const PartnerSidebar: React.FC<PartnerSidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  pendingOrdersCount,
  lowStockCount,
  onSwitchToStore,
  mobileOpen,
  onCloseMobile
}) => {
  const [selectedUnit, setSelectedUnit] = React.useState('Tiruppur Central Mill #1');
  const [isUnitDropdownOpen, setIsUnitDropdownOpen] = React.useState(false);

  const units = [
    { id: 'u1', name: 'Tiruppur Central Mill #1', type: 'Knits & Combed Jersey' },
    { id: 'u2', name: 'Avinashi Road Unit #2', type: 'Woven Linen & Suiting' },
    { id: 'u3', name: 'Uthukuli Eco Processing #3', type: 'Organic Dyeing & Finishing' },
  ];

  const navItems = [
    { 
      id: 'overview' as PartnerNavTab, 
      label: 'Overview', 
      icon: LayoutDashboard,
      badge: null
    },
    { 
      id: 'products' as PartnerNavTab, 
      label: 'Products Catalog', 
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} low` : null,
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    { 
      id: 'orders' as PartnerNavTab, 
      label: 'Orders & Shipments', 
      icon: Truck,
      badge: pendingOrdersCount > 0 ? String(pendingOrdersCount) : null,
      badgeColor: 'bg-indigo-100 text-indigo-700'
    },
    { 
      id: 'analytics' as PartnerNavTab, 
      label: 'Sales, Returns & Profit', 
      icon: BarChart3,
      badge: 'Ledger',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 font-bold'
    },
    { 
      id: 'settlement' as PartnerNavTab, 
      label: 'Settlement & Payouts', 
      icon: CreditCard,
      badge: 'Fri',
      badgeColor: 'bg-emerald-100 text-emerald-700 font-semibold'
    },
    { 
      id: 'settings' as PartnerNavTab, 
      label: 'Mill Settings', 
      icon: Settings,
      badge: null
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-300 border-r border-slate-800 select-none">
      
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-bold font-serif text-lg tracking-wider shadow-sm shrink-0">
            X
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-white text-sm tracking-wider font-serif">XAPIC</span>
                <span className="text-[10px] font-mono tracking-widest bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-800/60 font-semibold">
                  HUB
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate tracking-tight">
                Tiruppur Mill Direct #XP-882
              </p>
            </div>
          )}
        </div>

        {/* Desktop Collapse Toggle */}
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 items-center justify-center transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Production Unit Selector */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1">
          <div className="relative">
            <button
              onClick={() => setIsUnitDropdownOpen(!isUnitDropdownOpen)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-left transition-colors group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Building2 size={16} className="text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">{selectedUnit}</p>
                  <p className="text-[10px] text-slate-400 truncate">Online &bull; Tiruppur SME</p>
                </div>
              </div>
              <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-200 shrink-0" />
            </button>

            {isUnitDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-30 py-1 text-xs">
                {units.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setSelectedUnit(u.name);
                      setIsUnitDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-800 transition-colors ${
                      selectedUnit === u.name ? 'text-indigo-400 font-semibold bg-slate-800/40' : 'text-slate-300'
                    }`}
                  >
                    <p className="font-medium truncate">{u.name}</p>
                    <p className="text-[10px] text-slate-500">{u.type}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Operations
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-950 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon size={18} className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>

              {!collapsed && item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick link to Switch to Customer Storefront */}
        <div className="pt-4 border-t border-slate-800/80 mt-4">
          <button
            onClick={() => {
              onSwitchToStore();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all border border-dashed border-slate-800 hover:border-slate-700"
            title={collapsed ? "View Customer Storefront" : undefined}
          >
            <ExternalLink size={16} className="text-emerald-400 shrink-0" />
            {!collapsed && (
              <div className="flex-1 text-left min-w-0">
                <span className="text-slate-300 font-medium block truncate">Live Storefront</span>
                <span className="text-[10px] text-slate-500 block truncate">Parent Shop Preview</span>
              </div>
            )}
          </button>
        </div>
      </nav>

      {/* Vendor Profile & Logout Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-800/50 transition-colors">
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-xs text-white">
              MK
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-950" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">Murugan K.</p>
              <p className="text-[10px] text-slate-400 truncate">Mill Operations Director</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block transition-all duration-300 shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="fixed top-0 bottom-0 z-30 transition-all duration-300" style={{ width: collapsed ? '4rem' : '16rem' }}>
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
