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
  ChevronDown,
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
  onCloseMobile,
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
      num: '01',
      id: 'overview' as PartnerNavTab,
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      num: '02',
      id: 'products' as PartnerNavTab,
      label: 'Products Catalog',
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} low` : null,
      badgeColor: 'bg-[#FA9819]/20 text-[#000000] border border-[#FA9819]/60',
    },
    {
      num: '03',
      id: 'orders' as PartnerNavTab,
      label: 'Orders & Shipments',
      icon: Truck,
      badge: pendingOrdersCount > 0 ? String(pendingOrdersCount) : null,
      badgeColor: 'bg-[#CEE6F3]/50 text-[#000000] border border-[#E5E5E5]',
    },
    {
      num: '04',
      id: 'analytics' as PartnerNavTab,
      label: 'Sales, Returns & Profit',
      icon: BarChart3,
      badge: 'Ledger',
      badgeColor: 'bg-[#F4F4F4] text-[#000000] border border-[#E5E5E5]',
    },
    {
      num: '05',
      id: 'settlement' as PartnerNavTab,
      label: 'Settlement & Payouts',
      icon: CreditCard,
      badge: 'Fri',
      badgeColor: 'bg-[#F4F4F4] text-[#5A5A5A] border border-[#E5E5E5]',
    },
    {
      num: '06',
      id: 'settings' as PartnerNavTab,
      label: 'Mill Settings',
      icon: Settings,
      badge: null,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] text-[#000000] border-r border-[#E5E5E5] select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-[#E5E5E5] flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-sm tracking-wider shrink-0">
            X
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="editorial-wordmark text-black text-base">XAPIC</span>
                <span className="text-[9px] font-bold tracking-[0.14em] bg-[#F4F4F4] text-[#FD4900] px-1.5 py-0.5 border border-[#E5E5E5]">
                  HUB
                </span>
              </div>
              <p className="text-[10px] text-[#5A5A5A] truncate tracking-tight">
                Tiruppur Mill #XP-882
              </p>
            </div>
          )}
        </div>

        {/* Desktop Collapse Toggle */}
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex w-7 h-7 text-[#5A5A5A] hover:text-black hover:bg-[#F4F4F4] items-center justify-center transition-colors cursor-pointer"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Production Unit Selector */}
      {!collapsed && (
        <div className="px-3 pt-4 pb-2 border-b border-[#E5E5E5]">
          <div className="relative">
            <button
              onClick={() => setIsUnitDropdownOpen(!isUnitDropdownOpen)}
              className="w-full flex items-center justify-between p-2.5 bg-[#F4F4F4] hover:bg-[#E9ECEF] border border-[#E5E5E5] text-left transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Building2 size={15} className="text-[#FD4900] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-black truncate">{selectedUnit}</p>
                  <p className="text-[10px] text-[#5A5A5A] truncate">Active &bull; Tiruppur SME</p>
                </div>
              </div>
              <ChevronDown size={14} className="text-[#5A5A5A] group-hover:text-black shrink-0" />
            </button>

            {isUnitDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E5E5E5] z-30 py-1 text-xs">
                {units.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setSelectedUnit(u.name);
                      setIsUnitDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-[#F4F4F4] transition-colors cursor-pointer ${
                      selectedUnit === u.name
                        ? 'text-[#FD4900] font-semibold bg-[#F4F4F4]'
                        : 'text-black'
                    }`}
                  >
                    <p className="font-medium truncate">{u.name}</p>
                    <p className="text-[10px] text-[#5A5A5A]">{u.type}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Numbered Swiss Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5A5A5A] mb-2">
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
              className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium transition-colors group cursor-pointer ${
                isActive
                  ? 'bg-black text-white font-semibold'
                  : 'text-[#5A5A5A] hover:text-black hover:bg-[#F4F4F4]'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  size={16}
                  className={`shrink-0 ${
                    isActive ? 'text-[#FD4900]' : 'text-[#5A5A5A] group-hover:text-black'
                  }`}
                />
                {!collapsed && (
                  <span className="truncate">
                    {item.label}
                    <sup
                      className={`text-[9px] font-bold ml-1 tabular-nums ${
                        isActive ? 'text-[#FA9819]' : 'text-[#FD4900]'
                      }`}
                    >
                      {item.num}
                    </sup>
                  </span>
                )}
              </div>

              {!collapsed && item.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 font-mono ${
                    isActive
                      ? 'bg-white/15 text-white border border-white/25'
                      : item.badgeColor || 'bg-[#F4F4F4] text-black'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick link to Switch to Customer Storefront */}
        <div className="pt-4 border-t border-[#E5E5E5] mt-4">
          <button
            onClick={() => {
              onSwitchToStore();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium text-[#5A5A5A] hover:text-black hover:bg-[#F4F4F4] transition-colors border border-[#E5E5E5] cursor-pointer"
            title={collapsed ? 'View Customer Storefront' : undefined}
          >
            <ExternalLink size={15} className="text-[#FD4900] shrink-0" />
            {!collapsed && (
              <div className="flex-1 text-left min-w-0">
                <span className="text-black font-semibold block truncate">Live Storefront</span>
                <span className="text-[10px] text-[#5A5A5A] block truncate">
                  Customer Shop Preview
                </span>
              </div>
            )}
          </button>
        </div>
      </nav>

      {/* Vendor Profile Footer */}
      <div className="p-3 border-t border-[#E5E5E5] bg-[#F4F4F4]">
        <div className="flex items-center gap-3 p-1.5">
          <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-xs shrink-0">
            MK
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-black truncate">Murugan K.</p>
              <p className="text-[10px] text-[#5A5A5A] truncate">Mill Operations Director</p>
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
        <div
          className="fixed top-0 bottom-0 z-30 transition-all duration-300"
          style={{ width: collapsed ? '4rem' : '16rem' }}
        >
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
