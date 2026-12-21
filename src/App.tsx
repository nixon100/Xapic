import React, { useState, useEffect, useMemo } from 'react';
import { products } from './data/products';
import { Product, CartItem, SortOption, ShippingAddress, PlacedOrder, AuthUser } from './types';
import { fetchProducts, createOrder, registerClubMember, clearAuthToken } from './services/api';
import { PartnerHubApp } from './components/partner/PartnerHubApp';
import { XapicProductModal } from './components/XapicProductModal';
import { XapicOffersBanners } from './components/XapicOffersBanners';
import { XapicAtelierLookbook } from './components/XapicAtelierLookbook';
import { XapicBagCheckoutPage } from './components/XapicBagCheckoutPage';
import { XapicClubModal } from './components/XapicClubModal';
import { XapicPincodeModal } from './components/XapicPincodeModal';
import { AuthModal } from './components/auth/AuthModal';
import { AdminRestrictedModal } from './components/auth/AdminRestrictedModal';
import { SUBCATEGORIES_BY_GENDER, getProductSubcategory } from './data/categories';
import {
  X,
  Heart,
  User,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const formatSize = (sz: string) => sz.replace(/(\d+)\s*-\s*(\d+)/g, '$1–$2');

const XapicLogoMark = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path d="M4 4L24 14L4 24V4Z" fill="#111111" />
    <path d="M13 4L26 4L20 12L13 4Z" fill="#111111" opacity="0.18" />
  </svg>
);

export default function App() {
  // App Mode: 'partner' (Studio Admin / Partner Hub) or 'store' (Customer Storefront)
  const [appMode, setAppMode] = useState<'partner' | 'store'>('store');

  // Catalog Products (Synchronized with Backend API)
  const [productList, setProductList] = useState<Product[]>(products);

  useEffect(() => {
    fetchProducts()
      .then((liveProducts) => {
        if (liveProducts && liveProducts.length > 0) {
          setProductList(liveProducts);
        }
      })
      .catch(console.warn);
  }, []);

  // Navigation & Filtering
  const [activeCategory, setActiveCategory] = useState<'all' | 'boys' | 'girls'>('all');
  const [activeSubcategory, setActiveSubcategory] = useState<string>('all');
  const [activeSize, setActiveSize] = useState<string>('');
  const [activeColor, setActiveColor] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentSort, setCurrentSort] = useState<SortOption>('featured');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isExpandedGrid, setIsExpandedGrid] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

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

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Coupons
  const [couponCode, setCouponCode] = useState<string>('');
  const [discountRate, setDiscountRate] = useState<number>(0);
  const [couponInput, setCouponInput] = useState<string>('');

  // Full-page Store Views & Modals
  const [storeView, setStoreView] = useState<'home' | 'bag' | 'checkout'>('home');
  const [bagInitialTab, setBagInitialTab] = useState<'bag' | 'favourites'>('bag');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Location & Club Membership States
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState({ city: 'Chennai', pincode: '600001' });
  const [isClubMember, setIsClubMember] = useState(false);

  const activateClubMembership = () => {
    setIsClubMember(true);
    setCouponCode('DWL40');
    setDiscountRate(0.15);
    registerClubMember(currentUser?.phoneNumber || '+919876543210', currentUser?.name || 'Club VIP');
    showToast('XAPIC Club privilege activated — 15% savings applied.');
  };

  // Customer Details for Checkout
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: 'Kavitha Raman',
    phone: '+91 98401 23456',
    address: 'Flat 4B, Harmony Palms, Race Course Road',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: '641018',
  });

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('xapic_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialAdminHint, setAuthInitialAdminHint] = useState(false);
  const [isAdminRestrictedOpen, setIsAdminRestrictedOpen] = useState(false);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('xapic_auth_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('xapic_auth_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  const handleAccessAdminPortal = () => {
    if (currentUser && currentUser.role === 'admin') {
      setAppMode('partner');
    } else if (currentUser && currentUser.role === 'user') {
      setIsAdminRestrictedOpen(true);
    } else {
      setAuthInitialAdminHint(true);
      setIsAuthModalOpen(true);
    }
  };

  const handleLoginSuccess = (user: AuthUser, redirectAdmin: boolean) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);

    if (user.phoneNumber) {
      setShippingAddress((prev) => ({
        ...prev,
        phone: `+91 ${user.phoneNumber}`,
      }));
    }

    if (redirectAdmin || user.role === 'admin') {
      setAppMode('partner');
      showToast('Welcome, Admin. Opening XAPIC Studio Operations.');
    } else {
      setAppMode('store');
      showToast(`Signed in as @${user.username}.`);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setCurrentUser(null);
    setAppMode('store');
    showToast('Signed out of XAPIC session.');
  };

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

  useEffect(() => {
    if (isMobileMenuOpen || Boolean(quickViewProduct)) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen, quickViewProduct]);

  const openBagPage = (tab: 'bag' | 'favourites' = 'bag') => {
    setQuickViewProduct(null);
    setBagInitialTab(tab);
    setStoreView('bag');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart Operations
  const quickAddToCart = (
    productId: string,
    chosenSize: string,
    color?: string,
    openBag = false
  ) => {
    const product =
      productList.find((p) => p.id === productId) || products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === productId && i.size === chosenSize && (!color || i.color === color)
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          size: chosenSize,
          qty: 1,
          color,
        },
      ];
    });

    showToast(`Added ${product.title} (${formatSize(chosenSize)}) to bag`);
    if (openBag) {
      setQuickViewProduct(null);
      setBagInitialTab('bag');
      setStoreView('bag');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const buyNow = (productId: string, chosenSize: string, color?: string) => {
    const product =
      productList.find((p) => p.id === productId) || products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === productId && i.size === chosenSize && (!color || i.color === color)
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          size: chosenSize,
          qty: 1,
          color,
        },
      ];
    });

    setQuickViewProduct(null);
    setCheckoutStep(1);
    setStoreView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    showToast('Item removed from bag');
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from favourites');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to favourites');
      return [...prev, productId];
    });
  };

  const openQuickView = (product: Product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  // Coupon
  const applyCoupon = (codeOverride?: string) => {
    const rawCode = typeof codeOverride === 'string' ? codeOverride : couponInput;
    const code = rawCode.trim().toUpperCase();
    if (typeof codeOverride === 'string') setCouponInput(code);

    if (code === 'DWL40') {
      setDiscountRate(0.15);
      setCouponCode('DWL40');
      showToast('Coupon applied: 15% savings added.');
    } else if (code === 'XAPIC10') {
      setDiscountRate(0.1);
      setCouponCode('XAPIC10');
      showToast('Coupon applied: 10% savings added.');
    } else if (code === 'XAPIC100') {
      setDiscountRate(0.12);
      setCouponCode('XAPIC100');
      showToast('Coupon applied: 12% savings added.');
    } else {
      showToast("Invalid coupon. Try 'DWL40' or 'XAPIC10'", false);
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

  // Active storefront products
  const activeProducts = useMemo(() => {
    return (productList.length > 0 ? productList : products).filter((p) => {
      return !(
        p.status === 'disabled' ||
        p.status === 'draft' ||
        p.status === 'archived' ||
        (p as { isActive?: boolean }).isActive === false
      );
    });
  }, [productList]);

  // Unique colors across active products for the XIV color filter grid
  const availableColors = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of activeProducts) {
      for (const c of p.colors || []) {
        if (!seen.has(c.name)) {
          seen.set(c.name, c.hex);
        }
      }
    }
    return Array.from(seen.entries()).slice(0, 12);
  }, [activeProducts]);

  // Filtered & Sorted Catalog
  const filteredProducts = useMemo(() => {
    const result = activeProducts.filter((p) => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const pSubcat = getProductSubcategory(p);
      const matchesSubcategory = activeSubcategory === 'all' || pSubcat === activeSubcategory;
      const matchesSize = !activeSize || p.sizes.includes(activeSize);
      const matchesColor =
        !activeColor ||
        (p.colors || []).some((c) => c.name.toLowerCase() === activeColor.toLowerCase());
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.genderLabel.toLowerCase().includes(q);

      return matchesCategory && matchesSubcategory && matchesSize && matchesColor && matchesSearch;
    });

    if (currentSort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [activeProducts, activeCategory, activeSubcategory, activeSize, activeColor, searchQuery, currentSort]);

  // New This Week 4-card carousel slice
  const weekSlice = useMemo(() => {
    if (activeProducts.length === 0) return [];
    const count = Math.min(4, activeProducts.length);
    const items: Product[] = [];
    for (let i = 0; i < count; i++) {
      items.push(activeProducts[(weekOffset + i) % activeProducts.length]);
    }
    return items;
  }, [activeProducts, weekOffset]);

  // Checkout Operations
  const openCheckout = () => {
    if (cart.length === 0) {
      showToast('Your bag is empty. Add items first.', false);
      return;
    }
    setCheckoutStep(1);
    setStoreView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const processSimulatedPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      const mockId = 'XAP-' + Math.floor(10000 + Math.random() * 90000);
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
      createOrder(newOrder).catch((err) => console.warn('Order sync notice:', err));
    }, 1400);
  };

  const downloadMockInvoice = () => {
    if (!confirmedOrder) return;
    showToast(`Preparing receipt for ${confirmedOrder.orderId}...`);
    setTimeout(() => {
      showToast('Receipt ready.');
      window.print();
    }, 1000);
  };

  const resetAllFilters = () => {
    setActiveCategory('all');
    setActiveSubcategory('all');
    setActiveSize('');
    setActiveColor('');
    setSearchQuery('');
    setCurrentSort('featured');
  };

  const scrollToTarget = (id: string) => {
    if (storeView !== 'home') {
      setStoreView('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToCatalog = () => scrollToTarget('catalogSection');

  const handleSelectEdit = (cat: 'all' | 'boys' | 'girls', sub = 'all') => {
    setActiveCategory(cat);
    setActiveSubcategory(sub);
    scrollToCatalog();
  };

  if (appMode === 'partner') {
    return (
      <PartnerHubApp
        onSwitchToStore={() => setAppMode('store')}
        currentUser={currentUser}
        onLogout={handleLogout}
        onProductSaved={(savedProduct) => {
          setProductList((prev) => {
            const idx = prev.findIndex((p) => p.id === savedProduct.id);
            if (idx > -1) {
              const updated = [...prev];
              updated[idx] = savedProduct;
              return updated;
            }
            return [savedProduct, ...prev];
          });
        }}
      />
    );
  }

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeSubcategory !== 'all' ||
    Boolean(activeSize) ||
    Boolean(activeColor) ||
    Boolean(searchQuery.trim());

  const visibleCollections =
    isExpandedGrid || hasActiveFilters ? filteredProducts : filteredProducts.slice(0, 6);

  const recommendedProducts = activeProducts.filter(
    (p) => !cart.some((c) => c.id === p.id)
  );

  const favouriteProducts = activeProducts.filter((p) => wishlist.includes(p.id));

  // Reusable XIV Product Card renderer
  const renderXivProductCard = (item: Product) => {
    const firstColor = item.colors?.[0];
    const extraColors =
      item.colors && item.colors.length > 1 ? `+${item.colors.length - 1}` : '';
    const isFav = wishlist.includes(item.id);
    const primaryFailed = Boolean(failedImages[item.id]);

    return (
      <article
        key={item.id}
        onClick={() => openQuickView(item)}
        className="group flex flex-col cursor-pointer min-w-0"
      >
        <div className="relative bg-[#f0f1f3] border border-[#e2e2e2] aspect-[4/4.6] overflow-hidden mb-3">
          {primaryFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#f0f1f3]">
              <XapicLogoMark />
              <span className="xiv-grotesk text-xs font-semibold text-[#5e5e5e] mt-3 line-clamp-2">
                {item.title}
              </span>
            </div>
          ) : (
            <img
              src={item.image}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
              onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
            />
          )}

          {/* Top-right Heart Save Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(item.id);
            }}
            aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
            className={`absolute top-2.5 right-2.5 w-8 h-8 bg-white/90 flex items-center justify-center transition-opacity cursor-pointer ${
              isFav ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 stroke-[1.7] ${
                isFav ? 'fill-[#111111] text-[#111111]' : 'text-[#111111]'
              }`}
            />
          </button>

          {/* Centered Bottom Translucent Quick-Add "+" Square Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              quickAddToCart(item.id, item.sizes[0] || '4-5Y', firstColor?.name);
            }}
            aria-label={`Quick add ${item.title}`}
            title={`Quick add (${formatSize(item.sizes[0] || '4-5Y')})`}
            className="absolute left-1/2 bottom-0 -translate-x-1/2 w-9 h-[34px] bg-[#f2f2f2]/92 hover:bg-[#111111] text-[#111111] hover:text-white flex items-center justify-center text-lg font-normal transition-colors cursor-pointer"
          >
            +
          </button>
        </div>

        {/* Unboxed XIV Metadata Row */}
        <div className="flex items-center gap-1.5 text-[12px] text-[#5e5e5e] mb-0.5 truncate">
          <span className="truncate">{item.genderLabel}</span>
          {firstColor && (
            <span
              className="w-[11px] h-[11px] border border-[#cfcfcf] inline-block shrink-0"
              style={{ backgroundColor: firstColor.hex }}
              title={firstColor.name}
            />
          )}
          {extraColors && (
            <span className="text-[11px] text-[#8a8a8a] tabular-nums">{extraColors}</span>
          )}
        </div>

        {/* Bottom Title & Price Row */}
        <div className="flex items-baseline justify-between gap-2.5">
          <h3 className="text-[13.5px] font-semibold text-[#111111] truncate">
            {item.title}
          </h3>
          <span className="xiv-grotesk text-[13.5px] font-semibold text-[#111111] whitespace-nowrap tabular-nums">
            ₹{item.price.toLocaleString('en-IN')}
          </span>
        </div>
      </article>
    );
  };

  return (
    <div className="bg-[#f5f5f5] text-[#111111] font-sans antialiased selection:bg-[#111111] selection:text-white flex flex-col min-h-screen">
      {/* =====================================================================
          1. STICKY FROSTED XIV HEADER (Single Row, 82px)
          ===================================================================== */}
      <header className="sticky top-0 z-40 w-full bg-[#f5f5f5]/88 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-9 h-[72px] sm:h-[82px] grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: Staggered Hamburger + Nav Links */}
          <div className="flex items-center gap-8 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
              className="group w-8 h-8 flex flex-col justify-center gap-[5px] py-1 px-0.5 cursor-pointer shrink-0"
            >
              <span className="block h-[1.5px] w-[22px] bg-[#111111] transition-all" />
              <span className="block h-[1.5px] w-[16px] group-hover:w-[22px] bg-[#111111] transition-all" />
              <span className="block h-[1.5px] w-[11px] group-hover:w-[22px] bg-[#111111] transition-all" />
            </button>

            <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-7">
              <button
                type="button"
                onClick={() => {
                  setStoreView('home');
                  setActiveCategory('all');
                  setActiveSubcategory('all');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                data-active={storeView === 'home' && activeCategory === 'all'}
                className="xiv-grotesk xiv-link-underline text-[14px] font-medium text-[#111111] py-1 whitespace-nowrap cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollToCatalog()}
                className="xiv-grotesk xiv-link-underline text-[14px] font-medium text-[#111111] py-1 whitespace-nowrap cursor-pointer"
              >
                Collections
              </button>
              <button
                type="button"
                onClick={() => scrollToTarget('newThisWeek')}
                className="xiv-grotesk xiv-link-underline text-[14px] font-medium text-[#111111] py-1 whitespace-nowrap cursor-pointer"
              >
                New
              </button>
              <button
                type="button"
                onClick={() => scrollToTarget('launchFilmSection')}
                className="xiv-grotesk xiv-link-underline text-[14px] font-medium text-[#111111] py-1 whitespace-nowrap cursor-pointer"
              >
                Film
              </button>
            </nav>
          </div>

          {/* Center: Geometric XAPIC Logo Mark */}
          <button
            type="button"
            onClick={() => {
              setStoreView('home');
              setActiveCategory('all');
              setActiveSubcategory('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Xapic Kids Store Home"
            className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105 cursor-pointer select-none"
          >
            <XapicLogoMark />
            <span className="hidden sm:inline font-black tracking-[-0.04em] text-[18px] text-[#111111]">
              XAPIC
            </span>
          </button>

          {/* Right: Circular Wishlist + Fused Cart Pill + Circular Account */}
          <div className="flex items-center justify-end gap-2.5 sm:gap-[18px]">
            <button
              type="button"
              onClick={() => openBagPage('favourites')}
              aria-label="Favourites"
              title="Favourites"
              className="hidden sm:inline-flex w-[42px] h-[42px] rounded-full bg-[#111111] hover:bg-[#2b2b2b] text-white items-center justify-center relative transition-transform hover:-translate-y-px cursor-pointer shrink-0"
            >
              <Heart className="w-[17px] h-[17px] stroke-[1.8]" />
              {wishlist.length > 0 && (
                <span className="absolute top-[7px] right-[7px] w-[7px] h-[7px] rounded-full bg-[#e63946]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openBagPage('bag')}
              aria-label="Shopping Bag"
              className="group inline-flex items-center cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline-flex h-[42px] px-[22px] rounded-full bg-[#111111] group-hover:bg-[#2b2b2b] text-white xiv-grotesk text-[13px] font-medium items-center transition-colors">
                Cart
              </span>
              <span className="w-[38px] h-[38px] sm:w-[42px] sm:h-[42px] rounded-full bg-white border-[4px] border-[#111111] text-[#111111] inline-flex items-center justify-center sm:-ml-1.5 relative transition-transform group-hover:scale-[1.04]">
                <ShoppingBag className="w-[16px] h-[16px] stroke-[2]" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-[6px] -right-[6px] min-w-[18px] h-[18px] px-1 rounded-full bg-[#000e8a] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartItemCount}
                  </span>
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (currentUser?.isLoggedIn) {
                  handleLogout();
                } else {
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }
              }}
              aria-label={currentUser?.isLoggedIn ? 'Sign out' : 'Account'}
              title={
                currentUser?.isLoggedIn
                  ? `Signed in as @${currentUser.username} (Click to sign out)`
                  : 'Account / Sign In'
              }
              className="w-[38px] h-[38px] sm:w-[42px] sm:h-[42px] rounded-full bg-[#111111] hover:bg-[#2b2b2b] text-white inline-flex items-center justify-center transition-transform hover:-translate-y-px cursor-pointer shrink-0"
            >
              <User className="w-[17px] h-[17px] stroke-[1.8]" />
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          1B. LEFT-SLIDING XIV NAVIGATION DRAWER
          ===================================================================== */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 drawer-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <aside
          aria-label="Site navigation"
          className={`fixed top-0 left-0 bottom-0 w-[310px] max-w-[85vw] bg-[#f5f5f5] border-r border-[#dcdcdc] px-7 py-7 flex flex-col justify-between transform transition-transform duration-260 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-9">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setStoreView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 font-black tracking-[-0.04em] text-[18px] cursor-pointer"
              >
                <XapicLogoMark />
                <span>XAPIC</span>
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 border border-[#dcdcdc] hover:border-[#111111] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-4">
              {[
                { label: 'Home', action: () => { setStoreView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
                { label: 'Collections', action: () => scrollToCatalog() },
                { label: 'New Arrivals', action: () => scrollToTarget('newThisWeek') },
                { label: 'Launch Film', action: () => scrollToTarget('launchFilmSection') },
                { label: 'Shopping Bag', action: () => openBagPage('bag') },
                { label: 'Favourites', action: () => openBagPage('favourites') },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    link.action();
                  }}
                  className="xiv-grotesk text-[20px] font-semibold tracking-[-0.02em] text-[#111111] flex items-center justify-between pb-3 border-b border-[#dcdcdc] hover:text-[#000e8a] transition-colors cursor-pointer"
                >
                  <span>{link.label}</span>
                  <span>→</span>
                </button>
              ))}
            </nav>

            <div className="mt-7 flex flex-col gap-2.5 text-[13px] tracking-[0.06em] uppercase text-[#5e5e5e]">
              <button
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); handleSelectEdit('boys'); }}
                className="text-left hover:text-[#111111] cursor-pointer"
              >
                Boys
              </button>
              <button
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); handleSelectEdit('girls'); }}
                className="text-left hover:text-[#111111] cursor-pointer"
              >
                Girls
              </button>
              <button
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); setIsClubModalOpen(true); }}
                className="text-left hover:text-[#111111] cursor-pointer"
              >
                XAPIC Club {isClubMember ? '(Active)' : '(15% Off)'}
              </button>
              <button
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); setIsPincodeModalOpen(true); }}
                className="text-left hover:text-[#111111] cursor-pointer"
              >
                Delivery PIN ({userLocation.pincode})
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#dcdcdc] space-y-2.5">
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="font-semibold">@{currentUser.username}</span>
                <button
                  type="button"
                  onClick={() => { setIsMobileMenuOpen(false); handleLogout(); }}
                  className="underline text-[#000e8a] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full h-[42px] border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white xiv-grotesk text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Account / Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => { setIsMobileMenuOpen(false); handleAccessAdminPortal(); }}
              className="w-full h-[42px] bg-[#111111] hover:bg-[#000e8a] text-white xiv-grotesk text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </aside>
      </div>

      {/* =====================================================================
          2. MAIN STOREFRONT OR BAG / CHECKOUT VIEWS
          ===================================================================== */}
      {storeView === 'bag' || storeView === 'checkout' ? (
        <XapicBagCheckoutPage
          mode={storeView}
          initialBagTab={bagInitialTab}
          cart={cart}
          favouriteProducts={favouriteProducts}
          allProducts={activeProducts}
          subtotal={subtotal}
          discountAmount={discountAmount}
          discountRate={discountRate}
          couponCode={couponCode}
          couponInput={couponInput}
          shippingFee={shippingFee}
          finalTotal={finalTotal}
          shippingProgressPct={shippingProgressPct}
          checkoutStep={checkoutStep}
          shippingAddress={shippingAddress}
          paymentMethod={paymentMethod}
          isProcessingPayment={isProcessingPayment}
          confirmedOrder={confirmedOrder}
          recommendedProducts={recommendedProducts}
          onBackToShop={() => {
            setStoreView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoToBag={() => openBagPage('bag')}
          onProceedToCheckout={openCheckout}
          onChangeQuantity={changeQuantity}
          onRemoveCartItem={removeCartItem}
          onToggleWishlist={toggleWishlist}
          onAddToCart={(productId, size, color) => quickAddToCart(productId, size, color, false)}
          onCouponInputChange={setCouponInput}
          onApplyCoupon={applyCoupon}
          onRemoveCoupon={removeCoupon}
          onSetCheckoutStep={setCheckoutStep}
          onUpdateShippingAddress={setShippingAddress}
          onSetPaymentMethod={setPaymentMethod}
          onProcessPayment={processSimulatedPayment}
          onDownloadInvoice={downloadMockInvoice}
          onOpenProduct={openQuickView}
        />
      ) : (
        <main className="flex-1 w-full">
          {/* Top Utility + NEW COLLECTION Asymmetric Hero */}
          <XapicOffersBanners
            products={activeProducts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={scrollToCatalog}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setActiveSubcategory('all');
            }}
            onSelectSubcategory={(sub) => setActiveSubcategory(sub)}
            onOpenProductModal={openQuickView}
            onGoToShop={scrollToCatalog}
          />

          {/* NEW THIS WEEK (N) 4-Column Carousel */}
          <section id="newThisWeek" className="max-w-[1200px] mx-auto px-5 sm:px-9 py-10 pb-16">
            <div className="flex items-end justify-between mb-6 gap-4">
              <h2 className="xiv-display-lg">
                NEW
                <br />
                THIS WEEK
                <span className="xiv-count-sup">({activeProducts.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  resetAllFilters();
                  setIsExpandedGrid(true);
                  scrollToCatalog();
                }}
                className="xiv-grotesk text-[13px] text-[#5e5e5e] hover:text-[#111111] border-b border-transparent hover:border-[#111111] pb-0.5 transition-colors cursor-pointer shrink-0"
              >
                See All
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {weekSlice.map((item) => renderXivProductCard(item))}
            </div>

            {activeProducts.length > 4 && (
              <div className="flex justify-center gap-2.5 mt-7">
                <button
                  type="button"
                  onClick={() =>
                    setWeekOffset(
                      (prev) => (prev - 1 + activeProducts.length) % activeProducts.length
                    )
                  }
                  aria-label="Previous week items"
                  className="w-[38px] h-[38px] border border-[#c8c8c8] hover:border-[#111111] hover:bg-[#111111] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[1.8]" />
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => (prev + 1) % activeProducts.length)}
                  aria-label="Next week items"
                  className="w-[38px] h-[38px] border border-[#c8c8c8] hover:border-[#111111] hover:bg-[#111111] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 stroke-[1.8]" />
                </button>
              </div>
            )}
          </section>

          {/* XAPIC COLLECTIONS 2026 */}
          <section id="catalogSection" className="max-w-[1200px] mx-auto px-5 sm:px-9 py-10 pb-20">
            <h2 className="xiv-display-lg">
              XAPIC
              <br />
              COLLECTIONS
              <br />
              2026
            </h2>

            {/* Toolbar matching XIV */}
            <div className="flex items-end justify-between border-b border-[#dcdcdc] pb-3 mt-6 mb-7 gap-4 flex-wrap">
              <div className="flex items-center gap-6">
                {(['all', 'boys', 'girls'] as const).map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat);
                        setActiveSubcategory('all');
                      }}
                      className={`xiv-grotesk text-[13px] py-1 transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#111111] font-bold'
                          : 'text-[#8a8a8a] font-medium hover:text-[#111111]'
                      }`}
                    >
                      {cat === 'all' ? '(ALL)' : cat === 'boys' ? 'Boys' : 'Girls'}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-start gap-8 sm:gap-12 text-[12px]">
                <div className="flex flex-col items-start gap-1">
                  <button
                    type="button"
                    onClick={() => setIsFiltersOpen((prev) => !prev)}
                    className="xiv-grotesk font-semibold text-[#111111] hover:text-[#000e8a] transition-colors cursor-pointer"
                  >
                    Filters({isFiltersOpen ? '−' : '+'})
                  </button>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-[11px] text-[#000e8a] underline cursor-pointer"
                    >
                      Reset all
                    </button>
                  )}
                </div>

                <div className="flex flex-col items-start gap-1">
                  <span className="xiv-grotesk font-semibold text-[#111111]">Sorts(−)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSort(currentSort === 'price-asc' ? 'featured' : 'price-asc')
                    }
                    className={`text-[11.5px] transition-colors cursor-pointer ${
                      currentSort === 'price-asc'
                        ? 'text-[#111111] font-semibold'
                        : 'text-[#8a8a8a] hover:text-[#111111]'
                    }`}
                  >
                    Less to more
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSort(currentSort === 'price-desc' ? 'featured' : 'price-desc')
                    }
                    className={`text-[11.5px] transition-colors cursor-pointer ${
                      currentSort === 'price-desc'
                        ? 'text-[#111111] font-semibold'
                        : 'text-[#8a8a8a] hover:text-[#111111]'
                    }`}
                  >
                    More to Less
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable XIV Filter Matrix */}
            {isFiltersOpen && (
              <div className="mb-8 pb-7 border-b border-dashed border-[#c8c8c8] grid grid-cols-1 md:grid-cols-3 gap-7">
                {/* Size Grid */}
                <div>
                  <p className="xiv-grotesk text-[13px] font-bold text-[#111111] mb-3">Size</p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((sz) => {
                      const isActive = activeSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setActiveSize(isActive ? '' : sz)}
                          className={`h-[34px] border text-[11px] font-medium transition-colors cursor-pointer tabular-nums ${
                            isActive
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#bdbdbd] text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          {formatSize(sz)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subcategory Checklist */}
                <div>
                  <p className="xiv-grotesk text-[13px] font-bold text-[#111111] mb-3">
                    Category
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUBCATEGORIES_BY_GENDER[activeCategory].map((sub) => {
                      if (sub.id === 'all') return null;
                      const subCount = activeProducts.filter((p) => {
                        const catOk = activeCategory === 'all' || p.category === activeCategory;
                        return catOk && getProductSubcategory(p) === sub.id;
                      }).length;
                      if (subCount === 0) return null;
                      const isActive = activeSubcategory === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setActiveSubcategory(isActive ? 'all' : sub.id)}
                          className={`px-3 h-[28px] border text-[10.5px] uppercase tracking-[0.04em] font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#c8c8c8] text-[#5e5e5e] hover:border-[#111111] hover:text-[#111111]'
                          }`}
                        >
                          {sub.shortLabel || sub.label}{' '}
                          <span className={isActive ? 'text-[#b4beff]' : 'text-[#000e8a]'}>
                            ({subCount})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Chips */}
                <div>
                  <p className="xiv-grotesk text-[13px] font-bold text-[#111111] mb-3">Colors</p>
                  <div className="flex flex-wrap gap-2">
                    {availableColors.map(([name, hex]) => {
                      const isActive = activeColor === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          title={name}
                          aria-label={`Filter color ${name}`}
                          onClick={() => setActiveColor(isActive ? '' : name)}
                          className={`w-[26px] h-[26px] border border-[#c6c6c6] cursor-pointer ${
                            isActive ? 'outline-2 outline-[#111111] outline-offset-2' : ''
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 3-Column Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center border border-[#dcdcdc] bg-white px-6">
                <p className="xiv-grotesk text-xs uppercase tracking-[0.14em] text-[#000e8a] font-semibold mb-2">
                  No matching pieces
                </p>
                <p className="text-sm text-[#5e5e5e] mb-6">
                  Clear your active filters to browse the full Xapic collection.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-7 h-[44px] bg-[#111111] text-white xiv-grotesk text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer hover:bg-[#000e8a] transition-colors"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-7">
                  {visibleCollections.map((item) => renderXivProductCard(item))}
                </div>

                {!hasActiveFilters && filteredProducts.length > 6 && (
                  <div className="flex justify-center mt-8">
                    <button
                      type="button"
                      onClick={() => setIsExpandedGrid((prev) => !prev)}
                      className="inline-flex flex-col items-center gap-0.5 xiv-grotesk text-[13px] text-[#5e5e5e] hover:text-[#111111] py-2 px-5 transition-colors cursor-pointer"
                    >
                      <span>{isExpandedGrid ? 'Less' : 'More'}</span>
                      {isExpandedGrid ? (
                        <ChevronUp className="w-4 h-4 stroke-[1.8]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 stroke-[1.8]" />
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Infinite-Zoom Launch Film + OUR APPROACH 4-Photo Editorial Gallery */}
          <XapicAtelierLookbook
            onOpenClubModal={() => setIsClubModalOpen(true)}
            onExploreCollection={scrollToCatalog}
            onSelectCategory={handleSelectEdit}
            isClubMember={isClubMember}
          />
        </main>
      )}

      {/* =====================================================================
          3. EXACT XIV ARCHITECTURAL FOOTER (#ececec)
          ===================================================================== */}
      <footer className="bg-[#ececec] mt-20 sm:mt-24 pt-16 sm:pt-18 pb-9 border-t border-[#e0e0e0]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-9">
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-10 md:gap-12 items-start">
            {/* Left Info & Support Columns */}
            <div className="flex flex-col gap-9">
              <div>
                <h3 className="text-[10px] tracking-[0.12em] uppercase text-[#8a8a8a] mb-3.5">
                  Info
                </h3>
                <div className="flex flex-col gap-1.5 text-[11px] tracking-[0.08em] uppercase text-[#5e5e5e]">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="text-left hover:text-[#111111] cursor-pointer w-fit"
                  >
                    Collection
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToTarget('approach')}
                    className="text-left hover:text-[#111111] cursor-pointer w-fit"
                  >
                    About
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsClubModalOpen(true)}
                    className="text-left hover:text-[#111111] cursor-pointer w-fit"
                  >
                    Club 15% Off (DWL40)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPincodeModalOpen(true)}
                    className="text-left hover:text-[#111111] cursor-pointer w-fit"
                  >
                    Delivery PIN ({userLocation.pincode})
                  </button>
                  <button
                    type="button"
                    onClick={handleAccessAdminPortal}
                    className="text-left font-semibold text-[#111111] hover:text-[#000e8a] cursor-pointer w-fit"
                  >
                    Studio Admin
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-[10px] tracking-[0.12em] uppercase text-[#8a8a8a] mb-3.5">
                  Support
                </h3>
                <div className="flex flex-col gap-1.5 text-[11px] tracking-[0.06em] uppercase text-[#5e5e5e]">
                  <a
                    href="mailto:support@xapickids.com"
                    className="hover:text-[#111111] w-fit"
                  >
                    support@xapickids.com
                  </a>
                  <span>Tiruppur 641604, TN</span>
                  <span>UPI · Cards · COD</span>
                </div>
              </div>
            </div>

            {/* Right Oversized Stacked XIV-Style XAPIC Wordmark Block */}
            <div className="flex flex-col items-start md:pl-[10%]">
              <h3 className="text-[10px] tracking-[0.12em] uppercase text-[#8a8a8a] mb-3.5">
                Craftsmanship
              </h3>
              <div className="flex items-center gap-7 mt-1">
                <div className="flex flex-col leading-[0.86] font-black text-[48px] sm:text-[56px] tracking-[-0.04em] text-[#111111] select-none">
                  <div className="flex items-center gap-1.5">
                    <svg
                      width="24"
                      height="32"
                      viewBox="0 0 24 32"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M2 2L22 16L2 30V2Z" fill="#111111" />
                    </svg>
                    <span className="text-[#111111]/8">220</span>
                  </div>
                  <div>XAPIC</div>
                  <div>GSM</div>
                </div>
                <span className="text-[11px] text-[#8a8a8a] tracking-[0.02em] max-w-[140px] leading-snug">
                  Direct from Tiruppur combed-cotton looms
                </span>
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-36 text-[11px] text-[#8a8a8a]">
            <span>&copy; {new Date().getFullYear()} Xapic Kids Store — All rights reserved</span>
            <button
              type="button"
              onClick={() =>
                showToast('Privacy: Your bag and preferences stay encrypted in your browser.')
              }
              className="hover:text-[#111111] cursor-pointer"
            >
              privacy
            </button>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          4. PRODUCT, CLUB, PINCODE & AUTH MODALS
          ===================================================================== */}
      {quickViewProduct && (
        <XapicProductModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={closeQuickView}
          onAddToCart={(productId, size, color) => quickAddToCart(productId, size, color, true)}
          onBuyNow={(productId, size, color) => buyNow(productId, size, color)}
          onToggleWishlist={toggleWishlist}
          isWishlisted={wishlist.includes(quickViewProduct.id)}
          onShowToast={showToast}
          cartItemCount={cartItemCount}
          onOpenBag={() => openBagPage('bag')}
          relatedProducts={activeProducts.filter((p) => p.id !== quickViewProduct.id).slice(0, 4)}
          onSelectRelated={(prod) => setQuickViewProduct(prod)}
        />
      )}

      <XapicClubModal
        isOpen={isClubModalOpen}
        onClose={() => setIsClubModalOpen(false)}
        onApplyClubCoupon={activateClubMembership}
        isClubActive={isClubMember}
      />

      <XapicPincodeModal
        isOpen={isPincodeModalOpen}
        onClose={() => setIsPincodeModalOpen(false)}
        currentPincode={userLocation.pincode}
        currentCity={userLocation.city}
        onSelectLocation={(pincode, city) => {
          setUserLocation({ pincode, city });
          showToast(`Delivery location set to ${city} (${pincode})`);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialAdminHint={authInitialAdminHint}
        onShowToast={showToast}
      />

      <AdminRestrictedModal
        isOpen={isAdminRestrictedOpen}
        onClose={() => setIsAdminRestrictedOpen(false)}
        currentUser={currentUser}
        onOpenAdminLogin={() => {
          setAuthInitialAdminHint(true);
          setIsAuthModalOpen(true);
        }}
      />

      {/* XIV Monochrome Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`px-4 py-3 text-[13px] xiv-grotesk flex items-center gap-2.5 shadow-lg ${
              toast.isSuccess
                ? 'bg-[#111111] text-white'
                : 'bg-[#e63946] text-white'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
