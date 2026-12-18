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
  Menu,
  X,
  Search,
  Heart,
  MapPin,
  User,
  LogOut,
  ArrowRight,
  ArrowUp,
  ShoppingBag,
  Star,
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
  const [gridColumns, setGridColumns] = useState<3 | 4>(3);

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

  // Track any failed image URLs cleanly so fallback editorial cards render
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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
  const [showAnnouncement, setShowAnnouncement] = useState(true);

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
        showToast('Removed from saved pieces');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to wishlist');
        return [...prev, productId];
      }
    });
  };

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

  const sidebarLinks = [
    {
      num: '01',
      label: 'Collection',
      onClick: () => {
        setActiveCategory('all');
        setActiveSubcategory('all');
        scrollToCatalog();
      },
      isActive: activeCategory === 'all' && activeSubcategory === 'all' && storeView === 'home',
    },
    {
      num: '02',
      label: 'Boys Wear',
      onClick: () => {
        setActiveCategory('boys');
        setActiveSubcategory('all');
        scrollToCatalog();
      },
      isActive: activeCategory === 'boys' && storeView === 'home',
    },
    {
      num: '03',
      label: 'Girls Wear',
      onClick: () => {
        setActiveCategory('girls');
        setActiveSubcategory('all');
        scrollToCatalog();
      },
      isActive: activeCategory === 'girls' && storeView === 'home',
    },
    {
      num: '04',
      label: 'Color Palette',
      onClick: () => scrollToTarget('colorPaletteSection'),
      isActive: false,
    },
    {
      num: '05',
      label: 'Launch Film',
      onClick: () => scrollToTarget('launchFilmSection'),
      isActive: false,
    },
    {
      num: '06',
      label: 'Tiruppur Atelier',
      onClick: () => scrollToTarget('craftSection'),
      isActive: false,
    },
  ];

  const recommendedProducts = activeProducts.filter(
    (p) => !cart.some((c) => c.id === p.id)
  );

  return (
    <div className="bg-white text-black font-sans antialiased selection:bg-[#FD4900] selection:text-white flex flex-col min-h-screen">
      {/* =====================================================================
          0. SLIM DISMISSIBLE TOP ANNOUNCEMENT BAR (NON-STICKY)
          ===================================================================== */}
      {showAnnouncement && storeView === 'home' && (
        <div className="w-full bg-black text-white text-[11px] sm:text-xs font-medium py-2 px-4 relative border-b border-white/15">
          <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-3 text-center pr-6">
            <span>
              Extra <strong className="font-semibold text-[#FA9819]">15% Off</strong> with Code{' '}
              <button
                type="button"
                onClick={() => setIsClubModalOpen(true)}
                className="underline underline-offset-2 font-semibold text-white hover:text-[#FA9819] cursor-pointer"
              >
                DWL40
              </button>{' '}
              <span className="hidden sm:inline text-white/75">
                · Free Pan-India Express Above ₹999
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* =====================================================================
          1A. MOBILE STICKY TOP HEADER (< 768px — Matches PDF Mobile Bar)
          ===================================================================== */}
      <header className="md:hidden sticky top-0 z-40 h-14 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] px-5 flex items-center justify-between gap-4">
        <button
          onClick={() => {
            setStoreView('home');
            setActiveCategory('all');
            setActiveSubcategory('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 editorial-wordmark text-xl text-black cursor-pointer select-none"
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="w-5 h-5 text-black"
          >
            <path
              d="M21 9H10.5C7.462 9 5 11.462 5 14.5C5 17.538 7.462 20 10.5 20H19M17 5L21 9L17 13"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="square"
            />
          </svg>
          <span>XAPIC</span>
        </button>

        <div className="flex items-center gap-4">
          <button
            onClick={openBagPage}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:text-[#FD4900] transition-colors cursor-pointer"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">Bag ({cartItemCount})</span>
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="text-xs font-medium text-black hover:text-[#FD4900] transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            Menu
          </button>
        </div>
      </header>

      {/* =====================================================================
          1A-TABLET. TABLET 2-ROW HORIZONTAL HEADER (768px–1023px — Matches PDF Page 3)
          ===================================================================== */}
      <header className="hidden md:block lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5]">
        <div className="px-6 h-13 flex items-center justify-between border-b border-[#E5E5E5]">
          <button
            onClick={() => {
              setStoreView('home');
              setActiveCategory('all');
              setActiveSubcategory('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 editorial-wordmark text-xl text-black cursor-pointer select-none"
          >
            <svg
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="w-5 h-5 text-black"
            >
              <path
                d="M21 9H10.5C7.462 9 5 11.462 5 14.5C5 17.538 7.462 20 10.5 20H19M17 5L21 9L17 13"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
            </svg>
            <span>XAPIC</span>
          </button>

          <div className="flex items-center gap-6 text-xs text-[#5A5A5A]">
            <button
              onClick={() => setIsClubModalOpen(true)}
              className="hover:text-black transition-colors cursor-pointer"
            >
              Club <span className="text-[#FD4900] font-semibold">15%</span>
            </button>
            <button
              onClick={() => setIsPincodeModalOpen(true)}
              className="hover:text-black transition-colors cursor-pointer"
            >
              {userLocation.pincode}
            </button>
            <button
              onClick={openBagPage}
              className="text-black font-semibold hover:text-[#FD4900] transition-colors cursor-pointer tabular-nums"
            >
              Bag ({cartItemCount})
            </button>
            {currentUser?.isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-black hover:text-[#FD4900] transition-colors cursor-pointer"
              >
                @{currentUser.username}
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="hover:text-black transition-colors cursor-pointer"
              >
                Account
              </button>
            )}
            <button
              onClick={handleAccessAdminPortal}
              className="text-black font-semibold hover:text-[#FD4900] transition-colors cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </div>

        <nav
          aria-label="Tablet Horizontal Navigation"
          className="px-6 py-2.5 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar"
        >
          {sidebarLinks.map((nav) => (
            <button
              key={nav.num}
              onClick={nav.onClick}
              className={`text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                nav.isActive ? 'text-black font-semibold' : 'text-[#5A5A5A] hover:text-black'
              }`}
            >
              <span>{nav.label}</span>
              <sup className="text-[9px] font-semibold text-[#FD4900] ml-0.5 tabular-nums">
                {nav.num}
              </sup>
            </button>
          ))}
        </nav>
      </header>

      {/* =====================================================================
          1B. MOBILE FULL-SCREEN SLIDE DRAWER (Numbered Swiss Navigation)
          ===================================================================== */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 drawer-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`fixed inset-y-0 right-0 w-[85vw] max-w-xs bg-white text-black border-l border-[#E5E5E5] flex flex-col justify-between transform transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            <div className="h-14 px-6 border-b border-[#E5E5E5] flex items-center justify-between">
              <span className="editorial-wordmark text-lg text-black">XAPIC</span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-xs font-medium text-[#5A5A5A] hover:text-black cursor-pointer"
                aria-label="Close menu"
              >
                Close
              </button>
            </div>

            <div className="px-6 py-6 space-y-3 border-b border-[#E5E5E5]">
              {sidebarLinks.map((nav) => (
                <button
                  key={nav.num}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    nav.onClick();
                  }}
                  className="w-full py-1.5 text-left text-lg font-medium text-black hover:text-[#FD4900] transition-colors flex items-baseline gap-1.5 cursor-pointer"
                >
                  <span>{nav.label}</span>
                  <sup className="text-[11px] font-semibold text-[#FD4900] tabular-nums">
                    {nav.num}
                  </sup>
                </button>
              ))}
            </div>

            <div className="px-6 py-5 space-y-3 text-xs text-[#5A5A5A]">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsPincodeModalOpen(true);
                }}
                className="w-full py-1.5 flex items-center justify-between hover:text-black cursor-pointer"
              >
                <span>
                  {userLocation.city} ({userLocation.pincode})
                </span>
                <span className="underline">Change</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsClubModalOpen(true);
                }}
                className="w-full py-1.5 flex items-center justify-between hover:text-black cursor-pointer"
              >
                <span>XAPIC Club</span>
                <span className="text-[#FD4900] font-semibold">
                  {isClubMember ? 'Active' : '15% Off'}
                </span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast(`You have ${wishlist.length} saved pieces in your wishlist.`);
                }}
                className="w-full py-1.5 flex items-center justify-between hover:text-black cursor-pointer"
              >
                <span>Saved Wishlist</span>
                <span className="tabular-nums">({wishlist.length})</span>
              </button>
            </div>
          </div>

          <div className="p-6 border-t border-[#E5E5E5] space-y-3 text-xs">
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center justify-between">
                <span className="font-semibold text-black">@{currentUser.username}</span>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-[#FD4900] font-semibold underline cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full py-3 border border-black text-black hover:bg-black hover:text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Sign In / Register
              </button>
            )}

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleAccessAdminPortal();
              }}
              className="w-full py-3 bg-black text-white hover:bg-[#FD4900] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. SWISS EDITORIAL DESKTOP SIDEBAR RAIL + MAIN CONTENT COLUMN
          ===================================================================== */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Desktop Fixed Left Sidebar Rail */}
        <aside className="hidden lg:flex lg:w-[225px] xl:w-[245px] shrink-0 border-r border-[#E5E5E5] bg-white sticky top-0 h-screen flex-col justify-between z-30">
          <div>
            {/* Sidebar Brand Header Cell */}
            <div className="px-6 py-5 border-b border-[#E5E5E5]">
              <button
                onClick={() => {
                  setStoreView('home');
                  setActiveCategory('all');
                  setActiveSubcategory('all');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 editorial-wordmark text-xl text-black hover:text-[#FD4900] transition-colors cursor-pointer select-none"
              >
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  aria-hidden="true"
                  className="w-5 h-5"
                >
                  <path
                    d="M21 9H10.5C7.462 9 5 11.462 5 14.5C5 17.538 7.462 20 10.5 20H19M17 5L21 9L17 13"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="square"
                  />
                </svg>
                <span>XAPIC</span>
              </button>
            </div>

            {/* Numbered Navigation Links */}
            <nav aria-label="Primary Sidebar Navigation" className="px-6 py-6 space-y-2.5 border-b border-[#E5E5E5]">
              {sidebarLinks.map((item) => (
                <button
                  key={item.num}
                  onClick={item.onClick}
                  className={`block w-full text-left py-1 text-[14px] font-medium transition-colors cursor-pointer ${
                    item.isActive ? 'text-black font-semibold' : 'text-[#5A5A5A] hover:text-black'
                  }`}
                >
                  <span>{item.label}</span>
                  <sup className="text-[10px] font-semibold text-[#FD4900] ml-0.5 tabular-nums">
                    {item.num}
                  </sup>
                </button>
              ))}
            </nav>

            {/* Quick Sidebar Store Utilities */}
            <div className="px-6 py-5 space-y-2.5 text-xs text-[#5A5A5A]">
              <button
                onClick={openBagPage}
                className="w-full py-1 flex items-center justify-between text-black font-semibold hover:text-[#FD4900] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Shopping Bag
                </span>
                <span className="text-[#FD4900] tabular-nums">({cartItemCount})</span>
              </button>

              <button
                onClick={() => setIsClubModalOpen(true)}
                className="w-full py-1 flex items-center justify-between hover:text-black transition-colors cursor-pointer"
              >
                <span>Club 15% Off</span>
                <span className="text-[11px] font-semibold text-[#FD4900]">
                  {isClubMember ? 'Active' : 'DWL40'}
                </span>
              </button>

              <button
                onClick={() => setIsPincodeModalOpen(true)}
                className="w-full py-1 flex items-center justify-between hover:text-black transition-colors cursor-pointer"
              >
                <span className="truncate">{userLocation.city}</span>
                <span className="text-[11px] tabular-nums">{userLocation.pincode}</span>
              </button>
            </div>
          </div>

          {/* Sidebar Bottom Actions */}
          <div className="px-6 py-5 border-t border-[#E5E5E5] space-y-2.5 text-xs text-[#5A5A5A]">
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center justify-between">
                <span className="font-semibold text-black truncate">@{currentUser.username}</span>
                <button
                  onClick={handleLogout}
                  className="text-[#FD4900] hover:underline cursor-pointer shrink-0 ml-2"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="block w-full text-left hover:text-black transition-colors cursor-pointer"
              >
                Account / Sign In
              </button>
            )}

            <button
              onClick={handleAccessAdminPortal}
              className="block w-full text-left font-semibold text-black hover:text-[#FD4900] transition-colors cursor-pointer"
            >
              Studio Admin →
            </button>
          </div>
        </aside>

        {/* Main Scrolling Content Canvas */}
        <div className="flex-1 min-w-0 flex flex-col">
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
              {/* HERO GRADIENT BANNER + INTRO + CONTENTS */}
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

              {/* CHAPTER 01 · COLLECTION & SHOPPABLE PRODUCT GRID */}
              <main id="catalogSection" className="w-full bg-white flex-1">
                <div className="px-6 sm:px-10 lg:px-14 py-12 sm:py-16">
                  {/* Quiet Utility Row */}
                  <div className="pb-5 mb-8 border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A5A5A]">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                      <button
                        onClick={() => setIsPincodeModalOpen(true)}
                        className="inline-flex items-center gap-1.5 hover:text-black transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#FD4900]" />
                        <span>
                          Dispatch to <strong className="font-semibold text-black">{userLocation.city}</strong> ({userLocation.pincode})
                        </span>
                      </button>

                      <span aria-hidden="true" className="text-[#D4D4D4] hidden sm:inline">/</span>

                      <button
                        onClick={() => setIsClubModalOpen(true)}
                        className="hover:text-black font-medium transition-colors cursor-pointer"
                      >
                        {isClubMember ? 'Privilege Active — 15% Applied' : 'Club Pass — 15% Off (DWL40)'}
                      </button>

                      <span aria-hidden="true" className="text-[#D4D4D4] hidden sm:inline">/</span>

                      <button
                        onClick={() =>
                          showToast(
                            wishlist.length > 0
                              ? `You have ${wishlist.length} saved pieces in your wishlist.`
                              : 'Tap the heart icon on any garment to save it.'
                          )
                        }
                        className="inline-flex items-center gap-1.5 hover:text-black transition-colors cursor-pointer"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            wishlist.length > 0 ? 'fill-[#FD4900] text-[#FD4900]' : ''
                          }`}
                        />
                        <span className="tabular-nums">Saved ({wishlist.length})</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      {currentUser?.isLoggedIn ? (
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 text-black font-semibold">
                            <User className="w-3.5 h-3.5 text-[#FD4900]" />
                            @{currentUser.username}
                          </span>
                          <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1 text-[#FD4900] hover:text-black transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3 h-3" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setAuthInitialAdminHint(false);
                            setIsAuthModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 text-black hover:text-[#FD4900] font-semibold transition-colors cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>Sign In</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Chapter 01 Title + Search, Grid Scale & Sort */}
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl sm:text-3xl font-medium text-[#FD4900] tabular-nums">
                        01
                      </span>
                      <div>
                        <h2 className="editorial-display text-3xl sm:text-4xl lg:text-[2.75rem] text-black">
                          {activeCategory === 'boys'
                            ? 'Boys Collection'
                            : activeCategory === 'girls'
                            ? 'Girls Collection'
                            : 'Collection'}
                        </h2>
                        <p className="text-xs text-[#5A5A5A] mt-1 tabular-nums">
                          {filteredProducts.length} {filteredProducts.length === 1 ? 'Silhouette' : 'Silhouettes'} · 220 GSM Combed Cotton
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                      <div className="relative flex-1 sm:w-64">
                        <Search className="w-4 h-4 text-[#5A5A5A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Search tees, shorts, bracers..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-8 py-2.5 bg-[#F4F4F4] border border-[#E5E5E5] text-xs text-black placeholder-[#5A5A5A] focus:outline-none focus:border-black transition-colors"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5A5A] hover:text-black cursor-pointer"
                            aria-label="Clear search"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="hidden lg:inline-flex border border-[#E5E5E5] bg-[#F4F4F4]">
                          <button
                            onClick={() => setGridColumns(3)}
                            className={`px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                              gridColumns === 3
                                ? 'bg-black text-white'
                                : 'text-[#5A5A5A] hover:text-black'
                            }`}
                          >
                            3 Col
                          </button>
                          <button
                            onClick={() => setGridColumns(4)}
                            className={`px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                              gridColumns === 4
                                ? 'bg-black text-white'
                                : 'text-[#5A5A5A] hover:text-black'
                            }`}
                          >
                            4 Col
                          </button>
                        </div>

                        <select
                          value={currentSort}
                          onChange={(e) => setCurrentSort(e.target.value as SortOption)}
                          aria-label="Sort products"
                          className="flex-1 sm:flex-none border border-[#E5E5E5] hover:border-black bg-[#F4F4F4] px-4 py-2.5 text-xs font-semibold text-black focus:outline-none focus:border-black cursor-pointer"
                        >
                          <option value="featured">Sort: Featured</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                          <option value="rating">Top Rated</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Minimalist Swiss Filter Matrix */}
                  <div className="space-y-4 pb-8 mb-10 border-b border-[#E5E5E5]">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="inline-flex border border-[#E5E5E5] bg-[#F4F4F4]">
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
                              className={`px-5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                                isActive
                                  ? 'bg-black text-white'
                                  : 'text-[#5A5A5A] hover:text-black'
                              }`}
                            >
                              {cat === 'all' ? 'All' : cat === 'boys' ? 'Boys' : 'Girls'} ({count})
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#5A5A5A] mr-2">Size</span>
                        {['', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((sz) => {
                          const isActive = activeSize === sz;
                          return (
                            <button
                              key={sz || 'all'}
                              onClick={() => setActiveSize(sz)}
                              className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                                isActive
                                  ? 'bg-black text-white border-black'
                                  : 'bg-white text-[#5A5A5A] border-[#E5E5E5] hover:border-black hover:text-black'
                              }`}
                            >
                              {sz || 'All'}
                            </button>
                          );
                        })}
                      </div>
                    </div>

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
                              className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                                isActive
                                  ? 'border-[#FD4900] bg-[#FD4900] text-white'
                                  : 'border-[#E5E5E5] bg-white text-[#5A5A5A] hover:border-black hover:text-black'
                              }`}
                            >
                              {sub.shortLabel || sub.label} ({subCount})
                            </button>
                          );
                        })}
                      </div>

                      {hasActiveFilters && (
                        <button
                          onClick={resetAllFilters}
                          className="text-xs font-semibold text-[#FD4900] hover:text-black underline underline-offset-4 cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Architectural 3:4 Product Grid */}
                  {filteredProducts.length === 0 ? (
                    <div className="py-20 text-center border border-[#E5E5E5] bg-[#F4F4F4] px-6">
                      <p className="text-xs uppercase tracking-[0.18em] text-[#FD4900] mb-3 font-semibold">
                        No Matching Styles
                      </p>
                      <h3 className="editorial-display text-3xl sm:text-4xl text-black mb-3">
                        Refine Your Selection
                      </h3>
                      <p className="text-sm text-[#5A5A5A] max-w-md mx-auto mb-8">
                        Clear active filters to browse the complete Tiruppur 220 GSM collection.
                      </p>
                      <button
                        onClick={resetAllFilters}
                        className="px-7 py-3 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                      >
                        View All Styles
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`grid grid-cols-2 md:grid-cols-3 ${
                        gridColumns === 3
                          ? 'lg:grid-cols-3 gap-x-6 lg:gap-x-8'
                          : 'lg:grid-cols-4 gap-x-4 sm:gap-x-6'
                      } gap-y-10 sm:gap-y-12`}
                    >
                      {filteredProducts.map((item) => {
                        const discountPercent =
                          item.originalPrice > item.price
                            ? Math.round(
                                ((item.originalPrice - item.price) / item.originalPrice) * 100
                              )
                            : 0;
                        const isWishlisted = wishlist.includes(item.id);
                        const secondaryImage =
                          item.images && item.images.length > 1 && item.images[1] !== item.image
                            ? item.images[1]
                            : null;
                        const primaryFailed = Boolean(failedImages[item.id]);

                        return (
                          <article
                            key={item.id}
                            onClick={() => openQuickView(item)}
                            className="group flex flex-col text-left cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                          >
                            <div className="relative aspect-[3/4] bg-[#F4F4F4] overflow-hidden border border-[#E5E5E5] group-hover:border-black transition-colors duration-300">
                              {primaryFailed ? (
                                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F4F4F4]">
                                  <span className="editorial-wordmark text-xl text-black">
                                    XAPIC
                                  </span>
                                  <p className="text-xs font-semibold text-[#5A5A5A] mt-2 line-clamp-2">
                                    {item.title}
                                  </p>
                                </div>
                              ) : (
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
                                  onError={() =>
                                    setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                                  }
                                />
                              )}

                              {secondaryImage && !primaryFailed && (
                                <img
                                  src={secondaryImage}
                                  alt={`${item.title} alternate view`}
                                  referrerPolicy="no-referrer"
                                  loading="lazy"
                                  className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                              )}

                              {discountPercent >= 15 && (
                                <span className="absolute top-3 left-3 px-2.5 py-1 bg-black text-white text-[10px] font-semibold tracking-[0.08em] tabular-nums">
                                  {discountPercent}% OFF
                                </span>
                              )}

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleWishlist(item.id);
                                }}
                                className="absolute top-3 right-3 w-8 h-8 bg-white/95 hover:bg-white border border-[#E5E5E5] flex items-center justify-center transition-colors cursor-pointer"
                                title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                                aria-label="Toggle wishlist"
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    isWishlisted ? 'fill-[#FD4900] text-[#FD4900]' : 'text-black'
                                  }`}
                                />
                              </button>

                              {/* Quick-Add Drawer on Hover */}
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="hidden sm:block absolute inset-x-2.5 bottom-2.5 translate-y-[120%] group-hover:translate-y-0 transition-transform duration-300 ease-out bg-white border border-[#E5E5E5] p-2.5 shadow-sm"
                              >
                                <div className="flex items-center justify-between mb-1.5 px-0.5">
                                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5A5A5A]">
                                    Quick Add
                                  </span>
                                  <button
                                    onClick={() => openQuickView(item)}
                                    className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FD4900] hover:text-black cursor-pointer"
                                  >
                                    Details
                                  </button>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {item.sizes.slice(0, 5).map((sz) => (
                                    <button
                                      key={sz}
                                      onClick={() =>
                                        quickAddToCart(item.id, sz, item.colors?.[0]?.name)
                                      }
                                      className="flex-1 min-w-[40px] py-1 text-[11px] font-semibold border border-[#E5E5E5] bg-[#F4F4F4] text-black hover:bg-black hover:text-white hover:border-black transition-colors cursor-pointer tabular-nums"
                                      title={`Add size ${sz} to bag`}
                                    >
                                      {sz}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="pt-3 flex flex-col gap-1">
                              <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A5A5A]">
                                <span className="truncate font-semibold uppercase tracking-[0.06em]">
                                  XAPIC · {getProductSubcategory(item)}
                                </span>
                                <span className="shrink-0 inline-flex items-center gap-0.5 font-semibold text-black tabular-nums">
                                  <Star className="w-3 h-3 fill-[#FA9819] text-[#FA9819]" />
                                  {item.rating}
                                </span>
                              </div>

                              <h3
                                className="text-[14px] sm:text-[15px] font-semibold text-black leading-snug line-clamp-1 group-hover:text-[#FD4900] transition-colors"
                                title={item.title}
                              >
                                {item.title}
                              </h3>

                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <div className="flex items-baseline gap-2 tabular-nums">
                                  <span className="text-sm sm:text-[15px] font-semibold text-black">
                                    ₹{item.price}
                                  </span>
                                  {item.originalPrice > item.price && (
                                    <span className="text-xs text-[#8E8E8E] line-through">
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
                                        className="w-2.5 h-2.5 rounded-full border border-[#D4D4D4] inline-block"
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

              {/* CHAPTERS 02–05: PROMISE, COLOR PALETTE, INFINITE ZOOM FILM, ATELIER */}
              <XapicAtelierLookbook
                onOpenClubModal={() => setIsClubModalOpen(true)}
                onExploreCollection={scrollToCatalog}
                isClubMember={isClubMember}
              />
            </>
          )}

          {/* =====================================================================
              SWISS MINIMALIST FOOTER (Matches Redo Reference Organism)
              ===================================================================== */}
          <footer className="w-full bg-white text-black border-t border-[#E5E5E5]">
            <div className="px-6 sm:px-10 lg:px-14 py-12 sm:py-16 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#E5E5E5]">
                <div className="inline-flex items-center gap-3 editorial-wordmark text-4xl sm:text-5xl text-black">
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    aria-hidden="true"
                    className="w-8 h-8 sm:w-10 sm:h-10 text-black"
                  >
                    <path
                      d="M27 12H13C9.686 12 7 14.686 7 18C7 21.314 9.686 24 13 24H25M22 7L27 12L22 17"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="square"
                    />
                  </svg>
                  <span>XAPIC</span>
                </div>

                <div className="flex flex-wrap items-center gap-6 sm:gap-8 text-xs font-medium text-black">
                  <button
                    onClick={() => setIsClubModalOpen(true)}
                    className="hover:text-[#FD4900] transition-colors cursor-pointer"
                  >
                    Club 15% Off
                  </button>
                  <button
                    onClick={() => setIsPincodeModalOpen(true)}
                    className="hover:text-[#FD4900] transition-colors cursor-pointer"
                  >
                    Delivery PIN ({userLocation.pincode})
                  </button>
                  <button
                    onClick={openBagPage}
                    className="hover:text-[#FD4900] transition-colors cursor-pointer"
                  >
                    Bag ({cartItemCount})
                  </button>
                  <button
                    onClick={handleAccessAdminPortal}
                    className="hover:text-[#FD4900] transition-colors cursor-pointer"
                  >
                    Studio Admin
                  </button>
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center gap-1 hover:text-[#FD4900] transition-colors cursor-pointer"
                  >
                    <span>Back to top</span>
                    <ArrowUp className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-[#5A5A5A]">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <span>&copy; {new Date().getFullYear()} XAPIC</span>
                  <span>Kangeyam Road, Tiruppur 641604</span>
                  <a
                    href="mailto:support@xapickids.com"
                    className="hover:text-black transition-colors"
                  >
                    support@xapickids.com
                  </a>
                </div>

                <div className="flex items-center gap-5">
                  <span>UPI · Cards · RuPay · COD</span>
                  <span>All Rights Reserved</span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>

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
          7. CRISP EDITORIAL TOAST NOTIFICATION
          ===================================================================== */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div
            className={`px-5 py-3 shadow-xl border flex items-center gap-2.5 text-xs font-semibold ${
              toast.isSuccess
                ? 'bg-black text-white border-black'
                : 'bg-[#FFF5F2] text-[#FD4900] border-[#FD4900]'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
