import React, { useState } from 'react';
import { PartnerSidebar } from './PartnerSidebar';
import { PartnerHeader } from './PartnerHeader';
import { OverviewTab } from './OverviewTab';
import { ProductsCatalogTab } from './ProductsCatalogTab';
import { OrdersShipmentsTab } from './OrdersShipmentsTab';
import { SettlementTab } from './SettlementTab';
import { SettingsTab } from './SettingsTab';
import { AddEditProductModal } from './AddEditProductModal';
import { SizeMatrixModal } from './SizeMatrixModal';
import { ShippingLabelModal } from './ShippingLabelModal';
import { 
  PartnerNavTab, 
  DateRangeOption, 
  VendorProduct, 
  VendorOrder, 
  VendorNotification, 
  OrderFulfillmentStatus,
  AuthUser
} from '../../types';
import { 
  initialVendorProducts, 
  initialVendorOrders, 
  initialVendorNotifications
} from '../../data/vendorData';
import { CheckCircle2 } from 'lucide-react';
import { upsertProduct } from '../../services/api';

interface PartnerHubAppProps {
  onSwitchToStore: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  onProductSaved?: (product: VendorProduct) => void;
}

export const PartnerHubApp: React.FC<PartnerHubAppProps> = ({ 
  onSwitchToStore,
  currentUser,
  onLogout,
  onProductSaved
}) => {
  // Navigation & UI States
  const [currentTab, setCurrentTab] = useState<PartnerNavTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeOption>('30days');

  // Business Data States
  const [products, setProducts] = useState<VendorProduct[]>(initialVendorProducts);
  const [orders, setOrders] = useState<VendorOrder[]>(initialVendorOrders);
  const [notifications, setNotifications] = useState<VendorNotification[]>(initialVendorNotifications);

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<VendorProduct | null>(null);
  const [isSizeMatrixOpen, setIsSizeMatrixOpen] = useState(false);
  const [sizeMatrixProduct, setSizeMatrixProduct] = useState<VendorProduct | null>(null);
  const [isShippingLabelOpen, setIsShippingLabelOpen] = useState(false);
  const [activeLabelOrder, setActiveLabelOrder] = useState<VendorOrder | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Notification action
  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // Product CRUD
  const handleSaveProduct = (updatedProduct: VendorProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updatedProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
      } else {
        return [updatedProduct, ...prev];
      }
    });

    // Persist to MongoDB backend & sync with store
    upsertProduct(updatedProduct).catch((err) => console.warn('Product sync notice:', err));
    if (onProductSaved) {
      onProductSaved(updatedProduct);
    }

    showToast(`Style "${updatedProduct.title}" saved with all specifications.`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Style removed from partner catalog.');
  };

  const handleOpenEditProduct = (product: VendorProduct) => {
    setProductToEdit(product);
    setIsAddEditModalOpen(true);
  };

  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsAddEditModalOpen(true);
  };

  // Size Matrix Modal
  const handleOpenSizeMatrix = (product: VendorProduct) => {
    setSizeMatrixProduct(product);
    setIsSizeMatrixOpen(true);
  };

  const handleSaveSizeStock = (productId: string, updatedSizes: Record<string, number>) => {
    const total = Object.values(updatedSizes).reduce((acc, n) => acc + (n || 0), 0);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            sizeStock: updatedSizes,
            stockTotal: total,
          };
        }
        return p;
      })
    );
    showToast('Size-wise inventory matrix successfully saved.');
  };

  // Order Actions
  const handleUpdateOrderStatus = (orderId: string, status: OrderFulfillmentStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    const statusText =
      status === 'in_transit'
        ? 'dispatched via BlueDart Express Air'
        : status === 'delivered'
        ? 'marked as delivered'
        : 'updated';
    showToast(`Order ${orderId} ${statusText}.`);
  };

  const handleOpenShippingLabel = (order: VendorOrder) => {
    setActiveLabelOrder(order);
    setIsShippingLabelOpen(true);
  };

  const handleConfirmPrintLabel = () => {
    if (activeLabelOrder) {
      setOrders((prev) =>
        prev.map((o) => (o.id === activeLabelOrder.id ? { ...o, labelGenerated: true } : o))
      );
      showToast(`Shipping label generated for ${activeLabelOrder.id}`);
    }
  };

  // Counts for sidebar badges
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const lowStockCount = products.filter((p) => p.stockTotal > 0 && p.stockTotal < 20).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex antialiased">
      
      {/* Sidebar Navigation */}
      <PartnerSidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        pendingOrdersCount={pendingOrdersCount}
        lowStockCount={lowStockCount}
        onSwitchToStore={onSwitchToStore}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Sticky Header */}
        <PartnerHeader
          currentTab={currentTab}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          notifications={notifications}
          onMarkNotificationRead={markNotificationRead}
          onOpenAddProduct={handleOpenAddProduct}
          onSwitchToStore={onSwitchToStore}
          currentUser={currentUser}
          onLogout={onLogout}
        />

        {/* Dynamic Tab Body (Edge-to-Edge Fluid) */}
        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
          {currentTab === 'overview' && (
            <OverviewTab
              products={products}
              orders={orders}
              onNavigateTab={setCurrentTab}
              onOpenShippingLabel={handleOpenShippingLabel}
              onOpenSizeMatrix={handleOpenSizeMatrix}
            />
          )}

          {currentTab === 'products' && (
            <ProductsCatalogTab
              products={products}
              onUpdateProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onOpenEditProduct={handleOpenEditProduct}
              onOpenAddProduct={handleOpenAddProduct}
              onOpenSizeMatrix={handleOpenSizeMatrix}
            />
          )}

          {currentTab === 'orders' && (
            <OrdersShipmentsTab
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onOpenShippingLabel={handleOpenShippingLabel}
            />
          )}

          {currentTab === 'analytics' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <h3 className="font-bold text-slate-900 text-sm mb-1">Detailed Commercial Analytics</h3>
                <p className="text-xs text-slate-500 mb-6">
                  Deep-dive metrics on inventory turnover, sales velocity, and regional parent adoption.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-xs font-semibold uppercase">Daily Run Rate</p>
                    <p className="text-xl font-bold font-mono text-slate-900 mt-1">₹61,416 / day</p>
                    <span className="text-[11px] text-emerald-600 font-semibold">+18.4% WoW</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-xs font-semibold uppercase">Inventory Turnover</p>
                    <p className="text-xl font-bold font-mono text-slate-900 mt-1">4.2 Weeks</p>
                    <span className="text-[11px] text-slate-500">Optimal lean cycle</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-xs font-semibold uppercase">Gross Margin (Avg)</p>
                    <p className="text-xl font-bold font-mono text-slate-900 mt-1">58.4%</p>
                    <span className="text-[11px] text-emerald-600 font-semibold">Tiruppur direct mill</span>
                  </div>
                </div>

                <OverviewTab
                  products={products}
                  orders={orders}
                  onNavigateTab={setCurrentTab}
                  onOpenShippingLabel={handleOpenShippingLabel}
                  onOpenSizeMatrix={handleOpenSizeMatrix}
                />
              </div>
            </div>
          )}

          {currentTab === 'settlement' && (
            <SettlementTab onShowToast={showToast} />
          )}

          {currentTab === 'settings' && (
            <SettingsTab onShowToast={showToast} />
          )}
        </main>
      </div>

      {/* Slide-over & Dialog Modals */}
      <AddEditProductModal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        productToEdit={productToEdit}
        onSaveProduct={handleSaveProduct}
      />

      <SizeMatrixModal
        product={sizeMatrixProduct}
        isOpen={isSizeMatrixOpen}
        onClose={() => setIsSizeMatrixOpen(false)}
        onSaveSizeStock={handleSaveSizeStock}
      />

      <ShippingLabelModal
        order={activeLabelOrder}
        isOpen={isShippingLabelOpen}
        onClose={() => setIsShippingLabelOpen(false)}
        onConfirmPrint={handleConfirmPrintLabel}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

    </div>
  );
};
