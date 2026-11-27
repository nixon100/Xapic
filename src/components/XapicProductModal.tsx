import React, { useState } from 'react';
import { Product, ProductReview } from '../types';
import { submitProductReview } from '../services/api';
import {
  getCompleteProduct,
  standardSizeChart,
  checkDeliveryPincode,
  DeliveryCheckResult,
} from '../data/productEnricher';
import {
  X,
  Star,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Heart,
  Maximize2,
  Ruler,
  Check,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';

interface XapicProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (productId: string, size: string, color?: string) => void;
  onBuyNow: (productId: string, size: string, color?: string) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
  onShowToast: (msg: string, isSuccess?: boolean) => void;
}

export const XapicProductModal: React.FC<XapicProductModalProps> = ({
  product: rawProduct,
  isOpen,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onShowToast,
}) => {
  const product = getCompleteProduct(rawProduct);

  // Gallery state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || 'Jet Black');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '4-5Y');

  // Pincode Delivery checker state
  const [pincodeInput, setPincodeInput] = useState('641601');
  const [deliveryResult, setDeliveryResult] = useState<DeliveryCheckResult | null>(() =>
    checkDeliveryPincode('641601')
  );

  // Sub-modals state
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<'inches' | 'cm'>('inches');
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  // Reviews state
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4' | 'photos'>('all');
  const [reviewsList, setReviewsList] = useState<ProductReview[]>(product.reviews || []);
  const [votedReviews, setVotedReviews] = useState<Record<string, 'up' | 'down'>>({});

  // Write Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newFitFeedback, setNewFitFeedback] = useState<'True to size' | 'Runs small' | 'Runs large'>(
    'True to size'
  );

  const discountPercent = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const result = checkDeliveryPincode(pincodeInput);
    setDeliveryResult(result);
    if (result.isDeliverable) {
      onShowToast(`Deliverable to ${result.city} (${result.pincode})`);
    } else {
      onShowToast('Please enter a valid 6-digit postal code', false);
    }
  };

  const handleVoteReview = (reviewId: string, type: 'up' | 'down') => {
    if (votedReviews[reviewId]) {
      onShowToast('You have already submitted feedback for this review');
      return;
    }
    setVotedReviews((prev) => ({ ...prev, [reviewId]: type }));
    setReviewsList((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            helpfulCount: type === 'up' ? r.helpfulCount + 1 : r.helpfulCount,
            unhelpfulCount: type === 'down' ? (r.unhelpfulCount || 0) + 1 : r.unhelpfulCount,
          };
        }
        return r;
      })
    );
    onShowToast(type === 'up' ? 'Marked as helpful' : 'Feedback recorded');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewTitle.trim() || !newReviewComment.trim()) {
      onShowToast('Please fill in both title and comment', false);
      return;
    }

    const createdReview: ProductReview = {
      id: `user-rev-${Date.now()}`,
      author: newReviewAuthor.trim() || 'Verified Buyer',
      location: newReviewCity.trim() ? `${newReviewCity.trim()}, India` : 'Verified Buyer, India',
      rating: newRating,
      date: 'Just now',
      title: newReviewTitle.trim(),
      comment: newReviewComment.trim(),
      verifiedBuyer: true,
      helpfulCount: 1,
      sizeBought: selectedSize,
      fitFeedback: newFitFeedback,
    };

    setReviewsList([createdReview, ...reviewsList]);
    setIsWriteReviewOpen(false);
    setNewReviewTitle('');
    setNewReviewComment('');
    setNewReviewAuthor('');
    setNewReviewCity('');
    submitProductReview({
      productId: product.id,
      author: createdReview.author,
      location: createdReview.location,
      rating: createdReview.rating,
      title: createdReview.title,
      comment: createdReview.comment,
      sizeBought: createdReview.sizeBought,
      fitFeedback: createdReview.fitFeedback,
    }).catch(console.warn);
    onShowToast('Thank you! Your review has been submitted.');
  };

  const filteredReviews = reviewsList.filter((rev) => {
    if (reviewFilter === '5') return rev.rating === 5;
    if (reviewFilter === '4') return rev.rating === 4;
    if (reviewFilter === 'photos') return rev.images && rev.images.length > 0;
    return true;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-[#0A0A0A] flex flex-col w-full h-full min-h-screen">
      {/* =====================================================================
          1. MINIMAL STICKY TOP BAR
          ===================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] px-5 sm:px-8 lg:px-12 h-14 flex items-center justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={onClose}
            className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Back to Collection"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <span className="text-[#D4D4D4] hidden sm:inline">/</span>

          <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#737373] truncate">
            <span>{product.genderLabel}</span>
            <span>/</span>
            <span className="text-[#0A0A0A] font-medium truncate">{product.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              onShowToast('Product link copied to clipboard');
            }}
            className="p-2 text-[#525252] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            title="Share Product"
            aria-label="Share Product"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onToggleWishlist(product.id)}
            className={`p-2 transition-colors cursor-pointer ${
              isWishlisted ? 'text-[#A80008]' : 'text-[#525252] hover:text-[#A80008]'
            }`}
            title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            aria-label="Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={onClose}
            className="p-2 text-[#525252] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            title="Close"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* =====================================================================
          2. PURE STUDIO GALLERY STAGE (CLEAN NEUTRAL CANVAS, NO RED BACKDROP)
          ===================================================================== */}
      <section className="w-full bg-white text-[#0A0A0A] border-b border-[#E5E5E5]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-6 lg:gap-10">
            {/* Left Vertical Filmstrip Thumbnails (Desktop) */}
            {images.length > 1 && (
              <div className="hidden lg:flex lg:col-span-2 flex-col gap-3 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`group relative w-full aspect-[3/4] bg-[#F6F6F6] overflow-hidden border transition-all cursor-pointer shrink-0 ${
                      selectedImageIndex === idx
                        ? 'border-[#0A0A0A] ring-1 ring-[#0A0A0A] opacity-100'
                        : 'border-[#EAEAEA] opacity-65 hover:opacity-100 hover:border-[#A3A3A3]'
                    }`}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <img
                      src={img}
                      alt={`${product.title} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute bottom-1.5 right-1.5 bg-white/90 text-[#0A0A0A] text-[9px] font-medium px-1.5 py-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Center Luxury Studio Hero Frame */}
            <div
              className={`${
                images.length > 1 ? 'lg:col-span-7' : 'lg:col-span-9'
              } flex flex-col items-center`}
            >
              <div className="relative w-full max-w-[540px] aspect-[4/5] bg-[#F7F7F7] border border-[#EBEBEB] overflow-hidden group">
                <img
                  key={selectedImageIndex}
                  src={images[selectedImageIndex] || product.image}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top cursor-zoom-in transition-all duration-500 group-hover:scale-[1.025]"
                  onClick={() => setIsImageLightboxOpen(true)}
                />

                {/* Top-Right Minimal Zoom Trigger */}
                <button
                  onClick={() => setIsImageLightboxOpen(true)}
                  className="absolute top-3.5 right-3.5 w-9 h-9 bg-white/95 border border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white hover:border-[#0A0A0A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                  title="Zoom Fullscreen"
                  aria-label="Zoom Fullscreen"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {/* Prev / Next Gallery Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setSelectedImageIndex((prev) =>
                          prev === 0 ? images.length - 1 : prev - 1
                        )
                      }
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 border border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white hover:border-[#0A0A0A] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex((prev) => (prev + 1) % images.length)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 border border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white hover:border-[#0A0A0A] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                {/* Bottom Minimal Slide Counter + Progress Bar */}
                {images.length > 1 && (
                  <div className="absolute inset-x-0 bottom-0 px-4 py-3 bg-gradient-to-t from-black/25 via-transparent to-transparent flex items-center justify-between gap-4">
                    <span className="bg-white/95 border border-[#E5E5E5] text-[#0A0A0A] text-[10px] font-semibold tracking-[0.14em] px-2.5 py-1 tabular-nums">
                      0{selectedImageIndex + 1} / 0{images.length}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedImageIndex(idx)}
                          aria-label={`Go to photo ${idx + 1}`}
                          className={`h-1 transition-all cursor-pointer ${
                            selectedImageIndex === idx
                              ? 'w-7 bg-[#0A0A0A]'
                              : 'w-2.5 bg-white/80 hover:bg-white'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile / Tablet Horizontal Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex lg:hidden items-center justify-center gap-2.5 mt-4 overflow-x-auto max-w-full pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`w-15 h-20 bg-[#F6F6F6] overflow-hidden border transition-all shrink-0 cursor-pointer ${
                        selectedImageIndex === idx
                          ? 'border-[#0A0A0A] ring-1 ring-[#0A0A0A] opacity-100'
                          : 'border-[#E5E5E5] opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.title} view ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Clean Studio Dossier */}
            <div className="lg:col-span-3 hidden lg:flex flex-col justify-between self-stretch border-l border-[#EAEAEA] pl-8 py-2">
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#737373]">
                    Collection
                  </p>
                  <p className="text-sm font-medium text-[#0A0A0A] mt-1">
                    {product.genderLabel} {product.subcategory ? `· ${product.subcategory}` : ''}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#737373]">
                    Fabric Weight
                  </p>
                  <p className="text-sm font-medium text-[#0A0A0A] mt-1">
                    {product.gsm || 220} GSM Combed Cotton
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#737373]">
                    Craft Origin
                  </p>
                  <p className="text-sm font-medium text-[#0A0A0A] mt-1">
                    Tiruppur Looms, Tamil Nadu
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#737373]">
                    Edition
                  </p>
                  <p className="text-sm font-medium text-[#0A0A0A] mt-1">
                    {product.tag || 'Everyday Essential'}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-[#EAEAEA]">
                <button
                  onClick={() => setIsImageLightboxOpen(true)}
                  className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Inspect Full Resolution</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. STARK WHITE 4-COLUMN ARCHITECTURAL PURCHASE MODULE (SCREENSHOT 4)
          ===================================================================== */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 pb-32 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 border-b border-[#E5E5E5] pb-14">
          {/* COL 1: NAME & RATING */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2">
                Name
              </p>
              <h1 className="text-lg sm:text-xl font-semibold text-[#0A0A0A] leading-snug">
                {product.title}
              </h1>
              <p className="font-mono text-[11px] text-[#737373] mt-2">
                {product.brand || 'XAPIC Atelier'} · {product.sku || `XAP-${product.id}`}
              </p>
            </div>

            <div className="pt-3 border-t border-[#F0F0F0] flex items-center gap-2 text-xs text-[#404040]">
              <Star className="w-3.5 h-3.5 fill-[#0A0A0A] text-[#0A0A0A]" />
              <span className="font-mono font-semibold text-[#0A0A0A] tabular-nums">
                {product.rating}
              </span>
              <span className="text-[#A3A3A3]">·</span>
              <span>{product.reviewsCount.toLocaleString()} verified ratings</span>
            </div>

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="pt-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2.5">
                  Color — <span className="text-[#0A0A0A] font-semibold">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColor(col.name)}
                      className={`flex items-center gap-2 px-3 py-1.5 border text-xs transition-colors cursor-pointer ${
                        selectedColor === col.name
                          ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white font-medium'
                          : 'border-[#E5E5E5] text-[#404040] hover:border-[#0A0A0A]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* COL 2: SIZE, PRICE & CARE */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
                  Size
                </p>
                <button
                  type="button"
                  onClick={() => setIsSizeChartOpen(true)}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0A0A0A] underline underline-offset-4 hover:text-[#A80008] flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-3 h-3" />
                  <span>Size Chart</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`font-mono text-xs px-3 py-2 border transition-colors cursor-pointer ${
                      selectedSize === s
                        ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white font-semibold'
                        : 'border-[#E5E5E5] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-1.5">
                Price
              </p>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="font-mono text-2xl font-semibold text-[#0A0A0A] tabular-nums">
                  INR ₹{product.price}
                </span>
                {product.originalPrice > product.price && (
                  <span className="font-mono text-xs text-[#A3A3A3] line-through tabular-nums">
                    ₹{product.originalPrice}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="font-mono text-xs font-semibold text-[#A80008]">
                    -{discountPercent}%
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#737373] mt-1">
                Inclusive of all taxes · Club VIP: ₹{Math.round(product.price * 0.95)}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-1.5">
                Care
              </p>
              <p className="text-xs text-[#262626] leading-relaxed">
                {product.fabricCare ||
                  'Cold machine wash recommended inside out. Do not bleach or tumble dry.'}
              </p>
            </div>
          </div>

          {/* COL 3: FIT & SIZING + DELIVERY PINCODE */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2">
                Fit &amp; Sizing
              </p>
              <p className="text-xs sm:text-[13px] text-[#1A1A1A] leading-relaxed">
                {product.longDescription || product.description}
              </p>
              {product.highlights && product.highlights.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-xs text-[#525252]">
                  {product.highlights.slice(0, 4).map((h, idx) => (
                    <li key={idx} className="leading-snug">
                      — {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4 border-t border-[#F0F0F0]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2">
                Dispatch Verification
              </p>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit PIN"
                  className="flex-1 min-w-0 px-3 py-2 border border-[#D4D4D4] text-xs font-mono text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0A0A0A] text-white font-mono text-[11px] uppercase tracking-[0.12em] hover:bg-[#A80008] transition-colors cursor-pointer shrink-0"
                >
                  Check
                </button>
              </form>
              {deliveryResult && (
                <div className="mt-2.5 text-xs">
                  {deliveryResult.isDeliverable ? (
                    <p className="text-[#0A0A0A] font-medium flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#0A0A0A] shrink-0" />
                      <span>
                        {deliveryResult.deliveryDateText} ({deliveryResult.city})
                      </span>
                    </p>
                  ) : (
                    <p className="text-[#A80008] flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{deliveryResult.deliveryDateText}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* COL 4: ADD TO CART + BUY NOW + IMPORTANT */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <button
                onClick={() => {
                  onAddToCart(product.id, selectedSize, selectedColor);
                  onClose();
                }}
                className="w-full py-3.5 px-6 bg-[#0A0A0A] hover:bg-[#262626] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Add to Cart</span>
                <span>+</span>
              </button>

              <button
                onClick={() => {
                  onBuyNow(product.id, selectedSize, selectedColor);
                  onClose();
                }}
                className="w-full py-3.5 px-6 bg-[#A80008] hover:bg-[#8C0006] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Buy Now</span>
                <span>→</span>
              </button>

              <p className="font-mono text-[10px] text-[#737373] pt-1">
                Ready for Tiruppur dispatch in size <strong className="text-[#0A0A0A]">{selectedSize}</strong>
              </p>
            </div>

            <div className="pt-4 border-t border-[#F0F0F0] space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
                Important
              </p>
              <div className="text-xs text-[#262626] space-y-1 leading-relaxed">
                <p>15-day complimentary doorstep return &amp; exchange</p>
                <p>Cash on Delivery available across 19,000+ PIN codes</p>
                <p>Use code <span className="font-mono font-semibold">XAPIC10</span> or <span className="font-mono font-semibold">DWL40</span> at bag</p>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            4. GARMENT SPECIFICATIONS (CLEAN ARCHITECTURAL GRID)
            ===================================================================== */}
        {product.specs && product.specs.length > 0 && (
          <section className="space-y-8 border-b border-[#E5E5E5] pb-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h2 className="editorial-display text-3xl sm:text-4xl text-[#0A0A0A]">
                Specifications
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#737373]">
                Tiruppur Mill Technical Dossier
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              {product.specs.map((sec, secIdx) => (
                <div key={secIdx} className="space-y-3">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] pb-2 border-b border-[#0A0A0A]">
                    0{secIdx + 1}. {sec.title}
                  </h3>
                  <div className="divide-y divide-[#F0F0F0]">
                    {sec.items.map((item, itmIdx) => (
                      <div key={itmIdx} className="grid grid-cols-12 py-2.5 text-xs gap-2">
                        <span className="col-span-5 text-[#737373]">{item.label}</span>
                        <span className="col-span-7 text-[#0A0A0A] font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =====================================================================
            5. VERIFIED CUSTOMER REVIEWS
            ===================================================================== */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="editorial-display text-3xl sm:text-4xl text-[#0A0A0A]">
                Client Reviews
              </h2>
              <p className="text-xs text-[#737373] mt-1">
                {product.rating} / 5.0 average · {product.reviewsCount.toLocaleString()} verified ratings
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsWriteReviewOpen(true)}
              className="px-5 py-2.5 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer self-start sm:self-auto"
            >
              Write Review +
            </button>
          </div>

          {/* Review Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: `All (${reviewsList.length})` },
                { id: '5', label: '5 Stars' },
                { id: '4', label: '4 Stars' },
                { id: 'photos', label: 'With Photos' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setReviewFilter(tab.id)}
                className={`px-3.5 py-1.5 border font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                  reviewFilter === tab.id
                    ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                    : 'border-[#E5E5E5] text-[#525252] hover:border-[#0A0A0A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Review Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredReviews.length === 0 ? (
              <div className="col-span-full py-12 text-center border border-[#E5E5E5] text-xs text-[#737373]">
                No reviews matching the selected filter.
              </div>
            ) : (
              filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 border border-[#E5E5E5] bg-white flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#0A0A0A]">{rev.title}</span>
                      <span className="font-mono text-xs font-semibold text-[#0A0A0A] flex items-center gap-1 shrink-0">
                        {rev.rating}.0 <Star className="w-3 h-3 fill-[#0A0A0A]" />
                      </span>
                    </div>
                    <p className="text-xs text-[#404040] leading-relaxed">{rev.comment}</p>
                    {rev.images && rev.images.length > 0 && (
                      <div className="flex gap-2 pt-1">
                        {rev.images.map((photo, pIdx) => (
                          <img
                            key={pIdx}
                            src={photo}
                            alt="Customer review"
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 object-cover border border-[#E5E5E5] cursor-pointer"
                            onClick={() => setSelectedImageIndex(0)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F0F0F0] flex items-center justify-between text-[11px] text-[#737373]">
                    <div>
                      <span className="font-medium text-[#0A0A0A]">{rev.author}</span>
                      <span className="mx-1.5">·</span>
                      <span>{rev.location}</span>
                      <span className="mx-1.5">·</span>
                      <span>{rev.date}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleVoteReview(rev.id, 'up')}
                        className={`flex items-center gap-1 cursor-pointer transition-colors ${
                          votedReviews[rev.id] === 'up'
                            ? 'text-[#0A0A0A] font-semibold'
                            : 'text-[#737373] hover:text-[#0A0A0A]'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span className="font-mono tabular-nums">{rev.helpfulCount}</span>
                      </button>
                      <button
                        onClick={() => handleVoteReview(rev.id, 'down')}
                        className={`cursor-pointer transition-colors ${
                          votedReviews[rev.id] === 'down'
                            ? 'text-[#A80008]'
                            : 'text-[#737373] hover:text-[#0A0A0A]'
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* =====================================================================
          6. STICKY BOTTOM MOBILE / COMPACT PURCHASE BAR
          ===================================================================== */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E5E5] px-5 sm:px-8 lg:px-12 py-3">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4">
          <div className="hidden sm:flex items-baseline gap-3">
            <span className="text-sm font-medium text-[#0A0A0A] truncate max-w-xs">
              {product.title}
            </span>
            <span className="font-mono text-base font-semibold text-[#0A0A0A] tabular-nums">
              ₹{product.price}
            </span>
            <span className="font-mono text-xs text-[#737373]">Size {selectedSize}</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                onAddToCart(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="flex-1 sm:flex-initial py-2.5 px-6 border border-[#0A0A0A] bg-white hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-white font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
            >
              Add to Bag
            </button>
            <button
              onClick={() => {
                onBuyNow(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="flex-1 sm:flex-initial py-2.5 px-6 bg-[#A80008] hover:bg-[#8C0006] text-white font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SIZE CHART MODAL
          ===================================================================== */}
      {isSizeChartOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div
            className="fixed inset-0 drawer-backdrop"
            onClick={() => setIsSizeChartOpen(false)}
          />
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="relative bg-white text-[#0A0A0A] border border-[#0A0A0A] max-w-2xl w-full p-6 sm:p-8 z-10 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <h3 className="editorial-display text-2xl sm:text-3xl text-[#0A0A0A]">
                  Size Chart
                </h3>
                <button
                  onClick={() => setIsSizeChartOpen(false)}
                  className="p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#525252]">Measurements for {product.title}</p>
                <div className="flex border border-[#E5E5E5]">
                  <button
                    onClick={() => setSizeUnit('inches')}
                    className={`px-3 py-1 font-mono text-[11px] uppercase cursor-pointer ${
                      sizeUnit === 'inches'
                        ? 'bg-[#0A0A0A] text-white'
                        : 'bg-white text-[#525252]'
                    }`}
                  >
                    Inches
                  </button>
                  <button
                    onClick={() => setSizeUnit('cm')}
                    className={`px-3 py-1 font-mono text-[11px] uppercase cursor-pointer ${
                      sizeUnit === 'cm' ? 'bg-[#0A0A0A] text-white' : 'bg-white text-[#525252]'
                    }`}
                  >
                    CM
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E5E5E5]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F5F5F5] text-[#0A0A0A] font-mono uppercase text-[10px] tracking-[0.12em] border-b border-[#E5E5E5]">
                    <tr>
                      <th className="px-4 py-3">Size</th>
                      <th className="px-4 py-3">Age</th>
                      <th className="px-4 py-3">Chest</th>
                      <th className="px-4 py-3">Length</th>
                      <th className="px-4 py-3">Sleeve</th>
                      <th className="px-4 py-3">Shoulder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0] tabular-nums">
                    {standardSizeChart.map((row) => (
                      <tr
                        key={row.size}
                        className={selectedSize.startsWith(row.size) ? 'bg-[#F5F5F5] font-semibold' : ''}
                      >
                        <td className="px-4 py-2.5 font-mono">{row.size}</td>
                        <td className="px-4 py-2.5 text-[#525252]">{row.age}</td>
                        <td className="px-4 py-2.5 font-mono">
                          {sizeUnit === 'inches' ? `${row.chestInches}"` : `${row.chestCm} cm`}
                        </td>
                        <td className="px-4 py-2.5 font-mono">
                          {sizeUnit === 'inches' ? `${row.lengthInches}"` : `${row.lengthCm} cm`}
                        </td>
                        <td className="px-4 py-2.5 font-mono">
                          {sizeUnit === 'inches' ? `${row.sleeveInches}"` : `${row.sleeveCm} cm`}
                        </td>
                        <td className="px-4 py-2.5 font-mono">
                          {sizeUnit === 'inches' ? `${row.shoulderInches}"` : `${row.shoulderCm} cm`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          WRITE REVIEW MODAL
          ===================================================================== */}
      {isWriteReviewOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div
            className="fixed inset-0 drawer-backdrop"
            onClick={() => setIsWriteReviewOpen(false)}
          />
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="relative bg-white text-[#0A0A0A] border border-[#0A0A0A] max-w-lg w-full p-6 sm:p-8 z-10 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <h3 className="editorial-display text-2xl text-[#0A0A0A]">Write Review</h3>
                  <p className="text-xs text-[#737373] mt-0.5">{product.title}</p>
                </div>
                <button
                  onClick={() => setIsWriteReviewOpen(false)}
                  className="p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= newRating ? 'text-[#0A0A0A] fill-[#0A0A0A]' : 'text-[#D4D4D4]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Fit Assessment
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Runs small', 'True to size', 'Runs large'] as const).map((fit) => (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => setNewFitFeedback(fit)}
                        className={`py-2 text-xs border font-medium transition-colors cursor-pointer ${
                          newFitFeedback === fit
                            ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                            : 'border-[#E5E5E5] text-[#404040] hover:border-[#0A0A0A]'
                        }`}
                      >
                        {fit}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={newReviewTitle}
                    onChange={(e) => setNewReviewTitle(e.target.value)}
                    placeholder="Fabric clarity and fit"
                    className="w-full text-xs p-3 border border-[#D4D4D4] focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Review *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Share your thoughts on fabric weight, comfort, and fit..."
                    className="w-full text-xs p-3 border border-[#D4D4D4] focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newReviewAuthor}
                      onChange={(e) => setNewReviewAuthor(e.target.value)}
                      placeholder="Anand R."
                      className="w-full text-xs p-3 border border-[#D4D4D4] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={newReviewCity}
                      onChange={(e) => setNewReviewCity(e.target.value)}
                      placeholder="Coimbatore"
                      className="w-full text-xs p-3 border border-[#D4D4D4] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWriteReviewOpen(false)}
                    className="px-5 py-2.5 border border-[#E5E5E5] text-xs font-mono uppercase tracking-[0.12em] text-[#525252] hover:border-[#0A0A0A] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#0A0A0A] hover:bg-[#A80008] text-white text-xs font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FULLSCREEN LIGHTBOX
          ===================================================================== */}
      {isImageLightboxOpen && (
        <div className="fixed inset-0 z-70 bg-[#0A0A0A] flex flex-col justify-between p-5 sm:p-8 text-white">
          <div className="flex justify-between items-center">
            <span className="font-mono text-xs uppercase tracking-[0.14em]">
              {product.title} — 0{selectedImageIndex + 1} / 0{images.length}
            </span>
            <button
              onClick={() => setIsImageLightboxOpen(false)}
              className="p-2 text-white hover:text-[#A80008] cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center justify-center max-h-[78vh]">
            <img
              src={images[selectedImageIndex] || product.image}
              alt="Fullscreen garment detail"
              referrerPolicy="no-referrer"
              className="max-h-[75vh] max-w-full object-contain"
            />
          </div>

          <div className="flex justify-center gap-2 overflow-x-auto py-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImageIndex(idx)}
                className={`w-12 h-16 overflow-hidden border-2 cursor-pointer ${
                  selectedImageIndex === idx ? 'border-white' : 'border-transparent opacity-50'
                }`}
              >
                <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
