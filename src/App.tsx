import React, { useState, useEffect, useMemo } from 'react';
import { products } from './data/products';
import { Product, CartItem, SortOption, ShippingAddress, PlacedOrder, AuthUser } from './types';
import { fetchProducts, createOrder, registerClubMember } from './services/api';
import { PartnerHubApp } from './components/partner/PartnerHubApp';
import { XapicProductModal } from './components/XapicProductModal';
import { XapicOffersBanners } from './components/XapicOffersBanners';
import { XapicClubModal } from './components/XapicClubModal';
import { XapicPincodeModal } from './components/XapicPincodeModal';
import { AuthModal } from './components/auth/AuthModal';
import { AdminRestrictedModal } from './components/auth/AdminRestrictedModal';
import { SUBCATEGORIES_BY_GENDER, MAIN_CATEGORY_TABS, getProductSubcategory } from './data/categories';
import { 
  Crown, 
  MapPin, 
  Truck, 
  Sparkles, 
  Percent, 
  Heart, 
  ShoppingBag, 
  ShieldCheck,
  User,
  LogIn,
  LogOut,
  Phone,
  KeyRound
} from 'lucide-react';

export default function App() {
  // App Mode: 'partner' (Vendor/Partner Hub) or 'store' (Customer E-Commerce Storefront)
  const [appMode, setAppMode] = useState<'partner' | 'store'>('store');

  // Catalog Products (Synchronized with MongoDB)
  const [productList, setProductList] = useState<Product[]>(products);

  useEffect(() => {
    fetchProducts().then((liveProducts) => {
      if (liveProducts && liveProducts.length > 0) {
        setProductList(liveProducts);
      }
    }).catch(console.warn);
  }, []);

  // Navigation & Filtering
  const [activeCategory, setActiveCategory] = useState<'all' | 'boys' | 'girls'>('all');
  const [activeSubcategory, setActiveSubcategory] = useState<string>('all');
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
    showToast('🌟 XAPIC Club VIP activated! Extra 15% Festive Discount Applied.');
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

    // Auto-update mobile number for checkout
    if (user.phoneNumber) {
      setShippingAddress((prev) => ({
        ...prev,
        phone: `+91 ${user.phoneNumber}`,
      }));
    }

    if (redirectAdmin || user.role === 'admin') {
      setAppMode('partner');
      showToast('🔐 Welcome, Admin! Accessing XAPIC Operations Hub.');
    } else {
      setAppMode('store');
      showToast(`🎉 Signed in successfully as @${user.username}. Happy shopping!`);
    }
  };

  const handleLogout = () => {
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
  const quickAddToCart = (productId: string, chosenSize: string, color?: string) => {
    const product = productList.find((p) => p.id === productId) || products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === productId && i.size === chosenSize && (!color || i.color === color));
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

    showToast(`Added ${product.title} (${chosenSize}${color ? ` - ${color}` : ''}) to your bag`);
    setIsCartOpen(true);
  };

  const buyNow = (productId: string, chosenSize: string, color?: string) => {
    quickAddToCart(productId, chosenSize, color);
    setIsCartOpen(false);
    setCheckoutStep(1);
    setIsCheckoutOpen(true);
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
    if (code === 'DWL40') {
      setDiscountRate(0.15);
      setCouponCode('DWL40');
      showToast("Coupon applied: 15% Festive savings added!");
    } else if (code === 'XAPIC10') {
      setDiscountRate(0.1);
      setCouponCode('XAPIC10');
      showToast("Coupon applied: 10% Festive savings added!");
    } else if (code === 'XAPIC100') {
      setDiscountRate(0.12);
      setCouponCode('XAPIC100');
      showToast("Coupon applied: 12% Special savings added!");
    } else {
      showToast("Invalid Coupon. Try code 'DWL40' or 'XAPIC10'", false);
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
    let result = (productList.length > 0 ? productList : products).filter((p) => {
      // Temporarily disabled or draft products are hidden from customer storefront
      if (p.status === 'disabled' || p.status === 'draft' || p.status === 'archived' || (p as any).isActive === false) {
        return false;
      }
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
  }, [activeCategory, activeSubcategory, activeSize, searchQuery, currentSort, productList]);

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
      // Persist to MongoDB backend
      createOrder(newOrder).catch((err) => console.warn('Order sync notice:', err));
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

  return (
    <div className="kiddify-bg text-white font-sans antialiased selection:bg-orange-500 selection:text-white flex flex-col min-h-screen">
      
      {/* 1. Translucent Top Announcement Bar */}
      <div className="bg-black/30 backdrop-blur-md border-b border-white/10 text-cyan-200 text-xs py-2 px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Pure Tiruppur Looms &bull; Free express delivery over ₹999 &bull; Handcrafted Softness</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              onClick={() => setIsPincodeModalOpen(true)}
              className="hidden sm:flex items-center gap-1 text-cyan-100 hover:text-white transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-300" />
              <span>{userLocation.city} ({userLocation.pincode})</span>
            </button>

            {currentUser?.isLoggedIn ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-cyan-200 font-mono font-medium">@{currentUser.username}</span>
                <button onClick={handleLogout} className="text-cyan-300 hover:text-white underline cursor-pointer">Logout</button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="text-cyan-200 hover:text-white hover:underline cursor-pointer"
              >
                Sign In
              </button>
            )}

            <button
              onClick={handleAccessAdminPortal}
              className="hidden md:inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 cursor-pointer"
              title="Admin Portal"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Glassmorphic Dribbble Header */}
      <header className="sticky top-0 z-40 bg-[#0B333B]/85 backdrop-blur-xl border-b border-white/10 shadow-2xl transition-all duration-300">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between h-18 sm:h-20 gap-4">
            
            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-white/90 hover:text-white transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              <i className="fa-solid fa-bars text-xl" />
            </button>

            {/* Dribbble Style High-Energy XAPIC Typography Logo */}
            <button
              onClick={() => {
                setActiveCategory('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 group text-left cursor-pointer select-none"
            >
              <span className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-sm">
                XAPIC
              </span>
              <span className="text-[10px] uppercase font-display tracking-widest bg-gradient-to-r from-amber-400 to-orange-400 text-stone-950 font-black px-2 py-0.5 rounded-full hidden sm:inline shadow-xs">
                KIDS
              </span>
            </button>

            {/* Clean Rounded Search Bar */}
            <div className="flex-1 max-w-md mx-2 sm:mx-6 hidden md:block">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Search kids apparel, rompers, hoodies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 text-xs bg-white/10 border border-white/20 rounded-full focus:outline-none focus:border-cyan-400 focus:bg-white/15 text-white placeholder-cyan-200/60 transition-all"
                />
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-8 text-cyan-300 hover:text-white text-xs p-1"
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                ) : null}
                <button
                  onClick={() => document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="absolute right-2.5 text-cyan-300 hover:text-white"
                  aria-label="Search"
                >
                  <i className="fa-solid fa-magnifying-glass text-xs" />
                </button>
              </div>
            </div>

            {/* Right Icons: Search (mobile), Wishlist, Bag */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5">
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className="md:hidden p-2 text-cyan-200 hover:text-white"
                aria-label="Toggle mobile search"
              >
                <i className="fa-solid fa-magnifying-glass text-lg" />
              </button>

              <button
                onClick={() => showToast(`You have ${wishlist.length} saved favorites in your wishlist.`)}
                className="relative p-2 text-cyan-200 hover:text-white transition-colors cursor-pointer"
                title="Wishlist"
              >
                <i className={`text-xl ${wishlist.length > 0 ? 'fa-solid text-rose-400 fa-heart' : 'fa-regular fa-heart'}`} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white transition-all shadow-lg shadow-orange-500/25 active:scale-95 cursor-pointer font-display font-bold"
                aria-label="View shopping bag"
              >
                <i className="fa-solid fa-bag-shopping text-xs" />
                <span className="text-xs uppercase tracking-wider hidden sm:inline">Bag</span>
                <span className="bg-white/25 text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                  {cartItemCount}
                </span>
              </button>
            </div>

          </div>

          {/* Mobile Search Bar (Expandable) */}
          {isMobileSearchOpen && (
            <div className="md:hidden pb-3 pt-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search kids apparel..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 text-xs bg-white/10 border border-white/20 rounded-full focus:outline-none focus:border-cyan-400 text-white placeholder-cyan-200/60"
                />
                <button
                  onClick={() => document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-300 hover:text-white"
                >
                  <i className="fa-solid fa-magnifying-glass text-xs" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Dribbble Clean Ribbon */}
        <div className="w-full bg-black/20 backdrop-blur-md border-t border-white/10 text-cyan-100/90 px-4 sm:px-8 lg:px-12 xl:px-16 py-2 overflow-x-auto scrollbar-none touch-pan-x">
          <nav className="flex items-center space-x-6 sm:space-x-8 text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap">
            <button
              onClick={() => {
                setActiveCategory('all');
                setActiveSubcategory('all');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeCategory === 'all' && activeSubcategory === 'all' && !searchQuery ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              All Styles
            </button>
            <button
              onClick={() => {
                setActiveCategory('boys');
                setActiveSubcategory('all');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeCategory === 'boys' && activeSubcategory === 'all' ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              Boys Squad
            </button>
            <button
              onClick={() => {
                setActiveCategory('boys');
                setActiveSubcategory('trousers');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeCategory === 'boys' && activeSubcategory === 'trousers' ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              Boys Trousers
            </button>
            <button
              onClick={() => {
                setActiveCategory('girls');
                setActiveSubcategory('all');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeCategory === 'girls' && activeSubcategory === 'all' ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              Girls Magic
            </button>
            <button
              onClick={() => {
                setActiveCategory('girls');
                setActiveSubcategory('shorts');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeCategory === 'girls' && activeSubcategory === 'shorts' ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              Girls Shorts
            </button>
            <button
              onClick={() => {
                setActiveCategory('girls');
                setActiveSubcategory('sportswear');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeCategory === 'girls' && activeSubcategory === 'sportswear' ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              Sport Bracer & Wear
            </button>
            <button
              onClick={() => {
                setActiveCategory('all');
                setActiveSubcategory('tshirts');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-all cursor-pointer ${
                activeSubcategory === 'tshirts' ? 'text-amber-300 font-extrabold border-b-2 border-amber-400' : 'text-cyan-100/70 hover:text-white'
              }`}
            >
              T-Shirts
            </button>
          </nav>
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
          className={`relative w-4/5 max-w-xs sm:max-w-sm bg-[#082E37]/95 backdrop-blur-2xl border-r border-white/15 text-white h-full h-[100dvh] shadow-2xl flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out z-10 ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Top Brand & Close */}
          <div>
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#052229]/90">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-2xl font-black tracking-tight text-white drop-shadow-sm">
                    XAPIC
                  </span>
                  <span className="text-[10px] uppercase font-display tracking-widest bg-gradient-to-r from-amber-400 to-orange-400 text-stone-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                    KIDS
                  </span>
                </div>
                <p className="text-[10px] tracking-widest text-cyan-200/70 uppercase font-mono mt-0.5">
                  Direct from Tiruppur Looms
                </p>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer"
                aria-label="Close menu"
              >
                <i className="fa-solid fa-xmark text-sm" />
              </button>
            </div>

            {/* Navigation Category Links */}
            <div className="p-6 space-y-2">
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300 mb-2">
                // Collections & Edits
              </p>

              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setIsMobileMenuOpen(false);
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full text-left font-display font-medium text-sm py-2.5 px-3 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                  activeCategory === 'all' && !searchQuery
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold shadow-lg shadow-orange-500/25'
                    : 'text-cyan-100/90 hover:bg-white/10 hover:text-white'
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
                className={`w-full text-left font-display font-medium text-sm py-2.5 px-3 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                  activeCategory === 'boys'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold shadow-lg shadow-orange-500/25'
                    : 'text-cyan-100/90 hover:bg-white/10 hover:text-white'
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
                className={`w-full text-left font-display font-medium text-sm py-2.5 px-3 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                  activeCategory === 'girls'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold shadow-lg shadow-orange-500/25'
                    : 'text-cyan-100/90 hover:bg-white/10 hover:text-white'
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
                className="w-full text-left font-display font-medium text-sm py-2.5 px-3 rounded-xl text-cyan-100/90 hover:bg-white/10 hover:text-white transition-all flex items-center justify-between cursor-pointer"
              >
                <span>Festive & Occasion Edit</span>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold px-2 py-0.5 rounded-full">Special</span>
              </button>

              <button
                onClick={() => {
                  filterByTag('Organic');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left font-display font-medium text-sm py-2.5 px-3 rounded-xl text-cyan-100/90 hover:bg-white/10 hover:text-white transition-all flex items-center justify-between cursor-pointer"
              >
                <span>100% Combed Organic Cotton</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full">GOTS</span>
              </button>
            </div>

            {/* Quick Bag & Wishlist Access inside slider */}
            <div className="px-6 pb-4 pt-1">
              <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 space-y-2 text-xs">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full flex items-center justify-between py-2 px-2.5 hover:bg-white/10 rounded-xl transition-colors font-medium text-cyan-100 hover:text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <i className="fa-solid fa-bag-shopping text-sm text-amber-300" />
                    <span>View Shopping Bag</span>
                  </span>
                  <span className="bg-orange-500 text-white font-bold px-2 py-0.5 rounded-full text-[11px] shadow-xs">
                    {cartItemCount}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    showToast(`You have ${wishlist.length} saved favorites in your private edit.`);
                  }}
                  className="w-full flex items-center justify-between py-2 px-2.5 hover:bg-white/10 rounded-xl transition-colors font-medium text-cyan-100 hover:text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <i className="fa-regular fa-heart text-sm text-rose-400" />
                    <span>Saved Wishlist</span>
                  </span>
                  <span className="bg-rose-500/80 text-white font-bold px-2 py-0.5 rounded-full text-[11px] shadow-xs">
                    {wishlist.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Sizing & Service Links */}
            <div className="px-6 py-3 border-t border-white/10 text-xs space-y-2">
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300">
                // Assistance & Assurance
              </p>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast('Standard size guide: 2Y to 12Y fitted true-to-size');
                }}
                className="block text-left text-cyan-200/70 hover:text-white py-1 transition-colors cursor-pointer"
              >
                Kids Sizing & Measurement Guide
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast('7-Day Doorstep Returns available on all items');
                }}
                className="block text-left text-cyan-200/70 hover:text-white py-1 transition-colors cursor-pointer"
              >
                15-Day Free Doorstep Return & Exchange
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  showToast('Tracking enabled for confirmed BlueDart dispatches');
                }}
                className="block text-left text-cyan-200/70 hover:text-white py-1 transition-colors cursor-pointer"
              >
                Track Live Order Status
              </button>
            </div>

            {/* User Auth in Mobile Drawer */}
            <div className="pt-2 px-6 pb-2 border-t border-white/10">
              {currentUser?.isLoggedIn ? (
                <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-cyan-400/20 text-cyan-300 flex items-center justify-center font-bold text-xs uppercase font-mono">
                      {currentUser.username.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white font-mono">@{currentUser.username}</p>
                      <span className={`text-[10px] font-black uppercase px-1.5 py-0.2 rounded ${
                        currentUser.role === 'admin' ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                      }`}>
                        {currentUser.role === 'admin' ? 'Admin Access' : 'Verified Customer'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="p-1.5 text-cyan-200/60 hover:text-rose-400 rounded-lg cursor-pointer transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setAuthInitialAdminHint(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-stone-950 font-display font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-orange-500/20 active:scale-95"
                >
                  <User className="w-4 h-4" />
                  <span>Login with Username</span>
                </button>
              )}
            </div>

            {/* Admin Portal Switcher in Mobile Menu (Protected) */}
            <div className="pt-1 px-6 pb-2">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleAccessAdminPortal();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#052026] hover:bg-[#072a33] text-white font-medium text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer border border-amber-400/40 hover:border-amber-400"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <Crown className="w-3.5 h-3.5 text-amber-400 fill-current" />
                  <span className="font-display font-bold text-amber-300">Admin Portal</span>
                </span>
                <span className="text-[10px] text-amber-300 font-mono font-medium bg-amber-400/10 border border-amber-400/30 px-1.5 py-0.5 rounded-md">
                  Secure
                </span>
              </button>
            </div>
          </div>

          {/* Drawer Footer Contact */}
          <div className="p-6 border-t border-white/10 bg-[#052229]/95 text-xs text-cyan-200/70 space-y-2">
            <div className="flex items-center gap-2 text-white font-medium">
              <i className="fa-solid fa-location-dot text-amber-400" />
              <span>Kangeyam Road Hub, Tiruppur</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-100">
              <i className="fa-solid fa-phone text-emerald-400" />
              <a href="tel:+914212478890" className="hover:underline font-mono">+91 421 247 8890</a>
            </div>
            <p className="text-[10px] text-cyan-200/50 pt-1 font-sans">
              Direct Cotton Mill Sourcing &bull; 100% Skin Safe
            </p>
          </div>
        </div>
      </div>

      {/* 3. XAPIC Top Offers Banner Experience */}
      <section className="w-full px-0 pt-0 pb-4 overflow-x-hidden">
        <XapicOffersBanners
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            setSearchQuery('');
          }}
          onSelectSize={(sz) => {
            setActiveSize(sz);
          }}
          onFilterTag={(tag) => {
            filterByTag(tag);
          }}
          onOpenProductModal={(prod) => {
            openQuickView(prod);
          }}
          featuredProduct={products.find(p => p.id === 'sw1') || products[0]}
          onShowToast={showToast}
          onOpenClubModal={() => setIsClubModalOpen(true)}
        />
      </section>

      {/* 4. Main Product Catalog Section inside Floating Ivory Pod */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="catalogSection">
        <div className="bg-[#FFFDF8] rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 shadow-2xl border border-white/80 text-stone-900">
          
          {/* Section Title & Segmented Filter Switcher */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200/80 pb-6 mb-8">
            <div>
              <span className="text-xs font-mono uppercase font-bold tracking-widest text-amber-600 block mb-1">
                // Direct From Tiruppur Looms
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 tracking-tight">
                {searchQuery
                  ? `Results for "${searchQuery}"`
                  : activeCategory === 'boys'
                  ? 'Boys Squad Collection'
                  : activeCategory === 'girls'
                  ? 'Girls Magic Collection'
                  : 'Curated Kids Garments'}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 font-sans font-medium">
                100% skin-safe combed cotton tailored for boundless comfort, play, and curiosity.
              </p>
            </div>

            {/* Segmented Category Filter Pills */}
            <div className="inline-flex p-1 bg-stone-100 rounded-full border border-stone-200 self-start md:self-auto shadow-inner">
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setActiveSubcategory('all');
                }}
                className={`px-5 py-2 text-xs font-display font-bold rounded-full transition-all cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All Styles
              </button>
              <button
                onClick={() => {
                  setActiveCategory('boys');
                  setActiveSubcategory('all');
                }}
                className={`px-5 py-2 text-xs font-display font-bold rounded-full transition-all cursor-pointer ${
                  activeCategory === 'boys'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Boys Squad
              </button>
              <button
                onClick={() => {
                  setActiveCategory('girls');
                  setActiveSubcategory('all');
                }}
                className={`px-5 py-2 text-xs font-display font-bold rounded-full transition-all cursor-pointer ${
                  activeCategory === 'girls'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Girls Magic
              </button>
            </div>
          </div>

          {/* DYNAMIC SUBCATEGORY FILTER SECTION (Boys Trousers, Girls Shorts, Sport Bracers, etc.) */}
          <div className="mb-6 pb-2">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase font-bold tracking-widest text-amber-700">
                  // Specific Category Sections:
                </span>
                <span className="text-[11px] text-stone-500 font-medium">
                  {activeCategory === 'boys' ? 'Boys Wardrobe' : activeCategory === 'girls' ? 'Girls Wardrobe' : 'Common Catalog'}
                </span>
              </div>
              {activeSubcategory !== 'all' && (
                <button
                  onClick={() => setActiveSubcategory('all')}
                  className="text-xs font-bold text-amber-600 hover:text-amber-800 underline cursor-pointer"
                >
                  Show All {activeCategory === 'boys' ? 'Boys' : activeCategory === 'girls' ? 'Girls' : 'Styles'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none touch-pan-x">
              {SUBCATEGORIES_BY_GENDER[activeCategory].map((subcat) => {
                const isActive = activeSubcategory === subcat.id;
                // Live count for this specific subcategory
                const count = (productList.length > 0 ? productList : products).filter((p) => {
                  const matchCat = activeCategory === 'all' || p.category === activeCategory;
                  const matchSub = subcat.id === 'all' || getProductSubcategory(p) === subcat.id;
                  return matchCat && matchSub;
                }).length;

                return (
                  <button
                    key={subcat.id}
                    onClick={() => setActiveSubcategory(subcat.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-display font-bold transition-all shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#072D36] text-white shadow-md border border-amber-400/60 scale-[1.02]'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200/80 hover:border-stone-300'
                    }`}
                  >
                    <i className={`fa-solid ${subcat.icon} ${isActive ? 'text-amber-300' : 'text-stone-400'}`} />
                    <span>{subcat.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      isActive ? 'bg-amber-400/25 text-amber-300' : 'bg-stone-200 text-stone-600'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Filter Bar (Sizes & Sorting) */}
          <div className="bg-stone-50 p-3 sm:p-4 rounded-2xl border border-stone-200/80 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Size Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              <span className="text-xs font-display font-bold text-stone-500 uppercase tracking-wider mr-1">Kids Age:</span>
              {['', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((s) => (
                <button
                  key={s || 'all'}
                  onClick={() => setActiveSize(s)}
                  className={`text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-display font-bold ${
                    activeSize === s
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'bg-white border border-stone-200 text-stone-700 hover:border-amber-400'
                  }`}
                >
                  {s ? s : 'All Ages'}
                </button>
              ))}
            </div>

            {/* Sorting Selector */}
            <div className="flex items-center justify-between md:justify-end gap-3">
              <label htmlFor="sortSelect" className="text-xs text-stone-500 font-display font-bold whitespace-nowrap">Sort by:</label>
              <select
                id="sortSelect"
                value={currentSort}
                onChange={(e) => setCurrentSort(e.target.value as SortOption)}
                className="text-xs bg-white border border-stone-200 rounded-full px-3.5 py-1.5 font-display font-bold text-stone-800 focus:outline-none focus:border-amber-400 cursor-pointer shadow-xs"
              >
                <option value="featured">Featured Curations</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Parent Rating</option>
              </select>
              <span className="text-xs text-stone-500 font-bold ml-1 font-mono">
                {filteredProducts.length} Styles
              </span>
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-stone-50 rounded-3xl border border-stone-200 p-8 my-6">
              <div className="w-16 h-16 bg-white text-stone-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
                <i className="fa-solid fa-magnifying-glass" />
              </div>
              <h3 className="font-display text-2xl font-bold text-stone-900">No matching apparel found</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">Try clearing search terms or selecting another age group.</p>
              <button
                onClick={resetAllFilters}
                className="mt-5 px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-full text-xs font-display font-bold tracking-wider uppercase transition-all cursor-pointer shadow-xs active:scale-95"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
              {filteredProducts.map((item) => {
                const discountPercent = Math.round(
                  ((item.originalPrice - item.price) / item.originalPrice) * 100
                );
                const isWishlisted = wishlist.includes(item.id);

                return (
                  <div
                    key={item.id}
                    onClick={() => openQuickView(item)}
                    className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 hover:border-amber-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-left cursor-pointer"
                  >
                    {/* Product Image Frame */}
                    <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover object-top group-hover:scale-106 transition-transform duration-500 ease-out"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop';
                        }}
                      />

                      {/* Discreet Discount Pill */}
                      {discountPercent >= 20 && (
                        <span className="absolute top-2.5 left-2.5 bg-rose-500 text-white text-[10px] font-display font-black tracking-wider px-2 py-0.5 rounded-full uppercase shadow-xs">
                          -{discountPercent}%
                        </span>
                      )}

                      {/* Minimal Wishlist Icon */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(item.id);
                        }}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white backdrop-blur-xs shadow-xs flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer text-stone-600 hover:text-rose-500"
                        title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                        aria-label="Wishlist"
                      >
                        <i className={`${isWishlisted ? 'fa-solid text-rose-500' : 'fa-regular'} fa-heart text-xs`} />
                      </button>
                    </div>

                    {/* Clean Minimal Details */}
                    <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between">
                      <div>
                        {/* Category & Size Tag */}
                        <div className="flex items-center justify-between text-[11px] text-stone-400 font-sans font-medium mb-1">
                          <span className="uppercase tracking-wider truncate">
                            {item.category === 'boys' ? 'Boys' : item.category === 'girls' ? 'Girls' : 'Kids'} &bull; {item.tag || 'Cotton'}
                          </span>
                          <span className="shrink-0 font-mono">{item.sizes[0]}-{item.sizes[item.sizes.length - 1]}</span>
                        </div>

                        {/* Title */}
                        <h3
                          className="font-display text-sm sm:text-base font-bold text-stone-900 line-clamp-1 group-hover:text-amber-700 transition-colors"
                          title={item.title}
                        >
                          {item.title}
                        </h3>

                        {/* Pricing Row */}
                        <div className="mt-1.5 flex items-baseline gap-2">
                          <span className="font-display text-base sm:text-lg font-black text-stone-900">
                            ₹{item.price}
                          </span>
                          {item.originalPrice > item.price && (
                            <span className="font-mono text-xs text-stone-400 line-through">
                              ₹{item.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dribbble Style Vibrant Gradient Add to Bag Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openQuickView(item);
                        }}
                        className="mt-3 w-full py-2 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-xs font-display font-bold rounded-full transition-all flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-95 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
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
            className={`w-screen max-w-md bg-[#082E37]/95 backdrop-blur-2xl border-l border-white/15 text-white shadow-2xl flex flex-col h-full h-[100dvh] transform transition-transform duration-300 ease-in-out ${
              isCartOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#052229]/90">
              <div className="flex items-center gap-2.5">
                <span className="font-display text-2xl font-black text-white">Your Wardrobe Bag</span>
                <span className="text-xs bg-orange-500 text-white font-mono font-bold px-2 py-0.5 rounded-full shadow-xs">
                  {cartItemCount}
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer"
                aria-label="Close cart"
              >
                <i className="fa-solid fa-xmark text-sm" />
              </button>
            </div>

            {/* Free Shipping Progress Indicator */}
            <div className="px-6 py-3 bg-[#052229]/60 border-b border-white/10">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-cyan-100 font-medium font-sans">
                  {subtotal >= 999 ? (
                    <span className="text-emerald-300 font-bold flex items-center gap-1">
                      <i className="fa-solid fa-check-circle text-emerald-400" /> You qualify for Free Delivery
                    </span>
                  ) : (
                    `Add ₹${999 - subtotal} more for complimentary shipping`
                  )}
                </span>
                <span className="font-mono text-cyan-200/80 font-bold">₹999</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    subtotal >= 999 ? 'bg-emerald-400' : 'bg-gradient-to-r from-amber-400 to-orange-400'
                  }`}
                  style={{ width: `${shippingProgressPct}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3.5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-6 text-center text-cyan-200/60">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-4 text-amber-300">
                    <i className="fa-solid fa-bag-shopping text-3xl" />
                  </div>
                  <p className="font-display text-2xl font-bold text-white mb-1">Your bag is empty</p>
                  <p className="text-xs text-cyan-200/70 max-w-xs mb-6 font-sans">
                    Explore our handcrafted boys and girls edits crafted from Tiruppur combed cotton.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="px-7 py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 rounded-full text-xs uppercase tracking-wider font-display font-bold shadow-lg shadow-orange-500/20 hover:opacity-95 transition-all cursor-pointer"
                  >
                    Start Browsing
                  </button>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={`${item.id}-${item.size}`} className="bg-white/5 border border-white/10 rounded-2xl p-3.5 hover:bg-white/10 transition-colors flex items-center gap-3.5">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-20 object-cover object-top rounded-xl border border-white/15 shrink-0 bg-stone-900"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display text-sm font-bold text-white truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-cyan-200/80 mt-0.5 font-sans">
                        Size: <strong className="text-white font-mono">{item.size}</strong>
                      </p>
                      <p className="font-mono text-sm font-bold text-amber-300 mt-1">₹{item.price}</p>
                      
                      {/* Quantity adjustments */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border border-white/20 rounded-lg bg-white/5">
                          <button
                            onClick={() => changeQuantity(idx, -1)}
                            className="px-2.5 py-0.5 text-cyan-200 hover:text-white hover:bg-white/10 text-xs transition-colors cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold text-white tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => changeQuantity(idx, 1)}
                            className="px-2.5 py-0.5 text-cyan-200 hover:text-white hover:bg-white/10 text-xs transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeCartItem(idx)}
                          className="text-[11px] text-cyan-200/50 hover:text-rose-400 transition-colors cursor-pointer"
                          aria-label="Remove item"
                        >
                          <i className="fa-regular fa-trash-can" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-white">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-[#052229]/95 space-y-3">
                {/* Coupon Code Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon (Try 'XAPIC10')"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 text-xs uppercase tracking-wider px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-amber-400 text-white placeholder-cyan-200/50"
                  />
                  <button
                    onClick={applyCoupon}
                    className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white text-xs font-display font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer border border-white/10"
                  >
                    Apply
                  </button>
                </div>

                {couponCode && (
                  <div className="text-xs text-emerald-300 flex items-center justify-between font-medium">
                    <span>Coupon &apos;{couponCode}&apos; applied ({Math.round(discountRate * 100)}% OFF)</span>
                    <button
                      onClick={removeCoupon}
                      className="text-cyan-200/60 hover:text-white underline text-[10px] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs text-cyan-100/80 pt-2 font-sans">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono text-white">₹{subtotal}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-300 font-medium">
                      <span>Discount ({Math.round(discountRate * 100)}%)</span>
                      <span className="font-mono">-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Express Delivery</span>
                    <span className="font-mono text-white">
                      {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                    </span>
                  </div>
                  <div className="border-t border-white/10 pt-2 flex justify-between items-center text-sm font-bold text-white">
                    <span className="font-display uppercase tracking-wider text-xs">Total Payable</span>
                    <span className="font-mono text-xl text-amber-300 font-bold">₹{finalTotal}</span>
                  </div>
                </div>

                {/* Checkout Trigger */}
                <button
                  onClick={openCheckout}
                  className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white rounded-2xl text-xs font-display font-bold tracking-wider uppercase transition-all shadow-xl shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <span>Proceed to Checkout</span>
                  <i className="fa-solid fa-arrow-right text-xs" />
                </button>
                
                <div className="text-[10px] text-cyan-200/60 text-center flex items-center justify-center gap-3 pt-1 font-medium font-sans">
                  <span><i className="fa-solid fa-lock text-[9px] mr-1 text-emerald-400" /> 256-bit Safe Checkout</span>
                  <span>&bull;</span>
                  <span>Tiruppur Looms Direct</span>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* 6. XAPIC Product Detail Modal with Specifications & Reviews */}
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

      {/* 6B. XAPIC Club VIP Membership Modal */}
      <XapicClubModal
        isOpen={isClubModalOpen}
        onClose={() => setIsClubModalOpen(false)}
        onApplyClubCoupon={activateClubMembership}
        isClubActive={isClubMember}
      />

      {/* 6C. XAPIC Delivery Location / Pincode Modal */}
      <XapicPincodeModal
        isOpen={isPincodeModalOpen}
        onClose={() => setIsPincodeModalOpen(false)}
        currentPincode={userLocation.pincode}
        currentCity={userLocation.city}
        onSelectLocation={(pincode, city) => {
          setUserLocation({ pincode, city });
          showToast(`📍 Delivery location set to ${city} (${pincode})`);
        }}
      />

      {/* 6D. XAPIC Mobile OTP Auth Modal (User & Admin Authentication) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialAdminHint={authInitialAdminHint}
        onShowToast={showToast}
      />

      {/* 6E. Admin Access Restricted Alert Modal */}
      <AdminRestrictedModal
        isOpen={isAdminRestrictedOpen}
        onClose={() => setIsAdminRestrictedOpen(false)}
        currentUser={currentUser}
        onOpenAdminLogin={() => {
          setAuthInitialAdminHint(true);
          setIsAuthModalOpen(true);
        }}
      />

      {/* 7. 3-Step Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-[#04171C]/80 backdrop-blur-md" onClick={() => setIsCheckoutOpen(false)} />
          
          <div className="flex items-center justify-center min-h-screen p-0 sm:p-4">
            <div className="relative bg-[#082E37] text-white sm:rounded-3xl max-w-2xl w-full min-h-screen sm:min-h-0 shadow-2xl overflow-hidden border-0 sm:border border-white/15 z-10 flex flex-col">
              
              {/* Modal Top Bar */}
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#052229]/90 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="font-display text-2xl font-black tracking-tight text-white">XAPIC</span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-950 bg-gradient-to-r from-amber-400 to-amber-300 px-2 py-0.5 rounded-full shadow-xs">
                    KIDS
                  </span>
                  <span className="text-xs text-white/50 font-light hidden sm:inline">| Express Doorstep Checkout</span>
                </div>
                <button 
                  onClick={() => setIsCheckoutOpen(false)} 
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <i className="fa-solid fa-xmark text-sm" />
                </button>
              </div>

              {/* Checkout Steps */}
              <div className="p-6 md:p-8">
                {/* Step Indicators */}
                <div className="flex items-center justify-between mb-8 max-w-md mx-auto">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full text-xs flex items-center justify-center font-bold transition-all ${
                        checkoutStep >= 1 ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/30' : 'bg-white/10 text-white/40 border border-white/15'
                      }`}
                    >
                      1
                    </span>
                    <span className={`text-xs font-bold ${checkoutStep === 1 ? 'text-amber-300' : 'text-white/50'}`}>
                      Shipping
                    </span>
                  </div>
                  <div className={`flex-1 h-0.5 mx-3 transition-colors ${checkoutStep >= 2 ? 'bg-gradient-to-r from-orange-500 to-rose-500' : 'bg-white/15'}`} />
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full text-xs flex items-center justify-center font-bold transition-all ${
                        checkoutStep >= 2 ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/30' : 'bg-white/10 text-white/40 border border-white/15'
                      }`}
                    >
                      2
                    </span>
                    <span className={`text-xs font-bold ${checkoutStep === 2 ? 'text-amber-300' : 'text-white/50'}`}>
                      Payment
                    </span>
                  </div>
                  <div className={`flex-1 h-0.5 mx-3 transition-colors ${checkoutStep >= 3 ? 'bg-gradient-to-r from-rose-500 to-emerald-400' : 'bg-white/15'}`} />
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full text-xs flex items-center justify-center font-bold transition-all ${
                        checkoutStep === 3 ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30' : 'bg-white/10 text-white/40 border border-white/15'
                      }`}
                    >
                      3
                    </span>
                    <span className={`text-xs font-bold ${checkoutStep === 3 ? 'text-emerald-400' : 'text-white/50'}`}>
                      Confirmed
                    </span>
                  </div>
                </div>

                {/* STEP 1: Address Form */}
                {checkoutStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xl font-bold text-white">Shipping & Guardian Details</h3>
                      <span className="text-[11px] text-cyan-200/80">Direct Delivery from Tiruppur Looms</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-amber-200/90 uppercase tracking-wider mb-1.5">Parent / Guardian Name *</label>
                        <input
                          type="text"
                          value={shippingAddress.fullName}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                          placeholder="e.g. Priyadarshini M."
                          className="w-full text-xs p-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-amber-200/90 uppercase tracking-wider mb-1.5">Mobile Number (SMS Updates) *</label>
                        <input
                          type="tel"
                          value={shippingAddress.phone}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                          placeholder="10-digit mobile number"
                          className="w-full text-xs p-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/30 font-mono focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-amber-200/90 uppercase tracking-wider mb-1.5">Doorstep Delivery Address *</label>
                      <input
                        type="text"
                        value={shippingAddress.address}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                        placeholder="House / Flat / Street Name, Area"
                        className="w-full text-xs p-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-amber-200/90 uppercase tracking-wider mb-1.5">City *</label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="w-full text-xs p-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-amber-200/90 uppercase tracking-wider mb-1.5">State *</label>
                        <input
                          type="text"
                          value={shippingAddress.state}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                          className="w-full text-xs p-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-amber-200/90 uppercase tracking-wider mb-1.5">PIN Code *</label>
                        <input
                          type="text"
                          value={shippingAddress.pincode}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                          className="w-full text-xs p-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/30 font-mono focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex justify-between items-center border-t border-white/10">
                      <span className="text-xs text-white/70">Order Payable: <strong className="text-amber-300 font-mono text-sm ml-1">₹{finalTotal}</strong></span>
                      <button
                        onClick={() => setCheckoutStep(2)}
                        className="px-7 py-3 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-lg shadow-orange-500/30 transition-all cursor-pointer flex items-center gap-2"
                      >
                        <span>Choose Payment Method</span>
                        <i className="fa-solid fa-arrow-right text-xs" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Payment Simulation */}
                {checkoutStep === 2 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xl font-bold text-white">Choose Payment Method</h3>
                      <span className="text-xs font-mono font-bold text-amber-300 bg-amber-400/15 border border-amber-400/30 px-3 py-1 rounded-full">
                        Total: ₹{finalTotal}
                      </span>
                    </div>

                    {/* Payment Options */}
                    <div className="space-y-3">
                      {/* UPI */}
                      <label
                        onClick={() => setPaymentMethod('upi')}
                        className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${
                          paymentMethod === 'upi' ? 'border-amber-400 bg-amber-500/15 shadow-md shadow-amber-500/10' : 'border-white/15 bg-white/5 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'upi'}
                            onChange={() => setPaymentMethod('upi')}
                            className="text-amber-400 focus:ring-amber-400"
                          />
                          <div>
                            <p className="text-xs font-bold text-white">Instant UPI / QR Code (Recommended)</p>
                            <p className="text-[11px] text-white/60">Google Pay, PhonePe, Paytm, BHIM</p>
                          </div>
                        </div>
                        <div className="flex gap-1.5 text-amber-400 text-lg">
                          <i className="fa-brands fa-google-pay" />
                        </div>
                      </label>

                      {/* Cards */}
                      <label
                        onClick={() => setPaymentMethod('card')}
                        className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${
                          paymentMethod === 'card' ? 'border-amber-400 bg-amber-500/15 shadow-md shadow-amber-500/10' : 'border-white/15 bg-white/5 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'card'}
                            onChange={() => setPaymentMethod('card')}
                            className="text-amber-400 focus:ring-amber-400"
                          />
                          <div>
                            <p className="text-xs font-bold text-white">Credit / Debit Card</p>
                            <p className="text-[11px] text-white/60">Visa, MasterCard, RuPay with zero surcharge</p>
                          </div>
                        </div>
                        <div className="flex gap-2 text-white/60 text-base">
                          <i className="fa-brands fa-cc-visa" />
                          <i className="fa-brands fa-cc-mastercard" />
                        </div>
                      </label>

                      {/* Cash On Delivery */}
                      <label
                        onClick={() => setPaymentMethod('cod')}
                        className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${
                          paymentMethod === 'cod' ? 'border-amber-400 bg-amber-500/15 shadow-md shadow-amber-500/10' : 'border-white/15 bg-white/5 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'cod'}
                            onChange={() => setPaymentMethod('cod')}
                            className="text-amber-400 focus:ring-amber-400"
                          />
                          <div>
                            <p className="text-xs font-bold text-white">Cash on Delivery (COD)</p>
                            <p className="text-[11px] text-white/60">Pay cash or scan UPI at the doorstep upon arrival</p>
                          </div>
                        </div>
                        <i className="fa-solid fa-truck-ramp-box text-white/50 text-base" />
                      </label>
                    </div>

                    {/* Simulated Note */}
                    <div className="p-3 bg-white/5 border border-white/10 rounded-2xl text-xs text-cyan-200/90 flex items-center gap-3">
                      <i className="fa-solid fa-shield-halved text-emerald-400 text-base shrink-0" />
                      <span>Test Sandbox Mode Active &bull; 100% Secure & encrypted dispatch from Tiruppur.</span>
                    </div>

                    <div className="pt-4 flex justify-between items-center border-t border-white/10">
                      <button
                        onClick={() => setCheckoutStep(1)}
                        className="text-xs font-semibold text-white/60 hover:text-white transition-colors cursor-pointer"
                      >
                        &larr; Back to Shipping
                      </button>
                      <button
                        onClick={processSimulatedPayment}
                        disabled={isProcessingPayment}
                        className="px-7 py-3 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-lg shadow-orange-500/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isProcessingPayment ? (
                          <>
                            <i className="fa-solid fa-circle-notch fa-spin mr-1.5" />
                            <span>Processing Order...</span>
                          </>
                        ) : (
                          <>
                            <span>Authorize & Place Order</span>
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
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 text-white rounded-full flex items-center justify-center mx-auto text-2xl shadow-lg shadow-emerald-500/30 animate-bounce">
                      <i className="fa-solid fa-check" />
                    </div>
                    
                    <h3 className="font-display text-3xl font-extrabold text-white">Order Placed Successfully! 🎈</h3>
                    <p className="text-xs text-white/70 max-w-sm mx-auto">
                      Thank you for choosing XAPIC. Your package is now scheduled for cutting & dispatch from our Tiruppur central facility.
                    </p>
                    
                    <div className="bg-[#052229] rounded-2xl p-4 border border-white/15 max-w-md mx-auto text-left text-xs space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-white/60">Order Reference:</span>
                        <span className="font-mono font-bold text-amber-300">{confirmedOrder.orderId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Carrier Partner:</span>
                        <span className="font-medium text-white">{confirmedOrder.carrier}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Dispatch Location:</span>
                        <span className="font-medium text-white">{confirmedOrder.dispatchHub}</span>
                      </div>
                      <div className="flex justify-between border-t border-white/10 pt-2 font-bold text-white">
                        <span>Total Settled:</span>
                        <span className="font-mono text-base text-amber-300">₹{confirmedOrder.total}</span>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        onClick={downloadMockInvoice}
                        className="w-full sm:w-auto px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-xs font-bold uppercase tracking-wider text-white transition-all cursor-pointer"
                      >
                        <i className="fa-solid fa-download mr-1.5 text-amber-300" /> Download Receipt
                      </button>
                      <button
                        onClick={() => {
                          setIsCheckoutOpen(false);
                          resetAllFilters();
                        }}
                        className="w-full sm:w-auto px-7 py-2.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:brightness-110 transition-all cursor-pointer"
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

      {/* 9. Minimalist Dribbble Kiddify Luminous Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 mb-12 text-white">
        <div className="relative rounded-[2.5rem] bg-[#0A323B]/80 backdrop-blur-2xl border border-white/15 p-8 sm:p-12 lg:p-14 shadow-2xl overflow-hidden text-center">
          
          {/* Ambient Glow Orbs inside footer card */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-b from-amber-400/25 via-orange-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 right-10 w-72 h-72 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center">
            
            {/* Tagline */}
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-cyan-300 font-semibold mb-3">
              // Pure Tiruppur Combed Cotton
            </span>

            {/* Giant Signature Typography */}
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-tight max-w-2xl mb-4">
              LITTLE STEPS TO{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300">
                BIG DREAMS
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-cyan-100/80 max-w-lg mb-8 font-sans font-normal">
              Soft, scratch-free children&apos;s apparel crafted with 100% combed cotton direct from Tamil Nadu&apos;s knitwear looms.
            </p>

            {/* Dribbble Style Pill Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 mb-8">
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Instagram: @xapickids');
                }}
                className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-xs font-display font-semibold text-white transition-all hover:scale-105 active:scale-95"
              >
                Instagram
              </a>
              <a
                href="#facebook"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Facebook: Xapic Kids Wear');
                }}
                className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-xs font-display font-semibold text-white transition-all hover:scale-105 active:scale-95"
              >
                Facebook
              </a>
              <a
                href="#youtube"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('YouTube: Xapic Looms Studio');
                }}
                className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-xs font-display font-semibold text-white transition-all hover:scale-105 active:scale-95"
              >
                YouTube
              </a>
              <button
                onClick={() => {
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                  showToast('Direct Looms Dispatch: Tiruppur - 641 604');
                }}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-stone-900 font-display font-bold text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-md shadow-orange-500/20 hover:scale-105 active:scale-95"
              >
                Looms Hub
              </button>
            </div>

            {/* Collection Quick Navigation */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-display text-cyan-200/90 pb-8 border-b border-white/10 w-full max-w-xl">
              <button
                onClick={() => {
                  setActiveCategory('boys');
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors"
              >
                Boys Squad
              </button>
              <span>&bull;</span>
              <button
                onClick={() => {
                  setActiveCategory('girls');
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors"
              >
                Girls Magic
              </button>
              <span>&bull;</span>
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setActiveSize('2-3Y');
                  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors"
              >
                Baby (0-2Y)
              </button>
              <span>&bull;</span>
              <button
                onClick={() => filterByTag('Organic')}
                className="hover:text-white transition-colors"
              >
                100% Organic
              </button>
              <span>&bull;</span>
              <button
                onClick={() => showToast('Order dispatch tracking enabled')}
                className="hover:text-white transition-colors"
              >
                Track Order
              </button>
            </div>

            {/* Clean Copyright & Looms Location Bar */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between w-full text-[11px] text-cyan-200/60 font-sans gap-3">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-white tracking-wider text-sm">XAPIC</span>
                <span>&bull;</span>
                <span>Copyright &copy; 2026 Xapic Kids Wear</span>
              </div>
              <div className="flex items-center gap-3">
                <span>Kangeyam Road, Tiruppur, Tamil Nadu</span>
                <span>&bull;</span>
                <span>100% Skin Safe Garments</span>
              </div>
            </div>

          </div>
        </div>
      </footer>

      {/* Floating Switcher to Admin Portal (Desktop only, mobile accesses via menu & top bar) */}
      <button
        onClick={handleAccessAdminPortal}
        className="hidden md:flex fixed bottom-6 left-6 z-40 bg-slate-900/95 backdrop-blur-md hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl border border-slate-700/80 items-center gap-2.5 transition-all hover:scale-105 active:scale-95 group cursor-pointer"
        title="Admin & Mill Operations Portal"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <Crown className="w-3.5 h-3.5 text-amber-400 fill-current" />
        <span className="text-slate-200 group-hover:text-white font-bold">Admin Portal</span>
        <span className="text-[10px] text-amber-300 bg-slate-800 px-1.5 py-0.5 rounded font-mono font-bold">
          OTP
        </span>
      </button>

    </div>
  );
}
