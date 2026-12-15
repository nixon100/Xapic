import React, { useState, useEffect, useMemo } from 'react';
import { products } from './data/products';
import { Product, CartItem, SortOption, ShippingAddress, PlacedOrder, AuthUser } from './types';
import { fetchProducts, createOrder, registerClubMember, clearAuthToken } from './services/api';
import { PartnerHubApp } from './components/partner/PartnerHubApp';
import { XapicProductModal } from './components/XapicProductModal';
import { XapicOffersBanners } from './components/XapicOffersBanners';
import { XapicBagCheckoutPage } from './components/XapicBagCheckoutPage';
import { XapicClubModal } from './components/XapicClubModal';
import { XapicPincodeModal } from './components/XapicPincodeModal';
import { AuthModal } from './components/auth/AuthModal';
import { AdminRestrictedModal } from './components/auth/AdminRestrictedModal';
import { SUBCATEGORIES_BY_GENDER, getProductSubcategory } from './data/categories';
import {
  Menu,
  X,
  Search,
  Heart,
  MapPin,
  User,
  LogOut,
  ArrowRight,
} from 'lucide-react';

export default function App() {
  // App Mode: 'partner' (Vendor/Partner Hub) or 'store' (Customer E-Commerce Storefront)
  const [appMode, setAppMode] = useState<'partner' | 'store'>('store');

  // Catalog Products (Synchronized with MongoDB)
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
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentSort, setCurrentSort] = useState<SortOption>('featured');
  const [gridColumns, setGridColumns] = useState<3 | 4>(4);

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

  // Full-page Store Views & Modals
  const [storeView, setStoreView] = useState<'home' | 'bag' | 'checkout'>('home');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // XAPIC Location & Club Membership States
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState({ city: 'Chennai', pincode: '600001' });
  const [isClubMember, setIsClubMember] = useState(false);

  const activateClubMembership = () => {
    setIsClubMember(true);
    setCouponCode('DWL40');
    setDiscountRate(0.15);
    registerClubMember(currentUser?.phoneNumber || '+919876543210', currentUser?.name || 'Club VIP');
    showToast('XAPIC Club VIP activated — 15% savings applied.');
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

  // User Authentication State (OTP based - No passwords)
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

  // Sync Auth User to LocalStorage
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

  // Handle Admin Portal Protected Access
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
      showToast('Welcome, Admin. Accessing XAPIC Operations Hub.');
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

  // Lock body scroll when any modal or mobile menu is open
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

  const openBagPage = () => {
    setQuickViewProduct(null);
    setStoreView('bag');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart Operations
  const quickAddToCart = (productId: string, chosenSize: string, color?: string) => {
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
            color,
          },
        ];
      }
    });

    showToast(`Added ${product.title} (${chosenSize}${color ? ` · ${color}` : ''}) to bag`);
    setQuickViewProduct(null);
    setStoreView('bag');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
            color,
          },
        ];
      }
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
        showToast('Removed from saved archive');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to wishlist');
        return [...prev, productId];
      }
    });
  };

  // Quick View
  const openQuickView = (product: Product) => {
    setQuickViewProduct(product);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
  };

  // Coupon
  const applyCoupon = (codeOverride?: string) => {
    const rawCode = typeof codeOverride === 'string' ? codeOverride : couponInput;
    const code = rawCode.trim().toUpperCase();
    if (typeof codeOverride === 'string') {
      setCouponInput(code);
    }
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

  // Active storefront products (excludes temporarily disabled, draft, or archived items)
  const activeProducts = useMemo(() => {
    return (productList.length > 0 ? productList : products).filter((p) => {
      return !(
        p.status === 'disabled' ||
        p.status === 'draft' ||
        p.status === 'archived' ||
        (p as any).isActive === false
      );
    });
  }, [productList]);

  // Filtered & Sorted Catalog
  const filteredProducts = useMemo(() => {
    const result = activeProducts.filter((p) => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const pSubcat = getProductSubcategory(p);
      const matchesSubcategory = activeSubcategory === 'all' || pSubcat === activeSubcategory;
      const matchesSize = !activeSize || p.sizes.includes(activeSize);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.genderLabel.toLowerCase().includes(q);

      return matchesCategory && matchesSubcategory && matchesSize && matchesSearch;
    });

    if (currentSort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [activeProducts, activeCategory, activeSubcategory, activeSize, searchQuery, currentSort]);

  // Checkout Operations
  const openCheckout = () => {
    if (cart.length === 0) {
      showToast('Your bag is empty. Add garments first.', false);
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
      createOrder(newOrder).catch((err) => console.warn('Order sync notice:', err));
    }, 1400);
  };

  const downloadMockInvoice = () => {
    if (!confirmedOrder) return;
    showToast(`Generating receipt for ${confirmedOrder.orderId}...`);
    setTimeout(() => {
      showToast('Receipt ready.');
      window.print();
    }, 1000);
  };

  const resetAllFilters = () => {
    setActiveCategory('all');
    setActiveSubcategory('all');
    setActiveSize('');
    setSearchQuery('');
    setCurrentSort('featured');
  };

  const filterByTag = (tag: string) => {
    setSearchQuery(tag);
    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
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

  const featuredLookbookProduct =
    activeProducts.find((p) => p.id === 'g-sh-maroon') || activeProducts[0];

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeSubcategory !== 'all' ||
    Boolean(activeSize) ||
    Boolean(searchQuery.trim());

  const scrollToCatalog = () => {
    if (storeView !== 'home') {
      setStoreView('home');
      setTimeout(() => {
        document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const recommendedProducts = activeProducts.filter(
    (p) => !cart.some((c) => c.id === p.id)
  );

  return (
    <div className="bg-white text-[#0A0A0A] font-sans antialiased selection:bg-[#A80008] selection:text-white flex flex-col min-h-screen">
      {/* =====================================================================
          1. ARCHITECTURAL 3-ZONE STICKY HEADER
          ===================================================================== */}
      <header className="sticky top-0 z-40 h-15 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5]">
        <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark (+ Mobile Trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setStoreView('home');
                setActiveCategory('all');
                setActiveSubcategory('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-2xl sm:text-[26px] font-bold tracking-[-0.03em] text-[#0A0A0A] uppercase whitespace-nowrap shrink-0 cursor-pointer select-none"
            >
              XAPIC
            </button>
          </div>

          {/* Zone 2: Minimal Single-Line Navigation (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-8 text-[11px] font-mono uppercase tracking-[0.16em]"
          >
            <button
              onClick={() => {
                setActiveCategory('all');
                setActiveSubcategory('all');
                scrollToCatalog();
              }}
              className="whitespace-nowrap shrink-0 text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer"
            >
              New Arrivals
            </button>
            <button
              onClick={() => {
                setActiveCategory('all');
                setActiveSubcategory('all');
                scrollToCatalog();
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === 'all' && activeSubcategory === 'all'
                  ? 'text-[#A80008] font-medium'
                  : 'text-[#0A0A0A] hover:text-[#A80008]'
              }`}
            >
              Collection ({String(activeProducts.length).padStart(2, '0')})
            </button>
            <button
              onClick={() => {
                setActiveCategory('boys');
                setActiveSubcategory('all');
                scrollToCatalog();
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === 'boys'
                  ? 'text-[#A80008] font-medium'
                  : 'text-[#0A0A0A] hover:text-[#A80008]'
              }`}
            >
              Boys
            </button>
            <button
              onClick={() => {
                setActiveCategory('girls');
                setActiveSubcategory('all');
                scrollToCatalog();
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === 'girls'
                  ? 'text-[#A80008] font-medium'
                  : 'text-[#0A0A0A] hover:text-[#A80008]'
              }`}
            >
              Girls
            </button>
            <button
              onClick={handleAccessAdminPortal}
              className="whitespace-nowrap shrink-0 text-[#737373] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: Single Primary Bag CTA */}
          <button
            onClick={openBagPage}
            className={`whitespace-nowrap shrink-0 px-4 py-2 transition-colors text-[11px] font-mono uppercase tracking-[0.16em] cursor-pointer ${
              storeView === 'bag' || storeView === 'checkout'
                ? 'bg-[#A80008] text-white'
                : 'bg-[#0A0A0A] text-white hover:bg-[#A80008]'
            }`}
            aria-label="Open shopping bag"
          >
            Bag ({String(cartItemCount).padStart(2, '0')})
          </button>
        </div>
      </header>

      {/* =====================================================================
          2. MOBILE NAVIGATION DRAWER
          ===================================================================== */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 drawer-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`fixed inset-y-0 left-0 w-[85vw] max-w-xs bg-white text-[#0A0A0A] border-r border-[#E5E5E5] flex flex-col justify-between transform transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="h-15 px-5 border-b border-[#E5E5E5] flex items-center justify-between">
              <span className="font-display text-2xl font-bold tracking-[-0.03em] uppercase">
                XAPIC
              </span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-[#0A0A0A] hover:text-[#A80008] cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-6 space-y-1 border-b border-[#E5E5E5]">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373] mb-3">
                Index
              </p>
              {[
                { label: 'New Arrivals', cat: 'all' as const },
                { label: `Full Collection (${activeProducts.length})`, cat: 'all' as const },
                { label: 'Boys Archive', cat: 'boys' as const },
                { label: 'Girls Archive', cat: 'girls' as const },
              ].map((nav) => (
                <button
                  key={nav.label}
                  onClick={() => {
                    setActiveCategory(nav.cat);
                    setActiveSubcategory('all');
                    setIsMobileMenuOpen(false);
                    scrollToCatalog();
                  }}
                  className="w-full py-2.5 text-left editorial-display text-3xl text-[#0A0A0A] hover:text-[#A80008] transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>{nav.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#737373]" />
                </button>
              ))}
            </div>

            <div className="px-5 py-5 space-y-3 text-xs font-mono uppercase tracking-[0.12em]">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsPincodeModalOpen(true);
                }}
                className="w-full py-2 flex items-center justify-between text-[#0A0A0A] hover:text-[#A80008] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" />
                  {userLocation.city} ({userLocation.pincode})
                </span>
                <span className="text-[#737373]">Change</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsClubModalOpen(true);
                }}
                className="w-full py-2 flex items-center justify-between text-[#0A0A0A] hover:text-[#A80008] cursor-pointer"
              >
                <span>XAPIC Club VIP</span>
                <span className="text-[#A80008]">{isClubMember ? 'ACTIVE' : '15% OFF'}</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast(`You have ${wishlist.length} saved pieces in your wishlist.`);
                }}
                className="w-full py-2 flex items-center justify-between text-[#0A0A0A] hover:text-[#A80008] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5" />
                  Wishlist
                </span>
                <span>({String(wishlist.length).padStart(2, '0')})</span>
              </button>
            </div>
          </div>

          <div className="p-5 border-t border-[#E5E5E5] space-y-3">
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#0A0A0A]">@{currentUser.username}</span>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-[#A80008] uppercase tracking-wider underline cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full py-3 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white text-[11px] font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Sign In / Register
              </button>
            )}

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleAccessAdminPortal();
              }}
              className="w-full py-3 bg-[#0A0A0A] text-white hover:bg-[#A80008] text-[11px] font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3 & 4. FULL-PAGE STOREFRONT OR FULL-PAGE BAG / CHECKOUT
          ===================================================================== */}
      {storeView === 'bag' || storeView === 'checkout' ? (
        <XapicBagCheckoutPage
          mode={storeView}
          cart={cart}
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
          onGoToBag={openBagPage}
          onProceedToCheckout={openCheckout}
          onChangeQuantity={changeQuantity}
          onRemoveCartItem={removeCartItem}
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
        <>
          <XapicOffersBanners
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setActiveSubcategory('all');
            }}
            onSelectSubcategory={(sub) => setActiveSubcategory(sub)}
            onSelectSize={(size) => setActiveSize(size)}
            onFilterTag={filterByTag}
            onOpenProductModal={openQuickView}
            featuredProduct={featuredLookbookProduct}
            onShowToast={showToast}
            onOpenClubModal={() => setIsClubModalOpen(true)}
          />

          <main
            id="catalogSection"
            className="w-full bg-white border-t border-[#E5E5E5] flex-1"
          >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          {/* Quiet Utility Bar (Location, Club, Wishlist, Account) */}
          <div className="pb-6 mb-8 border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.14em] text-[#525252]">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <button
                onClick={() => setIsPincodeModalOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#A80008]" />
                <span>
                  Deliver to {userLocation.city} ({userLocation.pincode})
                </span>
              </button>

              <button
                onClick={() => setIsClubModalOpen(true)}
                className="hover:text-[#A80008] transition-colors cursor-pointer"
              >
                {isClubMember ? 'Club VIP Active — 15% Applied' : 'Club VIP — Unlock 15% Off'}
              </button>

              <button
                onClick={() =>
                  showToast(
                    wishlist.length > 0
                      ? `You have ${wishlist.length} saved pieces in your wishlist.`
                      : 'Tap the heart icon on any garment to save it.'
                  )
                }
                className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    wishlist.length > 0 ? 'fill-[#A80008] text-[#A80008]' : ''
                  }`}
                />
                <span>Saved ({String(wishlist.length).padStart(2, '0')})</span>
              </button>
            </div>

            <div className="flex items-center gap-5">
              {currentUser?.isLoggedIn ? (
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[#0A0A0A]">
                    <User className="w-3.5 h-3.5" />@{currentUser.username}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 text-[#A80008] hover:underline cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthInitialAdminHint(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Account / Sign In</span>
                </button>
              )}
            </div>
          </div>

          {/* Catalog Title + Search, Grid Scale & Sort */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-2">
                Tiruppur Studio Index &mdash; 2026
              </p>
              <div className="flex flex-wrap items-baseline gap-4">
                <h2 className="editorial-display text-5xl sm:text-6xl lg:text-7xl text-[#0A0A0A]">
                  {activeCategory === 'boys'
                    ? 'BOYS ARCHIVE'
                    : activeCategory === 'girls'
                    ? 'GIRLS ARCHIVE'
                    : 'COLLECTION'}
                </h2>
                <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#737373]">
                  {String(filteredProducts.length).padStart(2, '0')} Pieces
                </span>
              </div>
            </div>

            {/* Minimal Search + Grid Scale + Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-68 border-b border-[#0A0A0A] pb-1.5">
                <Search className="w-4 h-4 text-[#737373] absolute left-0 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search silhouettes, cotton, shorts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-6 pr-6 py-1 text-xs bg-transparent text-[#0A0A0A] placeholder-[#999999] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#0A0A0A] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Desktop Grid Scale Switcher (3-Col Runway vs 4-Col Index) */}
                <div className="hidden lg:inline-flex border border-[#E5E5E5]">
                  <button
                    onClick={() => setGridColumns(3)}
                    className={`px-3 py-2 text-[10px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      gridColumns === 3
                        ? 'bg-[#0A0A0A] text-white'
                        : 'bg-white text-[#737373] hover:text-[#0A0A0A]'
                    }`}
                    title="3-Column Editorial View"
                  >
                    03
                  </button>
                  <button
                    onClick={() => setGridColumns(4)}
                    className={`px-3 py-2 text-[10px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      gridColumns === 4
                        ? 'bg-[#0A0A0A] text-white'
                        : 'bg-white text-[#737373] hover:text-[#0A0A0A]'
                    }`}
                    title="4-Column Index View"
                  >
                    04
                  </button>
                </div>

                <select
                  value={currentSort}
                  onChange={(e) => setCurrentSort(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="flex-1 sm:flex-none border border-[#E5E5E5] hover:border-[#0A0A0A] bg-white px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.12em] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Architectural Filter Bar: Gender + Subcategory + Size */}
          <div className="space-y-4 pb-8 mb-10 border-b border-[#E5E5E5]">
            {/* Row 1: Primary Gender Segments + Size Rail */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex border border-[#0A0A0A]">
                {(['all', 'boys', 'girls'] as const).map((cat) => {
                  const isActive = activeCategory === cat;
                  const count =
                    cat === 'all'
                      ? activeProducts.length
                      : activeProducts.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveCategory(cat);
                        setActiveSubcategory('all');
                      }}
                      className={`px-4 sm:px-6 py-2.5 text-[11px] font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0A0A0A] text-white'
                          : 'bg-white text-[#0A0A0A] hover:bg-[#F5F5F5]'
                      }`}
                    >
                      {cat === 'all' ? 'All' : cat} ({String(count).padStart(2, '0')})
                    </button>
                  );
                })}
              </div>

              {/* Size Selector */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#737373] mr-2">
                  Size
                </span>
                {['', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((sz) => {
                  const isActive = activeSize === sz;
                  return (
                    <button
                      key={sz || 'all'}
                      onClick={() => setActiveSize(sz)}
                      className={`px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                          : 'bg-white text-[#525252] border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                      }`}
                    >
                      {sz || 'All'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Subcategory Index Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {SUBCATEGORIES_BY_GENDER[activeCategory].map((sub) => {
                  const isActive = activeSubcategory === sub.id;
                  const subCount = activeProducts.filter((p) => {
                    const catOk = activeCategory === 'all' || p.category === activeCategory;
                    const subOk = sub.id === 'all' || getProductSubcategory(p) === sub.id;
                    return catOk && subOk;
                  }).length;

                  if (sub.id !== 'all' && subCount === 0) return null;

                  return (
                    <button
                      key={sub.id}
                      onClick={() => setActiveSubcategory(sub.id)}
                      className={`px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#A80008] bg-[#A80008] text-white'
                          : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                      }`}
                    >
                      {sub.shortLabel || sub.label} ({String(subCount).padStart(2, '0')})
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  onClick={resetAllFilters}
                  className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A80008] hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center border border-[#E5E5E5] bg-[#FAFAFA] px-6">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-3">
                No Results Found
              </p>
              <h3 className="editorial-display text-4xl sm:text-5xl text-[#0A0A0A] mb-3">
                NO GARMENTS MATCH THIS FILTER
              </h3>
              <p className="text-sm text-[#525252] max-w-md mx-auto mb-8">
                Try clearing your size, category, or search term to explore the full Tiruppur
                cotton collection.
              </p>
              <button
                onClick={resetAllFilters}
                className="px-7 py-3 bg-[#0A0A0A] text-white hover:bg-[#A80008] text-[11px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                View All Styles
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 md:grid-cols-3 ${
                gridColumns === 3 ? 'lg:grid-cols-3 gap-x-6 lg:gap-x-8' : 'lg:grid-cols-4 gap-x-4 sm:gap-x-6'
              } gap-y-12 sm:gap-y-16`}
            >
              {filteredProducts.map((item, idx) => {
                const discountPercent =
                  item.originalPrice > item.price
                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                    : 0;
                const isWishlisted = wishlist.includes(item.id);
                const secondaryImage =
                  item.images && item.images.length > 1 && item.images[1] !== item.image
                    ? item.images[1]
                    : null;
                const photoCount = item.images?.length || 1;
                const indexNumber = String(idx + 1).padStart(2, '0');

                return (
                  <article
                    key={item.id}
                    onClick={() => openQuickView(item)}
                    className="group flex flex-col text-left cursor-pointer"
                  >
                    {/* Sharp 3:4 Luxury Studio Gallery Frame */}
                    <div className="relative aspect-[3/4] bg-[#F5F5F5] overflow-hidden border border-[#EDEDED] group-hover:border-[#0A0A0A] transition-colors duration-300">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className={`w-full h-full object-cover object-top transition-all duration-700 ease-out ${
                          secondaryImage
                            ? 'group-hover:opacity-0 group-hover:scale-103'
                            : 'group-hover:scale-105'
                        }`}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.opacity = '0';
                        }}
                      />

                      {secondaryImage && (
                        <img
                          src={secondaryImage}
                          alt={`${item.title} alternate studio view`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )}

                      {/* Top-Left Editorial Mark (Crimson Discount or Study Number) */}
                      <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
                        {discountPercent >= 15 ? (
                          <span className="bg-[#A80008] text-white text-[10px] font-mono uppercase tracking-[0.16em] px-2 py-0.5">
                            -{discountPercent}%
                          </span>
                        ) : (
                          <span className="bg-white/90 text-[#0A0A0A] text-[10px] font-mono uppercase tracking-[0.16em] px-2 py-0.5 border border-[#E5E5E5]">
                            NO. {indexNumber}
                          </span>
                        )}
                      </div>

                      {/* Top-Right Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(item.id);
                        }}
                        className="absolute top-3 right-3 w-8 h-8 bg-white/92 hover:bg-white border border-[#E5E5E5] flex items-center justify-center transition-colors cursor-pointer"
                        title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isWishlisted ? 'fill-[#A80008] text-[#A80008]' : 'text-[#0A0A0A]'
                          }`}
                        />
                      </button>

                      {/* Multi-Photo Editorial Counter (Reveals on Hover) */}
                      {photoCount > 1 && (
                        <span className="hidden sm:inline-block absolute bottom-12 right-3 bg-[#0A0A0A]/80 text-white text-[9px] font-mono uppercase tracking-[0.16em] px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          {String(photoCount).padStart(2, '0')} Views
                        </span>
                      )}

                      {/* Hover Quick-Add Size Drawer (1-Click Size Add on Desktop) */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="hidden sm:block absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out bg-white/96 backdrop-blur-sm border-t border-[#0A0A0A] p-2.5"
                      >
                        <div className="flex items-center justify-between mb-1.5 px-0.5">
                          <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#737373]">
                            Quick Add
                          </span>
                          <button
                            onClick={() => openQuickView(item)}
                            className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#0A0A0A] hover:text-[#A80008] cursor-pointer"
                          >
                            Inspect +
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {item.sizes.slice(0, 5).map((sz) => (
                            <button
                              key={sz}
                              onClick={() => quickAddToCart(item.id, sz, item.colors?.[0]?.name)}
                              className="flex-1 min-w-[40px] py-1 text-[10px] font-mono uppercase border border-[#E5E5E5] bg-white text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white hover:border-[#0A0A0A] transition-colors cursor-pointer"
                              title={`Add size ${sz} to bag`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Clean Unboxed Editorial Metadata */}
                    <div className="pt-3.5 flex flex-col gap-1.5">
                      {/* Line 1: Index + Category / Subcategory + Size Range */}
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.12em] text-[#737373]">
                        <span className="truncate">
                          {indexNumber} / {item.category} · {getProductSubcategory(item)}
                        </span>
                        <span className="shrink-0">
                          {item.sizes[0]}—{item.sizes[item.sizes.length - 1]}
                        </span>
                      </div>

                      {/* Line 2: Garment Name */}
                      <h3
                        className="text-[13px] sm:text-[14px] font-medium text-[#0A0A0A] leading-snug line-clamp-1 group-hover:text-[#A80008] transition-colors"
                        title={item.title}
                      >
                        {item.title}
                      </h3>

                      {/* Line 3: Pricing + Color Swatches */}
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-sm font-medium text-[#0A0A0A]">
                            ₹{item.price}
                          </span>
                          {item.originalPrice > item.price && (
                            <span className="font-mono text-xs text-[#999999] line-through">
                              ₹{item.originalPrice}
                            </span>
                          )}
                        </div>

                        {item.colors && item.colors.length > 0 && (
                          <div className="flex items-center gap-1" aria-label="Available colors">
                            {item.colors.slice(0, 4).map((c) => (
                              <span
                                key={c.name}
                                title={c.name}
                                className="w-2.5 h-2.5 border border-[#D4D4D4] inline-block"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
        </>
      )}

      {/* =====================================================================
          6. PRODUCT, CLUB, PINCODE & AUTH MODALS
          ===================================================================== */}
      {quickViewProduct && (
        <XapicProductModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={closeQuickView}
          onAddToCart={(productId, size, color) => quickAddToCart(productId, size, color)}
          onBuyNow={(productId, size, color) => buyNow(productId, size, color)}
          onToggleWishlist={toggleWishlist}
          isWishlisted={wishlist.includes(quickViewProduct.id)}
          onShowToast={showToast}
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

      {/* =====================================================================
          8. TOAST NOTIFICATION
          ===================================================================== */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div
            className={`bg-[#0A0A0A] text-white px-5 py-3.5 border-l-4 shadow-xl flex items-center gap-3 text-xs font-mono tracking-wide ${
              toast.isSuccess ? 'border-l-white' : 'border-l-[#A80008]'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* =====================================================================
          9. SWISS EDITORIAL FOOTER
          ===================================================================== */}
      <footer className="w-full bg-white border-t border-[#0A0A0A] text-[#0A0A0A]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 sm:pt-18 pb-10">
          {/* Masthead + 4-Column Index */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-[#E5E5E5]">
            <div className="lg:col-span-4 space-y-4">
              <div className="editorial-display text-6xl sm:text-7xl text-[#0A0A0A]">XAPIC</div>
              <p className="text-xs sm:text-sm text-[#525252] leading-relaxed max-w-xs">
                Modern combed-cotton essentials tailored directly at our Tiruppur looms. Built for
                clarity, comfort, and daily movement.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373] mb-4">
                  01 / Collections
                </p>
                <ul className="space-y-2.5 text-[#0A0A0A]">
                  <li>
                    <button
                      onClick={() => {
                        setActiveCategory('all');
                        setActiveSubcategory('all');
                        scrollToCatalog();
                      }}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      All Styles
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setActiveCategory('boys');
                        setActiveSubcategory('all');
                        scrollToCatalog();
                      }}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Boys Archive
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setActiveCategory('girls');
                        setActiveSubcategory('all');
                        scrollToCatalog();
                      }}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Girls Archive
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setActiveCategory('girls');
                        setActiveSubcategory('shorts');
                        scrollToCatalog();
                      }}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Cotton Shorts
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setActiveCategory('girls');
                        setActiveSubcategory('sportswear');
                        scrollToCatalog();
                      }}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Sport Bracers
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373] mb-4">
                  02 / Client Care
                </p>
                <ul className="space-y-2.5 text-[#0A0A0A]">
                  <li>
                    <button
                      onClick={() => setIsPincodeModalOpen(true)}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Delivery Pincode
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setIsClubModalOpen(true)}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Club VIP Access
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('Order dispatch tracking enabled.')}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Track Order
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => filterByTag('Cotton')}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      220 GSM Fabric Guide
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373] mb-4">
                  03 / Atelier
                </p>
                <ul className="space-y-2.5 text-[#525252]">
                  <li>Kangeyam Road</li>
                  <li>Tiruppur — 641 604</li>
                  <li>Tamil Nadu, India</li>
                  <li>100% Skin-Safe Cotton</li>
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373] mb-4">
                  04 / Account
                </p>
                <ul className="space-y-2.5 text-[#0A0A0A]">
                  <li>
                    <button
                      onClick={() => {
                        setAuthInitialAdminHint(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      {currentUser?.isLoggedIn ? `@${currentUser.username}` : 'Sign In / OTP'}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={openBagPage}
                      className="hover:text-[#A80008] transition-colors cursor-pointer"
                    >
                      Shopping Bag ({cartItemCount})
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={handleAccessAdminPortal}
                      className="text-[#A80008] font-medium hover:underline cursor-pointer"
                    >
                      Admin Portal
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-mono uppercase tracking-[0.16em] text-[#737373]">
            <span>&copy; 2026 XAPIC APPAREL &mdash; TIRUPPUR, INDIA</span>
            <div className="flex items-center gap-6">
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Instagram: @xapickids');
                }}
                className="hover:text-[#0A0A0A] transition-colors"
              >
                IG
              </a>
              <a
                href="#facebook"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Facebook: Xapic Apparel');
                }}
                className="hover:text-[#0A0A0A] transition-colors"
              >
                FB
              </a>
              <a
                href="#youtube"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('YouTube: Xapic Studio');
                }}
                className="hover:text-[#0A0A0A] transition-colors"
              >
                YT
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
