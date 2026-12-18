import React from 'react';
import { CartItem, PlacedOrder, Product, ShippingAddress } from '../types';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
  RotateCcw,
} from 'lucide-react';

interface XapicBagCheckoutPageProps {
  mode: 'bag' | 'checkout';
  cart: CartItem[];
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

export const XapicBagCheckoutPage: React.FC<XapicBagCheckoutPageProps> = ({
  mode,
  cart,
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
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const activeStepIndex =
    mode === 'bag' ? 1 : checkoutStep === 1 ? 2 : checkoutStep === 2 ? 3 : 4;

  const journeySteps = [
    { idx: 1, label: '01 Shopping Bag' },
    { idx: 2, label: '02 Delivery Address' },
    { idx: 3, label: '03 Payment' },
    { idx: 4, label: '04 Confirmed' },
  ];

  return (
    <main className="w-full bg-white text-[#000000] flex-1">
      {/* =====================================================================
          TOP FULL-PAGE JOURNEY PROGRESS BAR
          ===================================================================== */}
      <div className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <button
            onClick={mode === 'checkout' && checkoutStep !== 3 ? onGoToBag : onBackToShop}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#000000] hover:text-[#000000] transition-colors cursor-pointer self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {mode === 'checkout' && checkoutStep !== 3
                ? 'Back to Shopping Bag'
                : 'Continue Shopping'}
            </span>
          </button>

          <div className="flex items-center flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
            {journeySteps.map((s) => {
              const isCurrent = activeStepIndex === s.idx;
              const isCompleted = activeStepIndex > s.idx;
              return (
                <div
                  key={s.idx}
                  className={`flex items-center gap-1.5 ${
                    isCurrent
                      ? 'text-[#000000] font-bold border-b-2 border-[#FD4900] pb-0.5'
                      : isCompleted
                      ? 'text-[#5A5A5A]'
                      : 'text-[#8E8E8E]'
                  }`}
                >
                  {isCompleted && <Check className="w-3.5 h-3.5 text-[#000000]" />}
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          VIEW A: FULL-PAGE SHOPPING BAG
          ===================================================================== */}
      {mode === 'bag' && (
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14 space-y-16">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FD4900] mb-1.5">
                XAPIC Wardrobe Selection
              </p>
              <div className="flex items-baseline gap-4">
                <h1 className="editorial-display text-3xl sm:text-5xl text-[#000000]">
                  SHOPPING BAG
                </h1>
                <span className="text-sm text-[#5A5A5A] font-medium">
                  ({totalQty} {totalQty === 1 ? 'item' : 'items'})
                </span>
              </div>
            </div>

            {cart.length > 0 && (
              <div className="w-full sm:w-80">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#000000]">
                    {subtotal >= 999
                      ? 'Free Express Shipping Unlocked'
                      : `Add ₹${999 - subtotal} for Free Express Shipping`}
                  </span>
                  <span className="text-[#5A5A5A] tabular-nums">₹999</span>
                </div>
                <div className="w-full h-1.5 bg-[#E5E5E5] overflow-hidden">
                  <div
                    className="h-full transition-all duration-500 bg-[#FD4900]"
                    style={{ width: `${shippingProgressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Empty Bag View */}
          {cart.length === 0 ? (
            <div className="py-16 sm:py-20 text-center border border-[#E5E5E5] bg-[#F4F4F4] px-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FD4900] mb-3">
                01 / Empty Bag
              </p>
              <h2 className="editorial-display text-3xl sm:text-4xl text-[#000000] mb-3">
                YOUR SHOPPING BAG IS EMPTY
              </h2>
              <p className="text-sm text-[#5A5A5A] max-w-md mx-auto mb-8 leading-relaxed">
                Explore pure 220 GSM combed-cotton kids wear crafted directly from our Tiruppur
                looms.
              </p>
              <button
                onClick={onBackToShop}
                className="px-8 py-3.5 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            /* Spacious 12-Column Shopping Bag Split */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left 7 Columns: Large Garment Rows */}
              <div className="lg:col-span-7 divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.id}-${item.size}-${item.color || 'std'}`}
                    className="py-6 sm:py-7 flex gap-5 sm:gap-7"
                  >
                    <div className="w-24 h-32 sm:w-32 sm:h-42 bg-[#F4F4F4] border border-[#E5E5E5] shrink-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <h3 className="text-base sm:text-lg font-semibold text-[#000000] leading-snug">
                            {item.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5A5A]">
                            <span>
                              Size: <strong className="text-[#000000]">{item.size}</strong>
                            </span>
                            {item.color && (
                              <span>
                                Color: <strong className="text-[#000000]">{item.color}</strong>
                              </span>
                            )}
                            <span>Unit Price: ₹{item.price}</span>
                          </div>
                        </div>

                        <p className="text-base sm:text-lg font-bold text-[#000000] tabular-nums shrink-0">
                          ₹{item.price * item.qty}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-5">
                        <div className="inline-flex items-center border border-[#E5E5E5] bg-[#FFFFFF]">
                          <button
                            onClick={() => onChangeQuantity(idx, -1)}
                            className="w-9 h-9 flex items-center justify-center text-[#000000] hover:bg-[#F4F4F4] transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-[#000000] tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => onChangeQuantity(idx, 1)}
                            className="w-9 h-9 flex items-center justify-center text-[#000000] hover:bg-[#E5E5E5]/60 transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveCartItem(idx)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5A5A] hover:text-[#FD4900] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right 5 Columns: Sticky Order Summary Panel */}
              <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#F4F4F4] border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <h2 className="editorial-display text-2xl text-[#000000] pb-4 border-b border-[#E5E5E5]">
                  ORDER SUMMARY
                </h2>

                {/* Promo / Coupon Code */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-[0.12em] text-[#5A5A5A]">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter DWL40 or XAPIC10"
                      value={couponInput}
                      onChange={(e) => onCouponInputChange(e.target.value)}
                      className="flex-1 text-xs uppercase tracking-wider px-4 py-3 bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#000000] text-[#000000] placeholder-[#8E8E8E]"
                    />
                    <button
                      onClick={() => onApplyCoupon()}
                      className="px-5 py-3 border border-[#000000] bg-white hover:bg-[#000000] hover:text-white text-[#000000] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>

                  {!couponCode && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onApplyCoupon('DWL40')}
                        className="text-[11px] font-medium text-[#000000] hover:text-[#FD4900] underline underline-offset-4 cursor-pointer"
                      >
                        Try DWL40 (15% Off)
                      </button>
                      <span className="text-[#8E8E8E]">&bull;</span>
                      <button
                        type="button"
                        onClick={() => onApplyCoupon('XAPIC10')}
                        className="text-[11px] font-medium text-[#000000] hover:text-[#FD4900] underline underline-offset-4 cursor-pointer"
                      >
                        Try XAPIC10 (10% Off)
                      </button>
                    </div>
                  )}

                  {couponCode && (
                    <div className="text-xs font-semibold text-[#000000] flex items-center justify-between bg-white border border-[#E5E5E5] px-3.5 py-2.5">
                      <span>
                        Coupon <strong>{couponCode}</strong> applied (
                        {Math.round(discountRate * 100)}% OFF)
                      </span>
                      <button
                        onClick={onRemoveCoupon}
                        className="text-[#FD4900] hover:text-[#000000] underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 text-sm border-t border-[#E5E5E5] pt-5">
                  <div className="flex justify-between text-[#5A5A5A]">
                    <span>Subtotal ({totalQty} items)</span>
                    <span className="font-semibold text-[#000000] tabular-nums">₹{subtotal}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#FD4900] font-medium">
                      <span>Coupon Discount ({couponCode})</span>
                      <span className="font-semibold tabular-nums">-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5A5A5A]">
                    <span>Express Delivery</span>
                    <span className="font-semibold text-[#000000] tabular-nums">
                      {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-4 border-t border-[#E5E5E5]">
                    <div>
                      <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#000000] block">
                        Total Amount
                      </span>
                      <span className="text-[11px] text-[#5A5A5A]">Inclusive of all taxes</span>
                    </div>
                    <span className="text-2xl font-extrabold text-[#000000] tabular-nums">
                      ₹{finalTotal}
                    </span>
                  </div>
                </div>

                {/* Primary Proceed to Address Button */}
                <button
                  onClick={onProceedToCheckout}
                  className="w-full py-4 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>Proceed to Delivery Address</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Reassurance Strip */}
                <div className="pt-4 border-t border-[#E5E5E5] space-y-2.5 text-xs text-[#5A5A5A]">
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-[#000000] shrink-0" />
                    <span>Direct dispatch from Kangeyam Road Hub, Tiruppur</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RotateCcw className="w-4 h-4 text-[#000000] shrink-0" />
                    <span>Easy 7-day size exchange &amp; hassle-free returns</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#FD4900] shrink-0" />
                    <span>100% skin-safe bio-washed 220 GSM cotton</span>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* Recommended Styles Below Bag */}
          {recommendedProducts.length > 0 && (
            <section className="pt-10 border-t border-[#E5E5E5]">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FD4900] mb-1">
                    Complete The Wardrobe
                  </p>
                  <h2 className="editorial-display text-3xl text-[#000000]">YOU MAY ALSO LIKE</h2>
                </div>
                <button
                  onClick={onBackToShop}
                  className="text-xs font-semibold uppercase tracking-[0.12em] text-[#000000] hover:text-[#FD4900] underline underline-offset-4 cursor-pointer"
                >
                  View All
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                {recommendedProducts.slice(0, 4).map((prod) => (
                  <article
                    key={prod.id}
                    onClick={() => onOpenProduct(prod)}
                    className="group cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[3/4] bg-[#F4F4F4] border border-[#E5E5E5] overflow-hidden mb-3">
                      <img
                        src={prod.image}
                        alt={prod.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <h3 className="text-sm font-semibold text-[#000000] line-clamp-1 group-hover:text-[#000000] transition-colors">
                      {prod.title}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-sm font-bold text-[#000000]">₹{prod.price}</span>
                      {prod.originalPrice > prod.price && (
                        <span className="text-xs text-[#8E8E8E] line-through">
                          ₹{prod.originalPrice}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* =====================================================================
          VIEW B: FULL-PAGE CHECKOUT (ADDRESS -> PAYMENT -> CONFIRMED)
          ===================================================================== */}
      {mode === 'checkout' && (
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14">
          {/* STEP 1 & STEP 2: 2-Column Spacious Checkout */}
          {checkoutStep !== 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left 7 Columns: Shipping Address / Payment Method */}
              <div className="lg:col-span-7 space-y-8">
                {checkoutStep === 1 && (
                  <div className="space-y-8">
                    <div className="border-b border-[#E5E5E5] pb-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FD4900] mb-1">
                        Step 01 of 02
                      </p>
                      <h1 className="editorial-display text-3xl sm:text-5xl text-[#000000]">
                        DELIVERY ADDRESS
                      </h1>
                      <p className="text-sm text-[#5A5A5A] mt-2">
                        Enter where you would like your Tiruppur cotton order delivered.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#5A5A5A] mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.fullName}
                          onChange={(e) =>
                            onUpdateShippingAddress({
                              ...shippingAddress,
                              fullName: e.target.value,
                            })
                          }
                          placeholder="Recipient full name"
                          className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-[#E5E5E5] focus:border-[#000000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#5A5A5A] mb-2">
                          Mobile Number
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.phone}
                          onChange={(e) =>
                            onUpdateShippingAddress({ ...shippingAddress, phone: e.target.value })
                          }
                          placeholder="+91 98401 23456"
                          className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-[#E5E5E5] focus:border-[#000000] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#5A5A5A] mb-2">
                          Flat / House No., Street &amp; Area
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.address}
                          onChange={(e) =>
                            onUpdateShippingAddress({
                              ...shippingAddress,
                              address: e.target.value,
                            })
                          }
                          placeholder="House number, street name, landmark"
                          className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-[#E5E5E5] focus:border-[#000000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#5A5A5A] mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) =>
                            onUpdateShippingAddress({ ...shippingAddress, city: e.target.value })
                          }
                          className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-[#E5E5E5] focus:border-[#000000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#5A5A5A] mb-2">
                          State
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.state}
                          onChange={(e) =>
                            onUpdateShippingAddress({ ...shippingAddress, state: e.target.value })
                          }
                          className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-[#E5E5E5] focus:border-[#000000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#5A5A5A] mb-2">
                          Pincode
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.pincode}
                          onChange={(e) =>
                            onUpdateShippingAddress({
                              ...shippingAddress,
                              pincode: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-[#E5E5E5] focus:border-[#000000] focus:outline-none tabular-nums"
                        />
                      </div>

                      <div className="flex items-end">
                        <div className="w-full px-4 py-3 bg-[#F4F4F4] border border-[#E5E5E5] text-xs text-[#5A5A5A]">
                          <strong className="text-[#000000] block">BlueDart Express</strong>
                          <span>Dispatch within 24 hrs from Tiruppur</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                      <button
                        onClick={onGoToBag}
                        className="px-6 py-3.5 border border-[#E5E5E5] hover:border-[#000000] text-xs font-semibold uppercase tracking-[0.12em] text-[#000000] transition-colors cursor-pointer"
                      >
                        Back to Bag
                      </button>

                      <button
                        onClick={() => {
                          onSetCheckoutStep(2);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-9 py-4 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Continue to Payment</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {checkoutStep === 2 && (
                  <div className="space-y-8">
                    <div className="border-b border-[#E5E5E5] pb-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FD4900] mb-1">
                        Step 02 of 02
                      </p>
                      <h1 className="editorial-display text-3xl sm:text-5xl text-[#000000]">
                        PAYMENT METHOD
                      </h1>
                      <p className="text-sm text-[#5A5A5A] mt-2">
                        Choose your preferred payment option to confirm your order.
                      </p>
                    </div>

                    {/* Shipping Address Recap */}
                    <div className="p-5 bg-[#F4F4F4] border border-[#E5E5E5] flex items-start justify-between gap-4">
                      <div className="text-sm space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5A5A5A]">
                          Delivering To
                        </p>
                        <p className="font-semibold text-[#000000]">
                          {shippingAddress.fullName} &bull; {shippingAddress.phone}
                        </p>
                        <p className="text-[#5A5A5A]">
                          {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.state}{' '}
                          — {shippingAddress.pincode}
                        </p>
                      </div>
                      <button
                        onClick={() => onSetCheckoutStep(1)}
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-[#000000] hover:text-[#FD4900] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>

                    {/* Payment Methods */}
                    <div className="space-y-3.5">
                      {[
                        {
                          id: 'upi' as const,
                          title: 'UPI Instant Pay',
                          subtitle: 'Google Pay, PhonePe, Paytm, BHIM UPI — Zero extra fee',
                        },
                        {
                          id: 'card' as const,
                          title: 'Credit / Debit Card',
                          subtitle: 'Visa, Mastercard, RuPay — 256-bit encrypted',
                        },
                        {
                          id: 'cod' as const,
                          title: 'Cash on Delivery',
                          subtitle: 'Pay via Cash or UPI when your order arrives at your doorstep',
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onSetPaymentMethod(opt.id)}
                          className={`w-full p-5 border text-left flex items-center justify-between transition-all cursor-pointer ${
                            paymentMethod === opt.id
                              ? 'border-[#000000] bg-[#CEE6F3]/25 ring-1 ring-[#000000]'
                              : 'border-[#E5E5E5] bg-white hover:border-[#000000]'
                          }`}
                        >
                          <div>
                            <p className="text-base font-semibold text-[#000000]">{opt.title}</p>
                            <p className="text-xs text-[#5A5A5A] mt-1">{opt.subtitle}</p>
                          </div>
                          <div
                            className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                              paymentMethod === opt.id
                                ? 'border-transparent bg-[#FD4900] text-white'
                                : 'border-[#8E8E8E]'
                            }`}
                          >
                            {paymentMethod === opt.id && <Check className="w-3.5 h-3.5" />}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                      <button
                        onClick={() => onSetCheckoutStep(1)}
                        className="px-6 py-3.5 border border-[#E5E5E5] hover:border-[#000000] text-xs font-semibold uppercase tracking-[0.12em] text-[#000000] transition-colors cursor-pointer"
                      >
                        Back to Address
                      </button>

                      <button
                        onClick={onProcessPayment}
                        disabled={isProcessingPayment}
                        className="px-10 py-4 bg-[#FD4900] hover:bg-black disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                      >
                        {isProcessingPayment
                          ? 'Confirming Order...'
                          : `Place Order — ₹${finalTotal}`}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 5 Columns: Persistent Order Summary */}
              <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#F4F4F4] border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
                  <h2 className="editorial-display text-2xl text-[#000000]">IN YOUR BAG</h2>
                  <button
                    onClick={onGoToBag}
                    className="text-xs font-semibold text-[#000000] hover:text-[#FD4900] underline cursor-pointer"
                  >
                    Edit ({totalQty})
                  </button>
                </div>

                <div className="divide-y divide-[#E5E5E5] max-h-80 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color || 'std'}`}
                      className="py-3.5 first:pt-0 flex items-center gap-4"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-14 h-18 object-cover object-top bg-white border border-[#E5E5E5] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#000000] truncate">{item.title}</p>
                        <p className="text-xs text-[#5A5A5A] mt-0.5">
                          Size {item.size} &bull; Qty {item.qty}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#000000] tabular-nums shrink-0">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 text-sm border-t border-[#E5E5E5] pt-4">
                  <div className="flex justify-between text-[#5A5A5A]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#000000] tabular-nums">₹{subtotal}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#FD4900] font-medium">
                      <span>Discount ({couponCode})</span>
                      <span className="font-semibold tabular-nums">-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5A5A5A]">
                    <span>Shipping</span>
                    <span className="font-semibold text-[#000000] tabular-nums">
                      {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-3 border-t border-[#E5E5E5]">
                    <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#000000]">
                      Payable Total
                    </span>
                    <span className="text-2xl font-extrabold text-[#000000] tabular-nums">
                      ₹{finalTotal}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* STEP 3: FULL-PAGE ORDER CONFIRMED */}
          {checkoutStep === 3 && confirmedOrder && (
            <div className="max-w-3xl mx-auto py-6 sm:py-10 space-y-10">
              <div className="text-center space-y-4">
                <div className="w-14 h-14 mx-auto bg-black text-white border border-black flex items-center justify-center">
                  <Check className="w-7 h-7 text-[#FA9819]" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FD4900]">
                  04 / Order Confirmed
                </p>
                <h1 className="editorial-display text-3xl sm:text-5xl text-[#000000]">
                  THANK YOU FOR YOUR ORDER
                </h1>
                <p className="text-sm text-[#5A5A5A]">
                  Order Reference{' '}
                  <strong className="text-[#000000]">{confirmedOrder.orderId}</strong> &bull; Placed
                  on {confirmedOrder.orderDate}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border border-[#E5E5E5] bg-[#F4F4F4] p-6 sm:p-8">
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5A5A5A] mb-1">
                      Shipping Address
                    </p>
                    <p className="font-semibold text-[#000000]">
                      {confirmedOrder.shippingAddress.fullName}
                    </p>
                    <p className="text-[#5A5A5A]">{confirmedOrder.shippingAddress.address}</p>
                    <p className="text-[#5A5A5A]">
                      {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state}{' '}
                      — {confirmedOrder.shippingAddress.pincode}
                    </p>
                    <p className="text-[#5A5A5A] mt-1">{confirmedOrder.shippingAddress.phone}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E5E5E5] space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#5A5A5A]">Carrier Partner</span>
                      <span className="font-semibold text-[#000000]">{confirmedOrder.carrier}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#5A5A5A]">Dispatch Hub</span>
                      <span className="font-semibold text-[#000000]">
                        {confirmedOrder.dispatchHub}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 md:border-l md:border-[#E5E5E5] md:pl-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5A5A5A]">
                    Items Ordered ({confirmedOrder.items.reduce((s, i) => s + i.qty, 0)})
                  </p>
                  <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                    {confirmedOrder.items.map((item) => (
                      <div
                        key={`${item.id}-${item.size}`}
                        className="flex items-center justify-between text-xs gap-3"
                      >
                        <div className="truncate">
                          <p className="font-semibold text-[#000000] truncate">{item.title}</p>
                          <p className="text-[#5A5A5A]">
                            Size {item.size} &times; {item.qty}
                          </p>
                        </div>
                        <span className="font-bold text-[#000000] shrink-0 tabular-nums">
                          ₹{item.price * item.qty}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-[#E5E5E5] flex items-baseline justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#000000]">
                      Total Paid
                    </span>
                    <span className="text-xl font-extrabold text-[#000000] tabular-nums">
                      ₹{confirmedOrder.total}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={onDownloadInvoice}
                  className="w-full sm:w-auto px-7 py-3.5 border border-[#000000] bg-white text-[#000000] hover:bg-[#F4F4F4] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Receipt</span>
                </button>
                <button
                  onClick={onBackToShop}
                  className="w-full sm:w-auto px-8 py-3.5 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
