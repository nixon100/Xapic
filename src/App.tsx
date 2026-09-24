import React, { useState, useEffect, useMemo } from 'react';
import { products } from './data/products';
import { Product, CartItem, SortOption, ShippingAddress, PlacedOrder } from './types';
import { PartnerHubApp } from './components/partner/PartnerHubApp';

export default function App() {
  // App Mode: 'partner' (Vendor/Partner Hub) or 'store' (Customer E-Commerce Storefront)
  const [appMode, setAppMode] = useState<'partner' | 'store'>('partner');

  // Navigation & Filtering
  const [activeCategory, setActiveCategory] = useState<'all' | 'boys' | 'girls'>('all');
  const [activeSize, setActiveSize] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentSort, setCurrentSort] = useState<SortOption>('featured');

  // Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('xapic_editorial_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('xapic_editorial_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Coupons
  const [couponCode, setCouponCode] = useState<string>('');
  const [discountRate, setDiscountRate] = useState<number>(0);
  const [couponInput, setCouponInput] = useState<string>('');

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [selectedQuickSize, setSelectedQuickSize] = useState<string>('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Customer Details for Checkout
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: 'Kavitha Raman',
    phone: '+91 98401 23456',
    address: 'Flat 4B, Harmony Palms, Race Course Road',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: '641018',
  });

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  // Toast System
  const [toast, setToast] = useState<{ message: string; isSuccess: boolean } | null>(null);

  const showToast = (message: string, isSuccess = true) => {
    setToast({ message, isSuccess });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('xapic_editorial_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('xapic_editorial_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  // Lock body scroll when any drawer or modal is open
  useEffect(() => {
    if (isMobileMenuOpen || isCartOpen || isCheckoutOpen || Boolean(quickViewProduct)) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen, isCartOpen, isCheckoutOpen, quickViewProduct]);

  // Cart Operations
  const quickAddToCart = (productId: string, chosenSize: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === productId && i.size === chosenSize);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      } else {
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            size: chosenSize,
            qty: 1,
          },
        ];
      }
    });

    showToast(`Added ${product.title} (${chosenSize}) to your bag`);
    setIsCartOpen(true);
  };

  const changeQuantity = (index: number, delta: number) => {
    setCart((prev) => {
      const next = [...prev];
      if (next[index]) {
        const newQty = next[index].qty + delta;
        if (newQty <= 0) {
          next.splice(index, 1);
        } else {
          next[index] = { ...next[index], qty: newQty };
        }
      }
      return next;
    });
  };

  const removeCartItem = (index: number) => {
    setCart((prev) => {
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
    showToast('Item removed from your bag');
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from your private wish list');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to your private wish list');
        return [...prev, productId];
      }
    });
  };

  // Quick View
  const openQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setSelectedQuickSize(product.sizes[0]);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
  };

  // Coupon
  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'XAPIC10') {
      setDiscountRate(0.1);
      setCouponCode('XAPIC10');
      showToast("Coupon applied: 10% Festive savings added!");
    } else if (code === 'XAPIC100') {
      setDiscountRate(0.12);
      setCouponCode('XAPIC100');
      showToast("Coupon applied: 12% Special savings added!");
    } else {
      showToast("Invalid Coupon. Try code 'XAPIC10'", false);
    }
  };

  const removeCoupon = () => {
    setDiscountRate(0);
    setCouponCode('');
    setCouponInput('');
    showToast('Coupon removed.');
  };

  // Price Calculations
  const cartItemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = Math.round(subtotal * discountRate);
  const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);
  const shippingProgressPct = Math.min(100, Math.round((subtotal / 999) * 100));

  // Filtered & Sorted Catalog
  const filteredProducts = useMemo(() => {
    let result = products.filter((p) => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const matchesSize = !activeSize || p.sizes.includes(activeSize);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.genderLabel.toLowerCase().includes(q);

      return matchesCategory && matchesSize && matchesSearch;
    });

    if (currentSort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [activeCategory, activeSize, searchQuery, currentSort]);

  // Checkout Operations
  const openCheckout = () => {
    if (cart.length === 0) {
      showToast('Your bag is empty! Add garments first.', false);
      return;
    }
    setIsCartOpen(false);
    setCheckoutStep(1);
    setIsCheckoutOpen(true);
  };

  const processSimulatedPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      const mockId = '#XAP-' + Math.floor(10000 + Math.random() * 90000);
      const newOrder: PlacedOrder = {
        orderId: mockId,
        items: [...cart],
        shippingAddress,
        paymentMethod,
        subtotal,
        discount: discountAmount,
        shippingFee,
        total: finalTotal,
        orderDate: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        carrier: 'BlueDart Express',
        dispatchHub: 'Kangeyam Road Hub, Tiruppur',
      };
      setConfirmedOrder(newOrder);
      setCheckoutStep(3);
      setCart([]);
    }, 1400);
  };

  const downloadMockInvoice = () => {
    if (!confirmedOrder) return;
    showToast(`Generating PDF summary for ${confirmedOrder.orderId}...`);
    setTimeout(() => {
      showToast('Receipt saved to downloads.');
      window.print();
    }, 1000);
  };

  const resetAllFilters = () => {
    setActiveCategory('all');
    setActiveSize('');
    setSearchQuery('');
    setCurrentSort('featured');
  };

  const filterByTag = (tag: string) => {
    setSearchQuery(tag);
    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (appMode === 'partner') {
    return <PartnerHubApp onSwitchToStore={() => setAppMode('store')} />;
  }

  return (
    <div className="bg-[#FAF8F5] text-[#1C1917] font-sans antialiased selection:bg-[#8C7A6B] selection:text-white flex flex-col min-h-screen">
      
      {/* 1. Slim Top Announcement Bar */}
      <div className="bg-[#2E2B2A] text-[#EBE7DF] text-xs font-medium py-2.5 px-4 text-center tracking-wider uppercase flex items-center justify-center gap-3 border-b border-stone-800">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
        <span>Festive Autumn 2026 Collection &bull; Free express shipping on orders over ₹999 &bull; Direct from Tiruppur Mills</span>
      </div>

      {/* 2. Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 transition-all duration-300 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-[#1C1917] hover:text-[#8C7A6B] transition-colors"
              aria-label="Toggle menu"
            >
              <i className="fa-solid fa-bars-staggered text-xl" />
            </button>

            {/* Brand Identity */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => {
                  setActiveCategory('all');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex flex-col items-baseline leading-none group text-left"
              >
                <span className="font-serif text-3xl md:text-4xl tracking-widest font-semibold text-[#1C1917] group-hover:text-[#8C7A6B] transition-colors">
                  XAPIC
                </span>
                <span className="text-[9px] tracking-[0.35em] text-[#78716C] uppercase font-medium mt-0.5">
                  atelier &bull; kids
                </span>
              </button>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center space-x-8 text-sm font-medium text-[#78716C]">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`nav-link py-1 relative transition-colors ${
                    activeCategory === 'all' && !searchQuery ? 'text-[#1C1917] font-semibold' : 'hover:text-[#8C7A6B]'
                  }`}
                >
                  All Editions
                </button>
                <button
                  onClick={() => setActiveCategory('boys')}
                  className={`nav-link py-1 relative transition-colors ${
                    activeCategory === 'boys' ? 'text-[#1C1917] font-semibold' : 'hover:text-[#8C7A6B]'
                  }`}
                >
                  Boys (15)
                </button>
                <button
                  onClick={() => setActiveCategory('girls')}
                  className={`nav-link py-1 relative transition-colors ${
                    activeCategory === 'girls' ? 'text-[#1C1917] font-semibold' : 'hover:text-[#8C7A6B]'
                  }`}
                >
                  Girls (15)
                </button>
                <button
                  onClick={() => filterByTag('Festive')}
                  className="nav-link hover:text-[#8C7A6B] transition-colors py-1 relative"
                >
                  Festive Edit
                </button>
                <button
                  onClick={() => filterByTag('Organic')}
                  className="nav-link hover:text-[#8C7A6B] transition-colors py-1 relative"
                >
                  100% Organic
                </button>
              </nav>
            </div>

            {/* Search, Wishlist & Cart Icons */}
            <div className="flex items-center space-x-3 sm:space-x-5">
              
              {/* Live Search Input */}
              <div className="relative hidden sm:block w-48 md:w-64">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs" />
                <input
                  type="text"
                  placeholder="Search fabric, style, sizes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-1.5 text-xs bg-[#F7F6F2] border border-stone-200 rounded-full focus:outline-none focus:border-[#1C1917] focus:bg-white transition-all text-stone-800 placeholder-stone-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-xs"
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                )}
              </div>

              {/* Mobile Search Trigger */}
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className="sm:hidden p-2 text-stone-700 hover:text-black"
                aria-label="Toggle mobile search"
              >
                <i className="fa-solid fa-magnifying-glass text-lg" />
              </button>

              {/* Wishlist */}
              <button
                onClick={() => showToast(`You have ${wishlist.length} saved favorites in your private edit.`)}
                className="relative p-2 text-stone-700 hover:text-[#1C1917] transition-colors"
                title="Wishlist"
              >
                <i className={`fa-regular fa-heart text-xl ${wishlist.length > 0 ? 'text-[#A85A48]' : ''}`} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#A85A48] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Trigger Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#1C1917] text-white hover:bg-stone-800 transition-all shadow-xs active:scale-95"
                aria-label="View shopping bag"
              >
                <i className="fa-solid fa-bag-shopping text-sm" />
                <span className="text-xs font-semibold tracking-wide hidden md:inline">BAG</span>
                <span className="bg-[#E7E2D7] text-[#1C1917] text-[11px] font-bold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                  {cartItemCount}
                </span>
              </button>

              {/* Partner Hub Quick Switcher */}
              <button
                onClick={() => setAppMode('partner')}
                className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
                title="Switch to Vendor/Partner Dashboard"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Partner Hub</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar (Expandable) */}
          {isMobileSearchOpen && (
            <div className="sm:hidden pb-4 pt-1">
              <div className="relative">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs" />
                <input
                  type="text"
                  placeholder="Search dress, shirt, kurta, linen..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-stone-100 border border-stone-200 rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Menu Drawer (Side Slider from Left) - Mounted at root level outside header */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-0 drawer-backdrop transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        
        {/* Sliding Panel */}
        <div
          className={`relative w-4/5 max-w-xs sm:max-w-sm bg-white h-full h-[100dvh] shadow-2xl flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out z-10 ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Top Brand & Close */}
          <div>
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-[#FCFBFA]">
              <div>
                <span className="font-serif text-2xl font-bold tracking-wider text-[#1C1917]">
                  XAPIC
                </span>
                <p className="text-[10px] tracking-widest text-[#78716C] uppercase">
                  Tiruppur Quality Wear
                </p>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 flex items-center justify-center transition-colors"
                aria-label="Close menu"
              >
                <i className="fa-solid fa-xmark text-lg" />
              </button>
            </div>

            {/* Navigation Category Links */}
            <div className="p-6 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C7A6B] mb-2">
                Collections & Edits
              </p>

              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setIsMobileMenuOpen(false);
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full text-left font-medium text-sm py-2.5 px-3 rounded-xl transition-all flex items-center justify-between ${
                  activeCategory === 'all' && !searchQuery
                    ? 'bg-stone-900 text-white font-semibold'
                    : 'text-stone-800 hover:bg-stone-100'
                }`}
              >
                <span>All Collections</span>
                <span className="text-xs opacity-75 font-mono">30</span>
              </button>

              <button
                onClick={() => {
                  setActiveCategory('boys');
                  setSearchQuery('');
                  setIsMobileMenuOpen(false);
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full text-left font-medium text-sm py-2.5 px-3 rounded-xl transition-all flex items-center justify-between ${
                  activeCategory === 'boys'
                    ? 'bg-stone-900 text-white font-semibold'
                    : 'text-stone-800 hover:bg-stone-100'
                }`}
              >
                <span>Boys Collection</span>
                <span className="text-xs opacity-75 font-mono">15</span>
              </button>

              <button
                onClick={() => {
                  setActiveCategory('girls');
                  setSearchQuery('');
                  setIsMobileMenuOpen(false);
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full text-left font-medium text-sm py-2.5 px-3 rounded-xl transition-all flex items-center justify-between ${
                  activeCategory === 'girls'
                    ? 'bg-stone-900 text-white font-semibold'
                    : 'text-stone-800 hover:bg-stone-100'
                }`}
              >
                <span>Girls Collection</span>
                <span className="text-xs opacity-75 font-mono">15</span>
              </button>

              <button
                onClick={() => {
                  filterByTag('Festive');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left font-medium text-sm py-2.5 px-3 rounded-xl text-stone-800 hover:bg-stone-100 transition-all flex items-center justify-between"
              >
                <span>Festive & Occasion Edit</span>
                <span className="text-[10px] bg-[#A85A48]/10 text-[#A85A48] font-bold px-1.5 py-0.5 rounded">Special</span>
              </button>

              <button
                onClick={() => {
                  filterByTag('Organic');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left font-medium text-sm py-2.5 px-3 rounded-xl text-stone-800 hover:bg-stone-100 transition-all flex items-center justify-between"
              >
                <span>100% Combed Organic Cotton</span>
                <span className="text-[10px] bg-[#607261]/10 text-[#607261] font-bold px-1.5 py-0.5 rounded">GOTS</span>
              </button>
            </div>

            {/* Quick Bag & Wishlist Access inside slider */}
            <div className="px-6 pb-4 pt-1">
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 text-xs">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full flex items-center justify-between py-1.5 px-2 hover:bg-white rounded-lg transition-colors font-medium text-stone-800"
                >
                  <span className="flex items-center gap-2">
                    <i className="fa-solid fa-bag-shopping text-sm text-[#8C7A6B]" />
                    <span>View Shopping Bag</span>
                  </span>
                  <span className="bg-stone-200 font-bold px-2 py-0.5 rounded-full text-[11px]">
                    {cartItemCount}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    showToast(`You have ${wishlist.length} saved favorites in your private edit.`);
                  }}
                  className="w-full flex items-center justify-between py-1.5 px-2 hover:bg-white rounded-lg transition-colors font-medium text-stone-800"
                >
                  <span className="flex items-center gap-2">
                    <i className="fa-regular fa-heart text-sm text-[#A85A48]" />
                    <span>Saved Wishlist</span>
                  </span>
                  <span className="bg-stone-200 font-bold px-2 py-0.5 rounded-full text-[11px]">
                    {wishlist.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Sizing & Service Links */}
            <div className="px-6 py-3 border-t border-stone-100 text-xs space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C7A6B]">
                Assistance & Assurance
              </p>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast('Standard size guide: 2Y to 12Y fitted true-to-size');
                }}
                className="block text-left text-stone-600 hover:text-stone-900 py-1"
              >
                Kids Sizing & Measurement Guide
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast('7-Day Doorstep Returns available on all items');
                }}
                className="block text-left text-stone-600 hover:text-stone-900 py-1"
              >
                15-Day Free Doorstep Return & Exchange
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast('Tracking enabled for confirmed BlueDart dispatches');
                }}
                className="block text-left text-stone-600 hover:text-stone-900 py-1"
              >
                Track Live Order Status
              </button>
            </div>
            {/* Partner Hub Switcher in Mobile Menu */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setAppMode('partner');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-900 text-white font-medium text-xs flex items-center justify-between shadow-xs hover:bg-indigo-600 transition-all"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>XAPIC Partner Hub</span>
                </span>
                <span className="text-[10px] text-indigo-300 font-mono font-bold bg-slate-800 px-1.5 py-0.5 rounded">
                  #XP-882
                </span>
              </button>
            </div>
          </div>

          {/* Drawer Footer Contact */}
          <div className="p-6 border-t border-stone-200 bg-stone-50/70 text-xs text-stone-600 space-y-2">
            <div className="flex items-center gap-2 text-stone-800 font-medium">
              <i className="fa-solid fa-location-dot text-[#8C7A6B]" />
              <span>Kangeyam Road Hub, Tiruppur</span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <i className="fa-solid fa-phone text-[#607261]" />
              <a href="tel:+914212478890" className="hover:underline font-mono">+91 421 247 8890</a>
            </div>
            <p className="text-[10px] text-stone-400 pt-1">
              Direct Cotton Mill Sourcing &bull; 100% Skin Safe
            </p>
          </div>
        </div>
      </div>

      {/* 3. Hero Section */}
      <section className="relative bg-gradient-to-b from-[#F2EEE9] to-[#FAF8F5] border-b border-stone-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Hero Text */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs tracking-wider uppercase text-[#2E2B2A]">
                <span className="w-2 h-2 rounded-full bg-[#607261]" />
                Crafted in Tiruppur &bull; Natural Organic Fibers
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1C1917] leading-[1.12] tracking-tight font-medium">
                Thoughtful tailoring for <span className="italic font-normal">growing minds</span> and gentle skin.
              </h1>
              <p className="text-stone-600 text-base sm:text-lg max-w-xl font-light leading-relaxed">
                Contemporary silhouettes made without harsh chemicals. Designed with breathable combed cotton, durable French seams, and playful timeless poise.
              </p>
              
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-7 py-3.5 bg-[#1C1917] text-white rounded-full text-xs font-semibold tracking-widest uppercase hover:bg-stone-800 transition-all shadow-xs hover:shadow active:scale-95"
                >
                  Explore Collection
                </button>
                <button
                  onClick={() => {
                    setActiveCategory('boys');
                    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 bg-white border border-stone-300 text-[#1C1917] rounded-full text-xs font-semibold tracking-wider uppercase hover:border-[#1C1917] transition-all"
                >
                  Shop Boys
                </button>
                <button
                  onClick={() => {
                    setActiveCategory('girls');
                    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 bg-white border border-stone-300 text-[#1C1917] rounded-full text-xs font-semibold tracking-wider uppercase hover:border-[#1C1917] transition-all"
                >
                  Shop Girls
                </button>
              </div>

              {/* Trust Badges Under Hero */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-200/80 text-xs text-stone-600 max-w-lg">
                <div>
                  <p className="font-semibold text-stone-900">100% Pure Combed</p>
                  <p className="text-[11px] text-stone-500">Knit & woven in Tiruppur</p>
                </div>
                <div>
                  <p className="font-semibold text-stone-900">Zero Scratch Labels</p>
                  <p className="text-[11px] text-stone-500">Tagless necklines</p>
                </div>
                <div>
                  <p className="font-semibold text-stone-900">Easy 7-Day Returns</p>
                  <p className="text-[11px] text-stone-500">Doorstep pickups</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Collage */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] bg-stone-200">
                  <img
                    src="https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?q=80&w=900&auto=format&fit=crop"
                    alt="XAPIC Contemporary Kids Wear"
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="editorial-badge text-[10px] tracking-widest uppercase bg-white/20 backdrop-blur-md px-2.5 py-1 rounded">
                      Volume 04
                    </span>
                    <p className="font-serif text-2xl font-medium mt-1">Autumn Capsule &bull; 2026</p>
                    <p className="text-xs text-stone-200">Featuring 30 distinct tailored essentials</p>
                  </div>
                </div>

                {/* Floating Pill Badge */}
                <div className="absolute -top-4 -left-4 bg-white/95 backdrop-blur-md shadow-lg border border-stone-200 rounded-2xl p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-[#1C1917]">
                    <i className="fa-solid fa-leaf text-base text-[#607261]" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold tracking-tight text-stone-900">GOTS Certified Cotton</p>
                    <p className="text-[10px] text-stone-500">Soft, hypoallergenic dyes</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Main Product Catalog Section */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full" id="catalogSection">
        
        {/* Section Title & Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8C7A6B] uppercase tracking-widest mb-1">
              <span className="w-6 h-px bg-[#8C7A6B]" />
              <span>Curated Wardrobe</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-medium">
              {searchQuery
                ? `Results for "${searchQuery}"`
                : activeCategory === 'boys'
                ? 'Boys Edition'
                : activeCategory === 'girls'
                ? 'Girls Edition'
                : 'All Collections'}
            </h2>
          </div>

          {/* Category Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveCategory('all')}
              className={`category-tab px-5 py-2 rounded-full text-xs font-semibold tracking-wider transition-all ${
                activeCategory === 'all'
                  ? 'bg-[#1C1917] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              All (30)
            </button>
            <button
              onClick={() => setActiveCategory('boys')}
              className={`category-tab px-5 py-2 rounded-full text-xs font-semibold tracking-wider transition-all ${
                activeCategory === 'boys'
                  ? 'bg-[#1C1917] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Boys Edition (15)
            </button>
            <button
              onClick={() => setActiveCategory('girls')}
              className={`category-tab px-5 py-2 rounded-full text-xs font-semibold tracking-wider transition-all ${
                activeCategory === 'girls'
                  ? 'bg-[#1C1917] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Girls Edition (15)
            </button>
          </div>
        </div>

        {/* Secondary Filter Bar (Sizes & Sorting) */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          
          {/* Size Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider mr-1">Age / Size:</span>
            {['', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((s) => (
              <button
                key={s || 'all'}
                onClick={() => setActiveSize(s)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  activeSize === s
                    ? 'border-stone-800 bg-stone-900 text-white'
                    : 'border-stone-200 text-stone-700 hover:border-stone-800'
                }`}
              >
                {s ? s : 'All Sizes'}
              </button>
            ))}
          </div>

          {/* Sorting Selector */}
          <div className="flex items-center justify-between md:justify-end gap-3">
            <label htmlFor="sortSelect" className="text-xs text-stone-500 font-medium whitespace-nowrap">Sort by:</label>
            <select
              id="sortSelect"
              value={currentSort}
              onChange={(e) => setCurrentSort(e.target.value as SortOption)}
              className="text-xs bg-[#F7F6F2] border border-stone-200 rounded-lg px-3 py-1.5 font-medium text-stone-800 focus:outline-none focus:border-stone-800 cursor-pointer"
            >
              <option value="featured">Editorial Picks</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <span className="text-xs text-stone-500 ml-2 font-mono">
              {filteredProducts.length} Styles
            </span>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8 my-6">
            <div className="w-16 h-16 bg-stone-100 text-stone-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <h3 className="font-serif text-2xl font-medium text-stone-800">No matching garments found</h3>
            <p className="text-sm text-stone-500 mt-1 max-w-sm mx-auto">Try clearing search keywords or selecting different size/gender options.</p>
            <button
              onClick={resetAllFilters}
              className="mt-5 px-6 py-2.5 bg-[#1C1917] text-white rounded-full text-xs font-semibold tracking-wider uppercase hover:bg-stone-800 transition-all"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredProducts.map((item) => {
              const discountPercent = Math.round(
                ((item.originalPrice - item.price) / item.originalPrice) * 100
              );
              const isWishlisted = wishlist.includes(item.id);

              return (
                <div
                  key={item.id}
                  className="group flex flex-col justify-between bg-white rounded-2xl overflow-hidden border border-stone-200/80 hover:border-stone-400 hover:shadow-lg transition-all duration-300"
                >
                  {/* Product Image Container */}
                  <div
                    className="relative aspect-product bg-stone-100 overflow-hidden cursor-pointer"
                    onClick={() => openQuickView(item)}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop';
                      }}
                    />

                    {/* Subtle Tag Pill */}
                    <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded text-stone-800 shadow-xs border border-stone-100">
                      {item.tag}
                    </span>

                    {/* Discount Tag */}
                    <span className="absolute top-2.5 right-2.5 bg-[#A85A48] text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                      -{discountPercent}%
                    </span>

                    {/* Quick View Floating Button on Hover */}
                    <div className="absolute inset-x-3 bottom-3 hidden sm:flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openQuickView(item);
                        }}
                        className="w-full py-2 bg-white/95 backdrop-blur-xs text-stone-900 text-xs font-semibold rounded-xl shadow-md hover:bg-[#1C1917] hover:text-white transition-all flex items-center justify-center gap-1.5"
                      >
                        <i className="fa-regular fa-eye text-xs" />
                        <span>Quick View</span>
                      </button>
                    </div>
                  </div>

                  {/* Details Box */}
                  <div className="p-3.5 sm:p-4 flex flex-col flex-grow justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1">
                        <span className="uppercase tracking-wider font-medium">{item.genderLabel} &bull; Tiruppur</span>
                        <span className="flex items-center gap-1 text-stone-700">
                          <i className="fa-solid fa-star text-[10px] text-amber-500" /> {item.rating}
                        </span>
                      </div>

                      <h3
                        className="font-serif text-base sm:text-lg text-stone-900 font-medium leading-snug line-clamp-1 group-hover:text-[#8C7A6B] transition-colors cursor-pointer"
                        onClick={() => openQuickView(item)}
                        title={item.title}
                      >
                        {item.title}
                      </h3>

                      {/* Price Block */}
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-mono text-sm sm:text-base font-bold text-stone-900">
                          ₹{item.price}
                        </span>
                        <span className="font-mono text-xs text-stone-400 line-through">
                          ₹{item.originalPrice}
                        </span>
                      </div>

                      {/* Size Selector Pills for Fast Add */}
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.sizes.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => quickAddToCart(item.id, s)}
                            title={`Add size ${s}`}
                            className="text-[10px] px-2 py-0.5 border border-stone-200 rounded text-stone-600 hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Add Action */}
                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center gap-2">
                      <button
                        onClick={() => quickAddToCart(item.id, item.sizes[0])}
                        className="flex-1 py-2 bg-stone-100 hover:bg-[#1C1917] hover:text-white text-stone-800 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <i className="fa-solid fa-plus text-[10px]" />
                        <span>Add ({item.sizes[0]})</span>
                      </button>
                      <button
                        onClick={() => toggleWishlist(item.id)}
                        className={`p-2 border rounded-lg transition-colors ${
                          isWishlisted
                            ? 'text-red-500 border-red-200 bg-red-50'
                            : 'border-stone-200 text-stone-400 hover:text-red-500 hover:border-stone-400'
                        }`}
                        title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                      >
                        <i className={`${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart text-xs`} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* 5. Slide-over Cart Drawer (Wardrobe Bag) */}
      <div
        className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-300 ${
          isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsCartOpen(false)} />
        
        <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
          <div
            className={`w-screen max-w-md bg-white shadow-2xl flex flex-col h-full h-[100dvh] transform transition-transform duration-300 ease-in-out ${
              isCartOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-[#FCFBFA]">
              <div className="flex items-center gap-2">
                <span className="font-serif text-2xl font-medium text-stone-900">Your Wardrobe Bag</span>
                <span className="text-xs bg-stone-200 font-semibold px-2 py-0.5 rounded-full text-stone-700">
                  {cartItemCount}
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-900 transition-colors"
                aria-label="Close cart"
              >
                <i className="fa-solid fa-xmark text-lg" />
              </button>
            </div>

            {/* Free Shipping Progress Indicator */}
            <div className="px-6 py-3 bg-stone-50 border-b border-stone-200">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-stone-700 font-medium">
                  {subtotal >= 999 ? (
                    <span className="text-emerald-700 font-bold">
                      <i className="fa-solid fa-check-circle mr-1" /> You qualify for Free Delivery
                    </span>
                  ) : (
                    `Add ₹${999 - subtotal} more for complimentary shipping`
                  )}
                </span>
                <span className="font-mono text-stone-500 font-semibold">₹999</span>
              </div>
              <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    subtotal >= 999 ? 'bg-emerald-600' : 'bg-[#607261]'
                  }`}
                  style={{ width: `${shippingProgressPct}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-stone-100">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-6 text-center text-stone-400">
                  <i className="fa-solid fa-bag-shopping text-4xl mb-3 text-stone-300" />
                  <p className="font-serif text-xl text-stone-700 mb-1">Your bag is empty</p>
                  <p className="text-xs text-stone-500 max-w-xs mb-5">
                    Explore our handcrafted boys and girls edits crafted from Tiruppur combed cotton.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-2.5 bg-stone-900 text-white rounded-full text-xs uppercase tracking-wider font-semibold hover:bg-stone-800"
                  >
                    Start Browsing
                  </button>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={`${item.id}-${item.size}`} className="flex items-center gap-3 pt-3 first:pt-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-20 object-cover object-top rounded-xl border border-stone-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif text-sm font-medium text-stone-900 truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Size: <strong className="text-stone-800">{item.size}</strong>
                      </p>
                      <p className="font-mono text-xs font-bold text-stone-900 mt-1">₹{item.price}</p>
                      
                      {/* Quantity adjustments */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border border-stone-200 rounded-md">
                          <button
                            onClick={() => changeQuantity(idx, -1)}
                            className="px-2 py-0.5 text-stone-600 hover:bg-stone-100 text-xs"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold text-stone-800 tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => changeQuantity(idx, 1)}
                            className="px-2 py-0.5 text-stone-600 hover:bg-stone-100 text-xs"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeCartItem(idx)}
                          className="text-[11px] text-stone-400 hover:text-red-600 transition-colors"
                          aria-label="Remove item"
                        >
                          <i className="fa-regular fa-trash-can" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-xs font-bold text-stone-900">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-stone-200 bg-[#FCFBFA] space-y-3">
                {/* Coupon Code Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon (Try 'XAPIC10')"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 text-xs uppercase tracking-wider px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                  />
                  <button
                    onClick={applyCoupon}
                    className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-semibold rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </div>

                {couponCode && (
                  <div className="text-xs text-emerald-700 flex items-center justify-between font-medium">
                    <span>Coupon &apos;{couponCode}&apos; applied ({Math.round(discountRate * 100)}% OFF)</span>
                    <button
                      onClick={removeCoupon}
                      className="text-stone-400 hover:text-stone-700 underline text-[10px]"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs text-stone-600 pt-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono text-stone-900">₹{subtotal}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount ({Math.round(discountRate * 100)}%)</span>
                      <span className="font-mono">-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Express Delivery</span>
                    <span className="font-mono text-stone-900">
                      {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                    </span>
                  </div>
                  <div className="border-t border-stone-200 pt-2 flex justify-between text-sm font-bold text-stone-900">
                    <span>Total Payable</span>
                    <span className="font-mono text-base">₹{finalTotal}</span>
                  </div>
                </div>

                {/* Checkout Trigger */}
                <button
                  onClick={openCheckout}
                  className="w-full py-3.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-semibold tracking-widest uppercase transition-all shadow-xs hover:shadow-md flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <i className="fa-solid fa-arrow-right text-xs" />
                </button>
                
                <div className="text-[10px] text-stone-400 text-center flex items-center justify-center gap-3 pt-1">
                  <span><i className="fa-solid fa-lock text-[9px] mr-1" /> 256-bit Encrypted</span>
                  <span>&bull;</span>
                  <span>Direct Dispatch Tiruppur Hub</span>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* 6. Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 drawer-backdrop" onClick={closeQuickView} />
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-stone-200 z-10">
              <button
                onClick={closeQuickView}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/80 backdrop-blur-xs text-stone-500 hover:text-stone-900 flex items-center justify-center"
              >
                <i className="fa-solid fa-xmark" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Image */}
                <div className="relative aspect-[3/4] bg-stone-100">
                  <img
                    src={quickViewProduct.image}
                    alt={quickViewProduct.title}
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute top-3 left-3 bg-[#1C1917] text-white text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded">
                    {quickViewProduct.tag}
                  </span>
                </div>

                {/* Product Story */}
                <div className="p-6 md:p-8 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold text-[#78716C] uppercase tracking-widest">
                      {quickViewProduct.genderLabel} Wardrobe
                    </span>
                    <h2 className="font-serif text-2xl md:text-3xl text-stone-900 mt-1 mb-2">
                      {quickViewProduct.title}
                    </h2>
                    
                    <div className="flex items-center gap-3 text-xs mb-4">
                      <span className="text-amber-500">
                        <i className="fa-solid fa-star" /> {quickViewProduct.rating}
                      </span>
                      <span className="text-stone-400">({quickViewProduct.reviewsCount} verified reviews)</span>
                      <span className="text-stone-300">&bull;</span>
                      <span className="text-emerald-700 font-medium">In Stock (Tiruppur Hub)</span>
                    </div>

                    <div className="flex items-baseline gap-3 mb-4">
                      <span className="font-mono text-2xl font-bold text-stone-900">
                        ₹{quickViewProduct.price}
                      </span>
                      <span className="font-mono text-sm text-stone-400 line-through">
                        ₹{quickViewProduct.originalPrice}
                      </span>
                      <span className="text-xs text-[#A85A48] font-bold">
                        Save ₹{quickViewProduct.originalPrice - quickViewProduct.price}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed mb-6">
                      {quickViewProduct.description}
                    </p>

                    {/* Size selector */}
                    <div className="mb-6">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-2">
                        Select Age / Size:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {quickViewProduct.sizes.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setSelectedQuickSize(s)}
                            className={`text-xs px-3 py-1.5 border rounded-lg transition-colors ${
                              selectedQuickSize === s
                                ? 'border-stone-900 bg-stone-900 text-white font-semibold'
                                : 'border-stone-300 text-stone-700 hover:border-stone-700'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        quickAddToCart(quickViewProduct.id, selectedQuickSize || quickViewProduct.sizes[0]);
                        closeQuickView();
                      }}
                      className="w-full py-3.5 bg-[#1C1917] text-white rounded-xl text-xs font-semibold uppercase tracking-widest hover:bg-stone-800 transition-all flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-bag-shopping" />
                      <span>Add To Wardrobe Bag</span>
                    </button>
                    
                    <p className="text-[11px] text-stone-400 text-center flex items-center justify-center gap-2">
                      <i className="fa-solid fa-shield-cat text-[#607261]" />
                      <span>100% Skin Safe Guarantee &bull; Pre-shrunk</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. 3-Step Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsCheckoutOpen(false)} />
          
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-stone-200 z-10">
              
              {/* Modal Top Bar */}
              <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
                <div className="flex items-center gap-3">
                  <span className="font-serif text-2xl font-bold tracking-wider text-[#1C1917]">XAPIC</span>
                  <span className="text-xs text-stone-400 font-light">| Express Checkout</span>
                </div>
                <button onClick={() => setIsCheckoutOpen(false)} className="text-stone-400 hover:text-stone-800">
                  <i className="fa-solid fa-xmark text-lg" />
                </button>
              </div>

              {/* Checkout Steps */}
              <div className="p-6 md:p-8">
                {/* Step Indicators */}
                <div className="flex items-center justify-between mb-8 max-w-md mx-auto">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                        checkoutStep >= 1 ? 'bg-[#1C1917] text-white' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      1
                    </span>
                    <span className={`text-xs font-semibold ${checkoutStep === 1 ? 'text-stone-900' : 'text-stone-500'}`}>
                      Shipping
                    </span>
                  </div>
                  <div className="flex-1 h-px bg-stone-200 mx-3" />
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                        checkoutStep >= 2 ? 'bg-[#1C1917] text-white' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      2
                    </span>
                    <span className={`text-xs font-semibold ${checkoutStep === 2 ? 'text-stone-900' : 'text-stone-500'}`}>
                      Payment
                    </span>
                  </div>
                  <div className="flex-1 h-px bg-stone-200 mx-3" />
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                        checkoutStep === 3 ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      3
                    </span>
                    <span className={`text-xs font-semibold ${checkoutStep === 3 ? 'text-stone-900' : 'text-stone-500'}`}>
                      Confirmation
                    </span>
                  </div>
                </div>

                {/* STEP 1: Address Form */}
                {checkoutStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="font-serif text-xl font-medium text-stone-900">Shipping Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">Parent / Guardian Name *</label>
                        <input
                          type="text"
                          value={shippingAddress.fullName}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                          className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">Mobile Number *</label>
                        <input
                          type="tel"
                          value={shippingAddress.phone}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                          className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">Delivery Address *</label>
                      <input
                        type="text"
                        value={shippingAddress.address}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                        className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">City *</label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">State *</label>
                        <input
                          type="text"
                          value={shippingAddress.state}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                          className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">PIN Code *</label>
                        <input
                          type="text"
                          value={shippingAddress.pincode}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                          className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex justify-between items-center border-t border-stone-100">
                      <span className="text-xs text-stone-500">Order Subtotal: <strong className="text-stone-900 font-mono">₹{finalTotal}</strong></span>
                      <button
                        onClick={() => setCheckoutStep(2)}
                        className="px-6 py-2.5 bg-[#1C1917] text-white rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-all"
                      >
                        Proceed to Payment &rarr;
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Payment Simulation */}
                {checkoutStep === 2 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-medium text-stone-900">Choose Payment Method</h3>
                      <span className="text-xs font-mono font-bold text-stone-800 bg-stone-100 px-2 py-1 rounded">Amount: ₹{finalTotal}</span>
                    </div>

                    {/* Payment Options */}
                    <div className="space-y-2.5">
                      {/* UPI */}
                      <label
                        onClick={() => setPaymentMethod('upi')}
                        className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
                          paymentMethod === 'upi' ? 'border-[#1C1917] bg-stone-50' : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'upi'}
                            onChange={() => setPaymentMethod('upi')}
                            className="text-stone-900 focus:ring-stone-900"
                          />
                          <div>
                            <p className="text-xs font-bold text-stone-900">Instant UPI / QR Code</p>
                            <p className="text-[11px] text-stone-500">Google Pay, PhonePe, Paytm, BHIM</p>
                          </div>
                        </div>
                        <div className="flex gap-1 text-stone-500 text-base">
                          <i className="fa-brands fa-google-pay" />
                        </div>
                      </label>

                      {/* Cards */}
                      <label
                        onClick={() => setPaymentMethod('card')}
                        className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
                          paymentMethod === 'card' ? 'border-[#1C1917] bg-stone-50' : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'card'}
                            onChange={() => setPaymentMethod('card')}
                            className="text-stone-900 focus:ring-stone-900"
                          />
                          <div>
                            <p className="text-xs font-bold text-stone-900">Credit / Debit Card</p>
                            <p className="text-[11px] text-stone-500">Visa, MasterCard, RuPay with zero surcharge</p>
                          </div>
                        </div>
                        <div className="flex gap-2 text-stone-500 text-sm">
                          <i className="fa-brands fa-cc-visa" />
                          <i className="fa-brands fa-cc-mastercard" />
                        </div>
                      </label>

                      {/* Cash On Delivery */}
                      <label
                        onClick={() => setPaymentMethod('cod')}
                        className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
                          paymentMethod === 'cod' ? 'border-[#1C1917] bg-stone-50' : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'cod'}
                            onChange={() => setPaymentMethod('cod')}
                            className="text-stone-900 focus:ring-stone-900"
                          />
                          <div>
                            <p className="text-xs font-bold text-stone-900">Cash on Delivery (COD)</p>
                            <p className="text-[11px] text-stone-500">Pay cash or UPI at the doorstep upon arrival</p>
                          </div>
                        </div>
                        <i className="fa-solid fa-truck-ramp-box text-stone-400" />
                      </label>
                    </div>

                    {/* Simulated Note */}
                    <div className="p-3 bg-stone-100 rounded-xl text-xs text-stone-600 flex items-center gap-3">
                      <i className="fa-solid fa-shield-halved text-[#607261] text-base" />
                      <span>Test Sandbox Mode Active &bull; No real money will be charged. Click below to confirm dispatch.</span>
                    </div>

                    <div className="pt-4 flex justify-between items-center border-t border-stone-100">
                      <button
                        onClick={() => setCheckoutStep(1)}
                        className="text-xs font-medium text-stone-500 hover:text-stone-900"
                      >
                        &larr; Back to Shipping
                      </button>
                      <button
                        onClick={processSimulatedPayment}
                        disabled={isProcessingPayment}
                        className="px-7 py-3 bg-[#1C1917] text-white rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-all flex items-center gap-2"
                      >
                        {isProcessingPayment ? (
                          <>
                            <i className="fa-solid fa-circle-notch fa-spin mr-2" />
                            <span>Connecting Gateway...</span>
                          </>
                        ) : (
                          <>
                            <span>Authorize & Pay</span>
                            <i className="fa-solid fa-check text-xs" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Order Confirmation */}
                {checkoutStep === 3 && confirmedOrder && (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto text-2xl animate-bounce">
                      <i className="fa-solid fa-check" />
                    </div>
                    
                    <h3 className="font-serif text-3xl font-medium text-stone-900">Order Placed Successfully</h3>
                    <p className="text-xs text-stone-500 max-w-sm mx-auto">
                      Thank you for choosing XAPIC. Your package is now scheduled for cutting & dispatch from our Tiruppur central facility.
                    </p>
                    
                    <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 max-w-md mx-auto text-left text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-stone-500">Order Reference:</span>
                        <span className="font-mono font-bold text-stone-800">{confirmedOrder.orderId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Carrier Partner:</span>
                        <span className="font-medium text-stone-800">{confirmedOrder.carrier}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Dispatch Location:</span>
                        <span className="font-medium text-stone-800">{confirmedOrder.dispatchHub}</span>
                      </div>
                      <div className="flex justify-between border-t border-stone-200 pt-2 font-bold text-stone-900">
                        <span>Total Settled:</span>
                        <span className="font-mono text-sm">₹{confirmedOrder.total}</span>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        onClick={downloadMockInvoice}
                        className="w-full sm:w-auto px-6 py-2.5 bg-white border border-stone-300 rounded-full text-xs font-semibold uppercase tracking-wider text-stone-800 hover:border-stone-800"
                      >
                        <i className="fa-solid fa-download mr-1.5" /> Download Receipt
                      </button>
                      <button
                        onClick={() => {
                          setIsCheckoutOpen(false);
                          resetAllFilters();
                        }}
                        className="w-full sm:w-auto px-7 py-2.5 bg-[#1C1917] text-white rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-stone-800"
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="bg-[#1C1917] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-medium">
            <i
              className={`fa-solid ${
                toast.isSuccess
                  ? 'fa-circle-check text-[#607261]'
                  : 'fa-circle-exclamation text-[#A85A48]'
              } text-base`}
            />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* 9. Editorial Footer */}
      <footer className="bg-[#1C1917] text-stone-300 pt-16 pb-12 border-t border-stone-800 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-stone-800">
            
            {/* Brand Summary */}
            <div className="lg:col-span-2 space-y-4">
              <span className="font-serif text-3xl font-semibold tracking-widest text-white block">
                XAPIC
              </span>
              <p className="text-xs text-stone-400 max-w-sm leading-relaxed">
                Contemporary children&apos;s wear handcrafted with precision in India&apos;s knitwear capital, Tiruppur. Thoughtful natural materials, clean aesthetics, and gentle seam finishes.
              </p>
              <div className="flex items-center gap-3 text-stone-400 pt-2">
                <a
                  href="#instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Follow @xapickids on Instagram');
                  }}
                  className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center hover:text-white hover:bg-stone-700 transition-colors"
                  aria-label="Instagram"
                >
                  <i className="fa-brands fa-instagram text-xs" />
                </a>
                <a
                  href="#facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Follow XAPIC Kids on Facebook');
                  }}
                  className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center hover:text-white hover:bg-stone-700 transition-colors"
                  aria-label="Facebook"
                >
                  <i className="fa-brands fa-facebook-f text-xs" />
                </a>
                <a
                  href="#pinterest"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Follow XAPIC Kids Moodboards on Pinterest');
                  }}
                  className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center hover:text-white hover:bg-stone-700 transition-colors"
                  aria-label="Pinterest"
                >
                  <i className="fa-brands fa-pinterest-p text-xs" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Editions</h4>
              <ul className="space-y-2.5 text-xs text-stone-400">
                <li>
                  <button
                    onClick={() => {
                      setActiveCategory('boys');
                      document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Boys Collection (15)
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setActiveCategory('girls');
                      document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Girls Collection (15)
                  </button>
                </li>
                <li>
                  <button onClick={() => filterByTag('Organic')} className="hover:text-white transition-colors">
                    Organic Cotton Line
                  </button>
                </li>
                <li>
                  <button onClick={() => filterByTag('Festive')} className="hover:text-white transition-colors">
                    Festive Occasion Sets
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' })}
                    className="hover:text-white transition-colors"
                  >
                    New Season Capsule
                  </button>
                </li>
              </ul>
            </div>

            {/* Customer Care */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Care & Services</h4>
              <ul className="space-y-2.5 text-xs text-stone-400">
                <li>
                  <button
                    onClick={() => showToast('Returns portal will open soon')}
                    className="hover:text-white transition-colors"
                  >
                    7-Day Doorstep Returns
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => showToast('Standard size guide: 2Y to 12Y fitted true-to-size')}
                    className="hover:text-white transition-colors"
                  >
                    Kids Sizing Guide
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => showToast('Tracking enabled for confirmed dispatches')}
                    className="hover:text-white transition-colors"
                  >
                    Track Order Status
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => showToast('Fabric care: Cold hand wash recommended')}
                    className="hover:text-white transition-colors"
                  >
                    Tiruppur Fabric Care
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => showToast('B2B Wholesale queries: care@xapickids.com')}
                    className="hover:text-white transition-colors"
                  >
                    Wholesale & Export
                  </button>
                </li>
              </ul>
            </div>

            {/* Tiruppur Official Address & Contact */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Central Dispatch Hub</h4>
              <address className="not-italic text-xs text-stone-400 space-y-2 leading-relaxed">
                <p className="font-semibold text-stone-200">XAPIC Apparels Private Limited</p>
                <p>SF No. 248/2, Cotton Blossom Avenue,</p>
                <p>Kangeyam Main Road,</p>
                <p>Tiruppur - 641 604, Tamil Nadu, India.</p>
                <p className="pt-2 text-stone-300">
                  <i className="fa-solid fa-phone mr-1 text-xs" /> +91 421 247 8890
                </p>
                <p className="text-stone-300">
                  <i className="fa-solid fa-envelope mr-1 text-xs" /> care@xapickids.com
                </p>
              </address>
            </div>

          </div>

          {/* Bottom Bar with Newsletter & Copyright */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-4">
              <span>&copy; 2026 XAPIC Kids Wear. All rights reserved.</span>
              <span>&bull;</span>
              <button onClick={() => showToast('Privacy Policy: Customer data is 100% encrypted.')} className="hover:underline">
                Privacy Policy
              </button>
              <span>&bull;</span>
              <button onClick={() => showToast('Terms of Service: Handcrafted quality standards.')} className="hover:underline">
                Terms of Service
              </button>
            </div>
            <div className="flex items-center gap-3 text-stone-400">
              <span>Supported: UPI &bull; RuPay &bull; NetBanking &bull; Visa &bull; COD</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Switcher back to Partner Hub */}
      <button
        onClick={() => setAppMode('partner')}
        className="fixed bottom-6 left-6 z-40 bg-slate-900/95 backdrop-blur-md hover:bg-indigo-600 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl border border-slate-700/80 flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 group"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="font-mono text-slate-300 group-hover:text-white">XAPIC Partner Hub</span>
        <span className="text-[10px] text-indigo-300 bg-slate-800 px-1.5 py-0.5 rounded font-bold">#XP-882</span>
      </button>

    </div>
  );
}
