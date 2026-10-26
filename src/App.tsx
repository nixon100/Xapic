import React, { useState, useEffect, useMemo } from 'react';
import { products } from './data/products';
import { Product, CartItem, SortOption, ShippingAddress, PlacedOrder, AuthUser } from './types';
import { PartnerHubApp } from './components/partner/PartnerHubApp';
import { XapicProductModal } from './components/XapicProductModal';
import { XapicOffersBanners } from './components/XapicOffersBanners';
import { XapicClubModal } from './components/XapicClubModal';
import { XapicPincodeModal } from './components/XapicPincodeModal';
import { AuthModal, ADMIN_PHONE_NUMBERS } from './components/auth/AuthModal';
import { AdminRestrictedModal } from './components/auth/AdminRestrictedModal';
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

  // XAPIC Location & Club Membership States
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState({ city: 'Chennai', pincode: '600001' });
  const [isClubMember, setIsClubMember] = useState(false);

  const activateClubMembership = () => {
    setIsClubMember(true);
    setCouponCode('DWL40');
    setDiscountRate(0.15);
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
      showToast(`🎉 Signed in successfully (+91 ${user.phoneNumber}). Happy shopping!`);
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
    const product = products.find((p) => p.id === productId);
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
    return (
      <PartnerHubApp 
        onSwitchToStore={() => setAppMode('store')} 
        currentUser={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="bg-[#FFFDF9] text-[#1E293B] font-sans antialiased selection:bg-[#FF4769] selection:text-white flex flex-col min-h-screen">
      
      {/* 1. Cheerful Kids Announcement & Utility Bar */}
      <div className="bg-[#FFF8E7] border-b border-amber-200/80 text-amber-950 text-xs py-2 px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between gap-4">
          
          {/* Left: Location & Tiruppur Mill Direct */}
          <div className="flex items-center gap-2.5 text-xs">
            <button
              onClick={() => setIsPincodeModalOpen(true)}
              className="flex items-center gap-1.5 hover:text-rose-600 transition-colors font-bold cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>Deliver to: <strong className="text-slate-900 font-bold">{userLocation.city} - {userLocation.pincode}</strong></span>
              <span className="text-rose-600 underline font-semibold ml-0.5">Change</span>
            </button>
            <span className="text-amber-300 hidden sm:inline">&bull;</span>
            <span className="hidden sm:inline text-amber-900 font-medium">
              🚚 <strong>Free Express Shipping</strong> on all orders ₹499+ &bull; 100% Natural Combed Cotton
            </span>
          </div>

          {/* Right: XAPIC Club, Auth Status & Admin Portal */}
          <div className="flex items-center gap-3 sm:gap-4 text-xs font-semibold">
            <button
              onClick={() => setIsClubModalOpen(true)}
              className="flex items-center gap-1.5 text-amber-900 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="font-serif font-bold text-slate-900">Kids Club VIP</span>
              <span className="bg-amber-200 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300">
                {isClubMember ? 'VIP ACTIVE' : 'SAVE 10%'}
              </span>
            </button>

            {currentUser?.isLoggedIn ? (
              <div className="flex items-center gap-2 pl-2 border-l border-amber-300">
                <span className="text-slate-800 font-bold flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-500" />
                  <span>+91 {currentUser.phoneNumber}</span>
                  {currentUser.role === 'admin' && (
                    <span className="bg-amber-200 text-amber-900 text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-amber-300">ADMIN</span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer text-xs underline"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center gap-1 text-rose-600 font-bold hover:underline cursor-pointer pl-2 border-l border-amber-300"
              >
                <LogIn className="w-3 h-3" />
                <span>Parent Login (OTP)</span>
              </button>
            )}

            <span className="text-amber-300 hidden md:inline">&bull;</span>
            <button
              onClick={handleAccessAdminPortal}
              className="hidden md:flex items-center gap-1.5 text-slate-700 hover:text-slate-950 font-bold cursor-pointer"
              title="Access Admin & Mill Operations Portal"
            >
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-current" />
              <span>Admin Portal</span>
            </button>
          </div>

        </div>
      </div>

      {/* 2. Main Joyful Kids Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs transition-all duration-300">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between h-20 gap-4">
            
            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-800 hover:text-rose-600 transition-colors"
              aria-label="Toggle menu"
            >
              <i className="fa-solid fa-bars-staggered text-xl" />
            </button>

            {/* Playful & Joyful Kids Logo */}
            <button
              onClick={() => {
                setActiveCategory('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-3 group text-left cursor-pointer select-none"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF4769] to-[#FF8A00] text-white flex items-center justify-center font-serif text-2xl font-bold shadow-md group-hover:scale-105 transition-transform shrink-0">
                X
              </div>
              <div className="flex flex-col leading-none">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                    XAPIC
                  </span>
                  <span className="text-[10px] font-sans font-bold tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                    KIDS & BABY 🎈
                  </span>
                </div>
                <span className="text-[10px] font-sans font-semibold tracking-wider text-slate-500 mt-1">
                  100% Pure Tiruppur Cotton &bull; Scratch-Free
                </span>
              </div>
            </button>

            {/* Cheerful Rounded Search Bar */}
            <div className="flex-1 max-w-xl mx-2 sm:mx-6 hidden md:block">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Search cute frocks, graphic hoodies, rompers, pyjama sets, festive wear..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-5 pr-14 py-2.5 text-xs bg-slate-50/80 border border-slate-200 rounded-full focus:outline-none focus:border-rose-400 focus:bg-white text-slate-800 placeholder-slate-400 font-medium transition-all shadow-2xs"
                />
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-12 text-slate-400 hover:text-slate-700 text-xs p-1"
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                ) : null}
                <button
                  onClick={() => document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="absolute right-1.5 w-9 h-8 rounded-full bg-[#FF4769] hover:bg-[#E02E52] text-white flex items-center justify-center font-bold shadow-xs cursor-pointer transition-colors"
                  aria-label="Search"
                >
                  <i className="fa-solid fa-magnifying-glass text-xs" />
                </button>
              </div>
            </div>

            {/* Right Icons: XAPIC Club, Wishlist, Cart, Partner */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5">
              
              {/* Mobile Search Trigger */}
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className="md:hidden p-2 text-slate-700 hover:text-rose-600"
                aria-label="Toggle mobile search"
              >
                <i className="fa-solid fa-magnifying-glass text-lg" />
              </button>

              {/* Kids Club VIP Button */}
              <button
                onClick={() => setIsClubModalOpen(true)}
                className="hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold shadow-2xs hover:bg-amber-100 transition-colors cursor-pointer"
                title="XAPIC Kids Club VIP"
              >
                <Crown className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="font-serif">Club VIP</span>
              </button>

              {/* Wishlist / Shortlist */}
              <button
                onClick={() => showToast(`You have ${wishlist.length} saved favorites in your wishlist.`)}
                className="relative p-2 text-slate-700 hover:text-rose-600 transition-colors cursor-pointer"
                title="Wishlist"
              >
                <i className={`text-xl ${wishlist.length > 0 ? 'fa-solid text-rose-500 fa-heart' : 'fa-regular fa-heart'}`} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF4769] hover:bg-[#E02E52] text-white transition-all shadow-sm active:scale-95 cursor-pointer font-sans"
                aria-label="View shopping bag"
              >
                <i className="fa-solid fa-bag-shopping text-sm" />
                <span className="text-xs font-bold tracking-wider uppercase hidden sm:inline">Bag</span>
                <span className="bg-white text-rose-600 text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-2xs">
                  {cartItemCount}
                </span>
              </button>

              {/* User Profile / OTP Login Button */}
              {currentUser?.isLoggedIn ? (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-medium">
                  <User className="w-3.5 h-3.5 text-slate-600" />
                  <span className="font-mono text-xs font-bold">+91 {currentUser.phoneNumber}</span>
                  {currentUser.role === 'admin' && (
                    <span className="bg-amber-200 text-amber-900 text-[9px] px-1.5 py-0.2 rounded-full font-bold border border-amber-300">ADMIN</span>
                  )}
                  <button
                    onClick={handleLogout}
                    className="text-slate-400 hover:text-rose-600 ml-1 p-0.5 rounded transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthInitialAdminHint(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all active:scale-95 cursor-pointer border border-slate-200"
                  title="Sign In with Mobile OTP"
                >
                  <Phone className="w-3.5 h-3.5 text-rose-500" />
                  <span>Login / OTP</span>
                </button>
              )}

              {/* Admin Portal Quick Switcher (Protected) */}
              <button
                onClick={handleAccessAdminPortal}
                className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer border border-slate-700"
                title="Access Admin & Mill Operations Portal"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="font-serif">Admin Portal</span>
              </button>
            </div>

          </div>

          {/* Mobile Search Bar (Expandable) */}
          {isMobileSearchOpen && (
            <div className="md:hidden pb-3 pt-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search cute frocks, graphic hoodies, rompers, pyjamas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-rose-400"
                />
                <button
                  onClick={() => document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900"
                >
                  <i className="fa-solid fa-magnifying-glass text-sm" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Cheerful Kids Category Ribbon */}
        <div className="w-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white px-4 sm:px-8 lg:px-12 xl:px-16 py-2 overflow-x-auto scrollbar-none shadow-xs">
          <nav className="flex items-center space-x-4 sm:space-x-6 text-xs font-sans font-bold whitespace-nowrap">
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 px-3 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'all' && !searchQuery ? 'bg-white text-rose-600 shadow-sm' : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>🌟 All Kids (30)</span>
            </button>
            <button
              onClick={() => {
                setActiveCategory('boys');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 px-3 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'boys' ? 'bg-white text-rose-600 shadow-sm' : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>👦 Boys Squad (15)</span>
            </button>
            <button
              onClick={() => {
                setActiveCategory('girls');
                setSearchQuery('');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 px-3 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === 'girls' ? 'bg-white text-rose-600 shadow-sm' : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>👧 Girls Wonderland (15)</span>
            </button>
            <button
              onClick={() => {
                setActiveSize('2-3Y');
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="py-1 px-3 rounded-full hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer text-white/90"
            >
              <span>🍼 Baby & Toddler (0-2Y)</span>
              <span className="text-[9px] bg-amber-400 text-amber-950 font-bold px-1.5 py-0.2 rounded-full">POPULAR</span>
            </button>
            <button
              onClick={() => filterByTag('Graphic')}
              className="py-1 px-3 rounded-full hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer text-white/90"
            >
              <span>🎨 Fleece Hoodies (₹367)</span>
              <span className="text-[9px] bg-yellow-300 text-yellow-950 font-bold px-1.5 py-0.2 rounded-full">SAVE 81%</span>
            </button>
            <button
              onClick={() => filterByTag('Festive')}
              className="py-1 px-3 rounded-full hover:bg-white/10 transition-colors cursor-pointer text-white/90"
            >
              <span>✨ Festive Twirl Sets</span>
            </button>
            <button
              onClick={() => filterByTag('Organic')}
              className="py-1 px-3 rounded-full hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer text-white/90"
            >
              <span>🌿 100% GOTS Pure Cotton</span>
              <span className="text-[9px] bg-emerald-400 text-emerald-950 font-bold px-1.5 py-0.2 rounded-full">ORGANIC</span>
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
            {/* User Auth in Mobile Drawer */}
            <div className="pt-2 px-6 pb-2 border-t border-stone-100">
              {currentUser?.isLoggedIn ? (
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-700">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900">+91 {currentUser.phoneNumber}</p>
                      <span className={`text-[10px] font-black uppercase px-1.5 py-0.2 rounded ${
                        currentUser.role === 'admin' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'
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
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg cursor-pointer"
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
                  className="w-full py-2.5 px-3 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-800 font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-[#9E3E29]" />
                  <span>Login with Mobile (OTP)</span>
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
                className="w-full py-2.5 px-3 rounded-lg bg-[#181615] hover:bg-stone-800 text-white font-medium text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer border border-stone-800"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <Crown className="w-3.5 h-3.5 text-[#C59E50] fill-current" />
                  <span className="font-serif">Admin Portal</span>
                </span>
                <span className="text-[10px] text-[#C59E50] font-mono font-medium bg-stone-900 border border-stone-800 px-1.5 py-0.5 rounded-sm">
                  OTP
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

      {/* 3. XAPIC Top Offers Banner Experience */}
      <section className="w-full px-0 pt-0 pb-4">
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

      {/* 4. Main Product Catalog Section */}
      <main className="flex-grow w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12" id="catalogSection">
        
        {/* Section Title & Category Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/80 pb-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-sans font-bold text-rose-600 uppercase tracking-wider mb-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>🎈 XAPIC KIDS &bull; 100% COMBED COTTON &bull; TIRUPPUR DIRECT</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-slate-900 font-bold tracking-tight">
              {searchQuery
                ? `Search results for "${searchQuery}"`
                : activeCategory === 'boys'
                ? '👦 Boys Squad Collection'
                : activeCategory === 'girls'
                ? '👧 Girls Wonderland Collection'
                : '🎈 All Kids & Baby Collections'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 font-sans font-medium">
              Ultra-soft scratch-free cotton tailored in Tiruppur looms &bull; Use code <strong className="font-mono text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">DWL40</strong> for extra savings!
            </p>
          </div>

          {/* Category Switcher Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 md:border-b-0 pb-1 md:pb-0">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 text-xs font-sans font-bold rounded-full transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All (30)
            </button>
            <button
              onClick={() => setActiveCategory('boys')}
              className={`px-4 py-2 text-xs font-sans font-bold rounded-full transition-all cursor-pointer ${
                activeCategory === 'boys'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              👦 Boys (15)
            </button>
            <button
              onClick={() => setActiveCategory('girls')}
              className={`px-4 py-2 text-xs font-sans font-bold rounded-full transition-all cursor-pointer ${
                activeCategory === 'girls'
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              👧 Girls (15)
            </button>
          </div>
        </div>

        {/* Secondary Filter Bar (Sizes & Sorting) */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          
          {/* Size Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-sans font-bold text-slate-500 uppercase tracking-wider mr-1">Kids Age:</span>
            {['', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((s) => (
              <button
                key={s || 'all'}
                onClick={() => setActiveSize(s)}
                className={`text-xs px-3.5 py-1.5 rounded-full border transition-all cursor-pointer font-sans font-bold ${
                  activeSize === s
                    ? 'border-rose-500 bg-rose-500 text-white shadow-xs'
                    : 'border-slate-200 text-slate-700 hover:border-rose-300 bg-slate-50 hover:bg-white'
                }`}
              >
                {s ? s : 'All Ages'}
              </button>
            ))}
          </div>

          {/* Sorting Selector */}
          <div className="flex items-center justify-between md:justify-end gap-3">
            <label htmlFor="sortSelect" className="text-xs text-slate-500 font-sans font-bold whitespace-nowrap">Sort by:</label>
            <select
              id="sortSelect"
              value={currentSort}
              onChange={(e) => setCurrentSort(e.target.value as SortOption)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-full px-3.5 py-1.5 font-bold text-slate-800 focus:outline-none focus:border-rose-400 cursor-pointer shadow-2xs"
            >
              <option value="featured">🌟 Featured Kids Wear</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Parent Rating</option>
            </select>
            <span className="text-xs text-slate-500 font-bold ml-1">
              {filteredProducts.length} Styles
            </span>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 my-6 shadow-sm">
            <div className="w-16 h-16 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-slate-900">No matching kids clothes found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Try clearing search terms or selecting another age group.</p>
            <button
              onClick={resetAllFilters}
              className="mt-5 px-6 py-2.5 bg-[#FF4769] hover:bg-[#E02E52] text-white rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer shadow-sm active:scale-95"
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
                  className="group flex flex-col justify-between bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-rose-300 hover:shadow-xl transition-all duration-300 text-left"
                >
                    {/* Product Image Container */}
                    <div
                      className="relative aspect-product bg-slate-100 overflow-hidden cursor-pointer"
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

                      {/* Cheerful Kids Tag */}
                      <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-rose-600 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-2xs">
                        {item.tag || '🧸 Pure Cotton'}
                      </span>

                      {/* Floating Shortlist / Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(item.id);
                        }}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-xs flex items-center justify-center transition-all hover:scale-110 cursor-pointer text-slate-500 hover:text-rose-500"
                        title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                      >
                        <i className={`${isWishlisted ? 'fa-solid text-rose-500' : 'fa-regular'} fa-heart text-xs`} />
                      </button>

                      {/* Rating Badge */}
                      <div className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-sans font-bold text-slate-800 shadow-xs flex items-center gap-1 border border-slate-200/70">
                        <span>{item.rating}</span>
                        <i className="fa-solid fa-star text-[9px] text-amber-500" />
                        <span className="text-slate-300">|</span>
                        <span className="text-slate-500 font-semibold">
                          {item.reviewsCount > 999 ? `${(item.reviewsCount / 1000).toFixed(1)}k` : item.reviewsCount}
                        </span>
                      </div>

                      {/* Quick View Button on Hover */}
                      <div className="absolute inset-x-3 bottom-3 hidden sm:flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openQuickView(item);
                          }}
                          className="w-full py-2 bg-[#FF4769]/95 backdrop-blur-xs text-white text-xs font-bold rounded-full shadow-md hover:bg-[#E02E52] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <i className="fa-regular fa-eye text-xs" />
                          <span>Quick View</span>
                        </button>
                      </div>
                    </div>

                    {/* Details Box */}
                    <div className="p-3.5 sm:p-4 flex flex-col flex-grow justify-between text-left">
                      <div>
                        {/* Fabric / Origin Kicker */}
                        <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-rose-600 truncate">
                          {item.brand || 'XAPIC KIDS'} &bull; 100% PURE COTTON
                        </p>

                        {/* Title */}
                        <h3
                          className="font-serif text-base sm:text-lg font-bold text-slate-900 line-clamp-1 group-hover:text-rose-600 transition-colors cursor-pointer mt-0.5"
                          onClick={() => openQuickView(item)}
                          title={item.title}
                        >
                          {item.title}
                        </h3>

                        {/* Price Row */}
                        <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                          <span className="font-serif text-lg font-bold text-slate-950">
                            ₹{item.price}
                          </span>
                          <span className="font-mono text-xs text-slate-400 line-through">
                            ₹{item.originalPrice}
                          </span>
                          <span className="text-xs font-bold text-rose-600">
                            ({discountPercent}% OFF)
                          </span>
                        </div>

                        {/* VIP Club Price */}
                        <div className="mt-1 flex items-center gap-1 text-[11px] font-sans text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full w-fit font-bold">
                          <Crown className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>VIP Club: ₹{Math.round(item.price * 0.95)}</span>
                        </div>

                        {/* Dispatch Promise */}
                        <p className="text-[10px] font-sans text-slate-500 mt-1.5 flex items-center gap-1">
                          <Truck className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="truncate">Dispatch in 24h &bull; Scratch-Free Tag</span>
                        </p>

                        {/* Size Selection Chips */}
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {item.sizes.slice(0, 5).map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => quickAddToCart(item.id, s)}
                              title={`Quick add size ${s}`}
                              className="text-[10px] font-bold px-2 py-0.5 border border-slate-200 rounded-md text-slate-700 hover:border-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer bg-slate-50"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          onClick={() => quickAddToCart(item.id, item.sizes[0])}
                          className="flex-1 py-2 bg-[#FF4769] hover:bg-[#E02E52] text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                        >
                          <i className="fa-solid fa-bag-shopping text-xs" />
                          <span>Add to Bag</span>
                        </button>

                        <button
                          onClick={() => openQuickView(item)}
                          className="p-2 border border-slate-200 hover:border-slate-400 text-slate-600 hover:text-slate-900 rounded-2xl transition-colors text-xs cursor-pointer"
                          title="View Details & Size Guide"
                        >
                          <i className="fa-solid fa-circle-info" />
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
                  className="w-full py-3.5 bg-[#FF4769] hover:bg-[#E02E52] text-white rounded-2xl text-xs font-bold tracking-wider uppercase transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <span>Proceed to Checkout</span>
                  <i className="fa-solid fa-arrow-right text-xs" />
                </button>
                
                <div className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-3 pt-1 font-semibold">
                  <span><i className="fa-solid fa-lock text-[9px] mr-1 text-emerald-600" /> 256-bit Safe Checkout</span>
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
          <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsCheckoutOpen(false)} />
          
          <div className="flex items-center justify-center min-h-screen p-0 sm:p-4">
            <div className="relative bg-white sm:rounded-3xl max-w-2xl w-full min-h-screen sm:min-h-0 shadow-2xl overflow-hidden border-0 sm:border border-stone-200 z-10 flex flex-col">
              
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

      {/* 9. Kids Trust Assurance Strip & Playful Footer */}
      <div className="w-full bg-[#FFF8E7] border-y border-amber-200/80 py-8 px-4 sm:px-8 lg:px-12 xl:px-16 mt-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-bold text-slate-900">100% Combed Cotton</h4>
              <p className="text-xs font-sans text-slate-600">Scratch-free, zero itch</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-bold text-slate-900">Free Express Delivery</h4>
              <p className="text-xs font-sans text-slate-600">Orders ₹499+ across India</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <i className="fa-solid fa-rotate-left text-lg text-white" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-bold text-slate-900">15-Day Free Returns</h4>
              <p className="text-xs font-sans text-slate-600">Doorstep pickup & exchange</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Crown className="w-6 h-6 fill-white text-white" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-bold text-slate-900">Kids Club VIP</h4>
              <p className="text-xs font-sans text-slate-600">Extra 10% off + Zero shipping</p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
            
            {/* Brand Summary */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF4769] to-[#FF8A00] text-white flex items-center justify-center font-serif text-2xl font-bold shadow-md shrink-0">
                  X
                </div>
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      XAPIC
                    </span>
                    <span className="text-[10px] font-sans font-bold tracking-wider text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded-full border border-rose-800">
                      KIDS & BABY 🎈
                    </span>
                  </div>
                  <span className="text-[10px] font-sans font-medium tracking-wider text-slate-400 mt-1">
                    Direct from Tiruppur Knitwear Looms &bull; 100% Skin Safe
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed font-sans">
                India&apos;s joyful kids apparel brand crafted with love in India&apos;s knitwear capital, Tiruppur. 100% combed natural cotton, skin-safe finishes, and direct factory pricing.
              </p>
              <div className="flex items-center gap-3 text-slate-400 pt-2">
                <a
                  href="#instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Follow @xapickids on Instagram');
                  }}
                  className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-rose-600 transition-colors"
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
                  className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:text-white hover:bg-blue-600 transition-colors"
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

      {/* Floating Switcher to Admin Portal (Protected via Phone & OTP) */}
      <button
        onClick={handleAccessAdminPortal}
        className="fixed bottom-6 left-6 z-40 bg-slate-900/95 backdrop-blur-md hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl border border-slate-700/80 flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 group cursor-pointer"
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
