import React, { useState, useEffect } from 'react';
import { CartItem, PlacedOrder, Product, ShippingAddress } from '../types';
import { Check, Download, Heart, ArrowRight } from 'lucide-react';

interface XapicBagCheckoutPageProps {
  mode: 'bag' | 'checkout';
  initialBagTab?: 'bag' | 'favourites';
  cart: CartItem[];
  favouriteProducts?: Product[];
  allProducts?: Product[];
  subtotal: number;
  discountAmount: number;
  discountRate: number;
  couponCode: string;
  couponInput: string;
  shippingFee: number;
  finalTotal: number;
  shippingProgressPct: number;
  checkoutStep: 1 | 2 | 3;
  shippingAddress: ShippingAddress;
  paymentMethod: 'upi' | 'card' | 'cod';
  isProcessingPayment: boolean;
  confirmedOrder: PlacedOrder | null;
  recommendedProducts: Product[];
  onBackToShop: () => void;
  onGoToBag: () => void;
  onProceedToCheckout: () => void;
  onChangeQuantity: (idx: number, delta: number) => void;
  onRemoveCartItem: (idx: number) => void;
  onToggleWishlist?: (productId: string) => void;
  onAddToCart?: (productId: string, size: string, color?: string) => void;
  onCouponInputChange: (val: string) => void;
  onApplyCoupon: (codeOverride?: string) => void;
  onRemoveCoupon: () => void;
  onSetCheckoutStep: (step: 1 | 2 | 3) => void;
  onUpdateShippingAddress: (addr: ShippingAddress) => void;
  onSetPaymentMethod: (method: 'upi' | 'card' | 'cod') => void;
  onProcessPayment: () => void;
  onDownloadInvoice: () => void;
  onOpenProduct: (product: Product) => void;
}

const formatSize = (sz: string) => sz.replace(/(\d+)\s*-\s*(\d+)/g, '$1–$2');

export const XapicBagCheckoutPage: React.FC<XapicBagCheckoutPageProps> = ({
  mode,
  initialBagTab = 'bag',
  cart,
  favouriteProducts = [],
  allProducts = [],
  subtotal,
  discountAmount,
  discountRate,
  couponCode,
  couponInput,
  shippingFee,
  finalTotal,
  shippingProgressPct,
  checkoutStep,
  shippingAddress,
  paymentMethod,
  isProcessingPayment,
  confirmedOrder,
  recommendedProducts,
  onBackToShop,
  onGoToBag,
  onProceedToCheckout,
  onChangeQuantity,
  onRemoveCartItem,
  onToggleWishlist,
  onAddToCart,
  onCouponInputChange,
  onApplyCoupon,
  onRemoveCoupon,
  onSetCheckoutStep,
  onUpdateShippingAddress,
  onSetPaymentMethod,
  onProcessPayment,
  onDownloadInvoice,
  onOpenProduct,
}) => {
  const [bagTab, setBagTab] = useState<'bag' | 'favourites'>(initialBagTab);
  const [agreedTerms, setAgreedTerms] = useState(true);

  useEffect(() => {
    setBagTab(initialBagTab);
  }, [initialBagTab]);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const findColorHex = (item: CartItem) => {
    const prod = allProducts.find((p) => p.id === item.id);
    if (!prod || !prod.colors || prod.colors.length === 0) return '#111111';
    const match = prod.colors.find((c) => c.name === item.color);
    return match?.hex || prod.colors[0].hex;
  };

  /* =========================================================================
     VIEW A: SHOPPING BAG & FAVOURITES (Matches XIV bag.html)
     ========================================================================= */
  if (mode === 'bag') {
    return (
      <main className="max-w-[1200px] w-full mx-auto px-5 sm:px-9 py-9 pb-20 flex-1">
        {/* Tabs matching bag.html */}
        <div className="flex items-center gap-7 mb-6">
          <button
            type="button"
            onClick={() => setBagTab('bag')}
            className={`xiv-grotesk text-[13px] font-bold tracking-[0.05em] uppercase py-1.5 transition-colors cursor-pointer ${
              bagTab === 'bag' ? 'text-[#111111]' : 'text-[#8a8a8a] hover:text-[#111111]'
            }`}
          >
            Shopping Bag ({totalQty})
          </button>

          <button
            type="button"
            onClick={() => setBagTab('favourites')}
            className={`xiv-grotesk text-[13px] font-bold tracking-[0.05em] uppercase py-1.5 inline-flex items-center gap-2 transition-colors cursor-pointer ${
              bagTab === 'favourites' ? 'text-[#111111]' : 'text-[#8a8a8a] hover:text-[#111111]'
            }`}
          >
            <span className="w-7 h-7 bg-white/80 border border-[#e5e5e5] inline-flex items-center justify-center">
              <Heart
                className={`w-3.5 h-3.5 stroke-[1.8] ${
                  bagTab === 'favourites' ? 'fill-[#111111] text-[#111111]' : ''
                }`}
              />
            </span>
            <span>Favourites ({favouriteProducts.length})</span>
          </button>
        </div>

        {bagTab === 'bag' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10 lg:gap-[60px] items-start">
            {/* Left Bag Grid with Vertical Controls Rail */}
            <section className="border-y border-[#dcdcdc] py-7">
              {cart.length > 0 && (
                <div className="mb-7 pb-5 border-b border-dashed border-[#d4d4d4]">
                  <div className="flex justify-between text-[12px] mb-2">
                    <span className="font-semibold text-[#111111]">
                      {subtotal >= 999
                        ? 'Free Express Shipping Unlocked'
                        : `Add ₹${(999 - subtotal).toLocaleString('en-IN')} for Free Express Shipping`}
                    </span>
                    <span className="xiv-grotesk text-[#5e5e5e] tabular-nums">₹999</span>
                  </div>
                  <div className="w-full h-1 bg-[#e5e5e5] overflow-hidden">
                    <div
                      className="h-full bg-[#000e8a] transition-all duration-500"
                      style={{ width: `${shippingProgressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {cart.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="xiv-grotesk text-xs uppercase tracking-[0.12em] text-[#000e8a] font-bold">
                    Empty Bag
                  </p>
                  <p className="text-sm text-[#5e5e5e] max-w-sm mx-auto">
                    Your shopping bag is empty. Explore pure 220 GSM combed cotton pieces crafted at
                    Tiruppur.
                  </p>
                  <button
                    type="button"
                    onClick={onBackToShop}
                    className="px-8 h-[44px] bg-[#d9d9d9] hover:bg-[#111111] text-[#111111] hover:text-white xiv-grotesk text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Go To Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {cart.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color || 'std'}`}
                      className="grid grid-cols-[1fr_36px] gap-3"
                    >
                      <div>
                        <div className="relative border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.7] overflow-hidden mb-2.5">
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                          {onToggleWishlist && (
                            <button
                              type="button"
                              onClick={() => onToggleWishlist(item.id)}
                              aria-label="Save to favourites"
                              className="absolute right-0 bottom-0 w-[34px] h-[34px] bg-white/90 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Heart className="w-3.5 h-3.5 stroke-[1.7]" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-[13.5px] font-semibold text-[#111111] truncate">
                            {item.title}
                          </p>
                          <p className="xiv-grotesk text-[13.5px] font-semibold tabular-nums shrink-0">
                            ₹{(item.price * item.qty).toLocaleString('en-IN')}
                          </p>
                        </div>
                        {item.color && (
                          <p className="text-[11.5px] text-[#8a8a8a] mt-0.5">{item.color}</p>
                        )}
                      </div>

                      {/* Signature XIV Vertical Control Column */}
                      <div className="flex flex-col items-center gap-3.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => onRemoveCartItem(idx)}
                          aria-label="Remove item"
                          className="text-[20px] leading-none text-[#5e5e5e] hover:text-[#111111] mb-4 cursor-pointer"
                        >
                          &times;
                        </button>

                        <span className="xiv-grotesk text-[11px] font-bold text-[#111111] text-center leading-tight tabular-nums">
                          {formatSize(item.size)}
                        </span>

                        <span
                          className="w-6 h-6 border border-[#bdbdbd]"
                          style={{ backgroundColor: findColorHex(item) }}
                          title={item.color || 'Selected shade'}
                        />

                        <div className="flex flex-col border border-[#bdbdbd] w-6">
                          <button
                            type="button"
                            onClick={() => onChangeQuantity(idx, 1)}
                            aria-label="Increase quantity"
                            className="h-[22px] border-b border-[#bdbdbd] flex items-center justify-center text-[12px] font-semibold hover:bg-[#111111] hover:text-white cursor-pointer"
                          >
                            +
                          </button>
                          <span className="h-[22px] flex items-center justify-center text-[12px] font-semibold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onChangeQuantity(idx, -1)}
                            aria-label="Decrease quantity"
                            className="h-[22px] border-t border-[#bdbdbd] flex items-center justify-center text-[12px] font-semibold hover:bg-[#111111] hover:text-white cursor-pointer"
                          >
                            −
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Right Sticky Order Summary Card matching bag.html */}
            <aside className="lg:sticky lg:top-24 border border-[#dcdcdc] bg-[#f8f8f8]/75 px-7 py-9 space-y-5">
              <h2 className="xiv-grotesk text-[14px] font-bold tracking-[0.04em] uppercase">
                Order Summary
              </h2>

              {/* Promo Code Input */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => onCouponInputChange(e.target.value)}
                    placeholder="DWL40 or XAPIC10"
                    className="flex-1 h-[38px] px-3 bg-white border border-[#dcdcdc] text-[12px] uppercase tracking-wider focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={() => onApplyCoupon()}
                    className="px-4 h-[38px] border border-[#111111] bg-white hover:bg-[#111111] hover:text-white xiv-grotesk text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>

                {!couponCode ? (
                  <div className="flex gap-2.5 text-[11px] text-[#5e5e5e]">
                    <button
                      type="button"
                      onClick={() => onApplyCoupon('DWL40')}
                      className="underline hover:text-[#000e8a] cursor-pointer"
                    >
                      DWL40 (15%)
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => onApplyCoupon('XAPIC10')}
                      className="underline hover:text-[#000e8a] cursor-pointer"
                    >
                      XAPIC10 (10%)
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-[11.5px] bg-white border border-[#dcdcdc] px-3 py-2">
                    <span>
                      <strong>{couponCode}</strong> ({Math.round(discountRate * 100)}% off)
                    </span>
                    <button
                      type="button"
                      onClick={onRemoveCoupon}
                      className="underline text-[#000e8a] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 text-[13px] pt-2 tabular-nums">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#000e8a] font-semibold">
                    <span>Discount ({couponCode})</span>
                    <span>−₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
                </div>
              </div>

              <div className="h-px bg-[#dcdcdc]" />

              <div className="flex justify-between items-baseline xiv-grotesk font-bold tabular-nums">
                <span className="text-[14px]">
                  TOTAL <small className="font-normal text-[#8a8a8a]">(TAX INCL.)</small>
                </span>
                <span className="text-[18px]">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>

              <label className="flex items-start gap-2.5 text-[11.5px] text-[#5e5e5e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 accent-[#111111]"
                />
                <span>I agree to the Terms and Conditions</span>
              </label>

              <button
                type="button"
                disabled={cart.length === 0 || !agreedTerms}
                onClick={onProceedToCheckout}
                className="w-full h-[46px] bg-[#d9d9d9] hover:bg-[#111111] disabled:opacity-40 text-[#111111] hover:text-white xiv-grotesk text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer"
              >
                CONTINUE
              </button>
            </aside>
          </div>
        ) : (
          /* Favourites View */
          <section className="border-y border-[#dcdcdc] py-8">
            {favouriteProducts.length === 0 ? (
              <div className="py-12 text-center space-y-4">
                <p className="text-sm text-[#5e5e5e]">No saved favourites yet.</p>
                <button
                  type="button"
                  onClick={onBackToShop}
                  className="px-7 h-[42px] bg-[#d9d9d9] hover:bg-[#111111] hover:text-white xiv-grotesk text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                >
                  Browse Collection
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {favouriteProducts.map((p) => (
                  <article key={p.id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p)}
                      className="block border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.6] overflow-hidden mb-2.5 cursor-pointer"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <span className="text-[13px] font-semibold truncate">{p.title}</span>
                      <span className="xiv-grotesk text-[13px] font-semibold tabular-nums">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {onAddToCart && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(p.id, p.sizes[0] || '4-5Y', p.colors?.[0]?.name)}
                          className="flex-1 h-[36px] bg-[#d9d9d9] hover:bg-[#111111] hover:text-white xiv-grotesk text-[11px] font-semibold uppercase cursor-pointer"
                        >
                          Add to Bag
                        </button>
                      )}
                      {onToggleWishlist && (
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(p.id)}
                          className="px-3 h-[36px] border border-[#dcdcdc] hover:border-[#111111] text-xs cursor-pointer"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Recommended Row */}
        {recommendedProducts.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[#dcdcdc]">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="xiv-grotesk text-[18px] font-bold uppercase tracking-[0.03em]">
                You May Also Like
              </h2>
              <button
                type="button"
                onClick={onBackToShop}
                className="xiv-grotesk text-[12px] text-[#5e5e5e] underline hover:text-[#111111] cursor-pointer"
              >
                See All
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {recommendedProducts.slice(0, 4).map((prod) => (
                <article
                  key={prod.id}
                  onClick={() => onOpenProduct(prod)}
                  className="group cursor-pointer"
                >
                  <div className="border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.6] overflow-hidden mb-2.5">
                    <img
                      src={prod.image}
                      alt={prod.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.035] transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-semibold truncate">{prod.title}</h3>
                    <span className="xiv-grotesk text-[13px] font-semibold tabular-nums shrink-0">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    );
  }

  /* =========================================================================
     VIEW B: MULTI-STEP CHECKOUT (Matches XIV checkout.html)
     ========================================================================= */
  return (
    <main className="max-w-[1120px] w-full mx-auto px-5 sm:px-9 py-10 pb-20 flex-1">
      {/* Long Left Arrow Back */}
      <button
        type="button"
        onClick={checkoutStep === 3 ? onBackToShop : onGoToBag}
        aria-label="Back to Shopping Bag"
        className="inline-flex items-center gap-2 mb-8 text-[#111111] hover:-translate-x-1 transition-transform cursor-pointer"
      >
        <svg width="42" height="16" viewBox="0 0 42 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <line x1="42" y1="8" x2="2" y2="8" />
          <polyline points="9 1 2 8 9 15" />
        </svg>
      </button>

      <h1 className="font-black text-[32px] tracking-[-0.02em] uppercase mb-4">CHECKOUT</h1>

      {/* Step Tabs */}
      <div className="flex items-center gap-8 mb-9">
        {[
          { step: 1 as const, label: 'INFORMATION' },
          { step: 2 as const, label: 'SHIPPING & PAYMENT' },
          { step: 3 as const, label: 'CONFIRMED' },
        ].map((s) => (
          <button
            key={s.step}
            type="button"
            disabled={s.step === 3 && !confirmedOrder}
            onClick={() => {
              if (s.step < 3) onSetCheckoutStep(s.step);
            }}
            className={`xiv-grotesk text-[13px] tracking-[0.04em] uppercase transition-colors cursor-pointer disabled:cursor-default ${
              checkoutStep === s.step
                ? 'text-[#111111] font-bold'
                : 'text-[#8a8a8a] font-semibold hover:text-[#111111]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {checkoutStep !== 3 ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-12 lg:gap-[80px] items-start">
          {/* Left Form */}
          <div>
            {checkoutStep === 1 && (
              <div className="space-y-3">
                <h2 className="xiv-grotesk text-[12px] font-bold tracking-[0.05em] uppercase mb-3">
                  Contact &amp; Delivery Address
                </h2>
                <input
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) =>
                    onUpdateShippingAddress({ ...shippingAddress, fullName: e.target.value })
                  }
                  placeholder="Full Name"
                  className="w-full h-[46px] border border-[#d4d4d4] bg-white/45 focus:bg-white focus:border-[#111111] px-4 text-[13px] outline-none"
                />
                <input
                  type="text"
                  value={shippingAddress.phone}
                  onChange={(e) =>
                    onUpdateShippingAddress({ ...shippingAddress, phone: e.target.value })
                  }
                  placeholder="Phone (+91)"
                  className="w-full h-[46px] border border-[#d4d4d4] bg-white/45 focus:bg-white focus:border-[#111111] px-4 text-[13px] outline-none tabular-nums"
                />
                <input
                  type="text"
                  value={shippingAddress.address}
                  onChange={(e) =>
                    onUpdateShippingAddress({ ...shippingAddress, address: e.target.value })
                  }
                  placeholder="Flat / House No., Street & Landmark"
                  className="w-full h-[46px] border border-[#d4d4d4] bg-white/45 focus:bg-white focus:border-[#111111] px-4 text-[13px] outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      onUpdateShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                    placeholder="City"
                    className="w-full h-[46px] border border-[#d4d4d4] bg-white/45 focus:bg-white focus:border-[#111111] px-4 text-[13px] outline-none"
                  />
                  <input
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) =>
                      onUpdateShippingAddress({ ...shippingAddress, state: e.target.value })
                    }
                    placeholder="State"
                    className="w-full h-[46px] border border-[#d4d4d4] bg-white/45 focus:bg-white focus:border-[#111111] px-4 text-[13px] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={shippingAddress.pincode}
                    onChange={(e) =>
                      onUpdateShippingAddress({ ...shippingAddress, pincode: e.target.value })
                    }
                    placeholder="Pincode"
                    className="w-full h-[46px] border border-[#d4d4d4] bg-white/45 focus:bg-white focus:border-[#111111] px-4 text-[13px] outline-none tabular-nums"
                  />
                  <div className="h-[46px] border border-[#dcdcdc] bg-[#f8f8f8] px-4 flex items-center text-[12px] text-[#5e5e5e]">
                    BlueDart Express · 24h
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSetCheckoutStep(2);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-between gap-7 bg-[#d9d9d9] hover:bg-[#111111] text-[#111111] hover:text-white h-[44px] px-5 min-w-[220px] xiv-grotesk text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    <span>Shipping &amp; Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 2 && (
              <div className="space-y-5">
                <div className="border border-[#dcdcdc] bg-white/60 p-4 flex items-start justify-between gap-4 text-[13px]">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[#8a8a8a] font-bold mb-1">
                      Delivering To
                    </p>
                    <p className="font-semibold">
                      {shippingAddress.fullName} · {shippingAddress.phone}
                    </p>
                    <p className="text-[#5e5e5e]">
                      {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.state} —{' '}
                      {shippingAddress.pincode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetCheckoutStep(1)}
                    className="text-[12px] underline cursor-pointer shrink-0"
                  >
                    Change
                  </button>
                </div>

                <h2 className="xiv-grotesk text-[12px] font-bold tracking-[0.05em] uppercase">
                  Select Payment Method
                </h2>

                <div className="space-y-3">
                  {[
                    {
                      id: 'upi' as const,
                      title: 'UPI Instant Pay',
                      subtitle: 'Google Pay, PhonePe, Paytm, BHIM — Zero fee',
                    },
                    {
                      id: 'card' as const,
                      title: 'Credit / Debit Card',
                      subtitle: 'Visa, Mastercard, RuPay — 256-bit encrypted',
                    },
                    {
                      id: 'cod' as const,
                      title: 'Cash on Delivery',
                      subtitle: 'Pay via Cash or UPI when delivered',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetPaymentMethod(opt.id)}
                      className={`w-full border p-4.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                        paymentMethod === opt.id
                          ? 'border-[#111111] bg-white'
                          : 'border-[#d4d4d4] bg-white/45 hover:border-[#111111]'
                      }`}
                    >
                      <div>
                        <p className="text-[13.5px] font-semibold">{opt.title}</p>
                        <p className="text-[12px] text-[#5e5e5e] mt-0.5">{opt.subtitle}</p>
                      </div>
                      <span
                        className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                          paymentMethod === opt.id
                            ? 'bg-[#111111] border-[#111111] text-white'
                            : 'border-[#8a8a8a]'
                        }`}
                      >
                        {paymentMethod === opt.id && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => onSetCheckoutStep(1)}
                    className="h-[44px] px-5 border border-[#dcdcdc] hover:border-[#111111] xiv-grotesk text-[12px] font-semibold uppercase cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isProcessingPayment}
                    onClick={onProcessPayment}
                    className="h-[46px] px-8 bg-[#111111] hover:bg-[#000e8a] disabled:opacity-50 text-white xiv-grotesk text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer tabular-nums"
                  >
                    {isProcessingPayment
                      ? 'Confirming...'
                      : `Place Order — ₹${finalTotal.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Signature XIV Order Card with Cobalt Count Corner */}
          <aside className="border border-[#dcdcdc] bg-[#f8f8f8]/75 px-7 pt-9 pb-7 relative">
            <span className="absolute top-0 right-0 w-10 h-10 bg-white border-l border-b border-[#e5e5e5] flex items-center justify-center xiv-grotesk text-[13px] font-bold text-[#000e8a] tabular-nums">
              {totalQty}
            </span>

            <h2 className="xiv-grotesk text-[13.5px] font-bold tracking-[0.04em] uppercase mb-6">
              Your Order
            </h2>

            <div className="flex flex-col gap-5 pb-6 border-b border-[#dcdcdc]">
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}-${item.color || 'std'}`}
                  className="grid grid-cols-[92px_1fr] gap-4"
                >
                  <div className="border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.6] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-col justify-between py-1 min-w-0">
                    <div>
                      <div className="flex justify-between gap-2 items-baseline">
                        <span className="text-[13px] font-semibold truncate">{item.title}</span>
                        <button
                          type="button"
                          onClick={onGoToBag}
                          className="text-[11.5px] underline shrink-0 cursor-pointer"
                        >
                          Change
                        </button>
                      </div>
                      <p className="text-[12px] text-[#8a8a8a] mt-1">
                        {formatSize(item.size)}
                        {item.color ? ` / ${item.color}` : ''}
                      </p>
                    </div>
                    <div className="flex justify-between items-baseline text-[13px] tabular-nums">
                      <span className="xiv-grotesk font-semibold text-[#000e8a]">
                        Qty {item.qty}
                      </span>
                      <span className="font-semibold">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-5 space-y-2 text-[13px] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#000e8a] font-semibold">
                  <span>Discount ({couponCode})</span>
                  <span>−₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between xiv-grotesk text-[15px] font-bold pt-4 mt-3 border-t border-[#dcdcdc]">
                <span>Total</span>
                <span>₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        confirmedOrder && (
          <div className="border border-[#111111] bg-white px-8 py-10 text-center max-w-[560px] mx-auto space-y-5">
            <div className="w-12 h-12 mx-auto bg-[#111111] text-white flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <p className="xiv-grotesk text-[11px] font-bold uppercase tracking-[0.18em] text-[#000e8a]">
              Order Confirmed
            </p>
            <h2 className="font-black text-[28px] uppercase tracking-[-0.02em]">
              Thank You
            </h2>
            <p className="text-[13px] text-[#5e5e5e] tabular-nums">
              Reference <strong className="text-[#111111]">{confirmedOrder.orderId}</strong> ·{' '}
              {confirmedOrder.orderDate}
            </p>
            <div className="text-left border-t border-[#dcdcdc] pt-4 space-y-1.5 text-[12.5px]">
              <p className="font-semibold">{confirmedOrder.shippingAddress.fullName}</p>
              <p className="text-[#5e5e5e]">
                {confirmedOrder.shippingAddress.address}, {confirmedOrder.shippingAddress.city},{' '}
                {confirmedOrder.shippingAddress.state} — {confirmedOrder.shippingAddress.pincode}
              </p>
              <p className="text-[#5e5e5e]">
                {confirmedOrder.carrier} · {confirmedOrder.dispatchHub}
              </p>
              <div className="flex justify-between pt-3 border-t border-[#e5e5e5] xiv-grotesk font-bold text-[15px] tabular-nums">
                <span>Total Paid</span>
                <span>₹{confirmedOrder.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
              <button
                type="button"
                onClick={onDownloadInvoice}
                className="h-[44px] px-6 border border-[#111111] xiv-grotesk text-[12px] font-semibold uppercase inline-flex items-center justify-center gap-2 hover:bg-[#f5f5f5] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Receipt</span>
              </button>
              <button
                type="button"
                onClick={onBackToShop}
                className="h-[44px] px-7 bg-[#111111] text-white xiv-grotesk text-[12px] font-semibold uppercase hover:bg-[#000e8a] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )
      )}
    </main>
  );
};
