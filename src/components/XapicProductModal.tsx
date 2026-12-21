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
  Heart,
  Check,
  AlertCircle,
  ShoppingBag,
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
  cartItemCount?: number;
  onOpenBag?: () => void;
  relatedProducts?: Product[];
  onSelectRelated?: (product: Product) => void;
}

const formatSize = (sz: string) => sz.replace(/(\d+)\s*-\s*(\d+)/g, '$1–$2');

export const XapicProductModal: React.FC<XapicProductModalProps> = ({
  product: rawProduct,
  isOpen,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onShowToast,
  cartItemCount = 0,
  onOpenBag,
  relatedProducts = [],
  onSelectRelated,
}) => {
  const product = getCompleteProduct(rawProduct);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || 'Jet Black');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '4-5Y');

  const [pincodeInput, setPincodeInput] = useState('641601');
  const [deliveryResult, setDeliveryResult] = useState<DeliveryCheckResult | null>(() =>
    checkDeliveryPincode('641601')
  );

  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<'inches' | 'cm'>('inches');
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  const [reviewsList, setReviewsList] = useState<ProductReview[]>(product.reviews || []);
  const [votedReviews, setVotedReviews] = useState<Record<string, 'up' | 'down'>>({});

  const [newRating, setNewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newFitFeedback, setNewFitFeedback] = useState<'True to size' | 'Runs small' | 'Runs large'>(
    'True to size'
  );

  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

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
      onShowToast('Already recorded feedback for this review');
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
      sizeBought: selectedSize,
      fitFeedback: newFitFeedback,
    }).catch(console.warn);
    onShowToast('Thank you! Your review has been published.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#f5f5f5] text-[#111111] w-full h-full min-h-screen">
      {/* Frosted Top Bar matching XIV Header */}
      <header className="sticky top-0 z-40 w-full bg-[#f5f5f5]/90 backdrop-blur-md border-b border-[#dcdcdc]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-9 h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 xiv-grotesk text-[13px] font-medium text-[#111111] hover:opacity-60 transition-opacity cursor-pointer w-fit"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.8]" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 font-black tracking-[-0.04em] text-[18px] cursor-pointer"
          >
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M4 4L24 14L4 24V4Z" fill="#111111" />
            </svg>
            <span>XAPIC</span>
          </button>

          <div className="flex items-center justify-end gap-3">
            {onOpenBag && (
              <button
                type="button"
                onClick={onOpenBag}
                className="group inline-flex items-center cursor-pointer"
                aria-label="Open Cart"
              >
                <span className="hidden sm:inline-flex h-[36px] px-4 rounded-full bg-[#111111] text-white xiv-grotesk text-[12px] font-medium items-center">
                  Cart
                </span>
                <span className="w-[36px] h-[36px] rounded-full bg-white border-[3px] border-[#111111] text-[#111111] inline-flex items-center justify-center sm:-ml-1.5 relative">
                  <ShoppingBag className="w-3.5 h-3.5 stroke-[2]" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#000e8a] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {cartItemCount}
                    </span>
                  )}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product view"
              className="w-9 h-9 border border-[#dcdcdc] hover:border-[#111111] hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-9 pt-8 pb-20">
        {/* Breadcrumb */}
        <div className="max-w-[980px] mx-auto mb-5 text-[12px] text-[#8a8a8a]">
          <button type="button" onClick={onClose} className="hover:text-[#111111] cursor-pointer">
            Home
          </button>
          <span className="mx-1.5">/</span>
          <button type="button" onClick={onClose} className="hover:text-[#111111] cursor-pointer">
            {product.genderLabel}
          </button>
          <span className="mx-1.5">/</span>
          <strong className="text-[#111111] font-semibold">{product.title}</strong>
        </div>

        {/* Exact XIV 3-Column PDP Layout: Main Photo | Faded Vertical Thumbs | Bordered Info Card */}
        <div className="max-w-[980px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_78px_360px] gap-6 lg:gap-7 items-start">
          {/* Column 1: Main Photo */}
          <button
            type="button"
            onClick={() => setIsImageLightboxOpen(true)}
            className="block w-full border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.7] overflow-hidden cursor-zoom-in"
          >
            <img
              key={selectedImageIndex}
              src={images[selectedImageIndex] || product.image}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top transition-opacity duration-200"
            />
          </button>

          {/* Column 2: Vertical Thumbnail Rail (horizontal on mobile) */}
          <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`w-[68px] lg:w-full shrink-0 border bg-[#f0f1f3] aspect-[4/4.8] overflow-hidden transition-all cursor-pointer ${
                  selectedImageIndex === idx
                    ? 'opacity-100 border-[#111111]'
                    : 'opacity-48 border-[#dcdcdc] hover:opacity-100 hover:border-[#111111]'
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

          {/* Column 3: Signature Bordered XIV Info Card */}
          <div className="border border-[#dcdcdc] bg-[#f8f8f8]/80 px-7 pt-[46px] pb-7 relative">
            {/* Corner Square Heart Save Button */}
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Saved in favourites' : 'Save to favourites'}
              className={`absolute top-0 right-0 w-[38px] h-[38px] border-l border-b border-[#e5e5e5] flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#111111] text-white'
                  : 'bg-white/90 text-[#111111] hover:bg-[#111111] hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 stroke-[1.8] ${isWishlisted ? 'fill-white' : ''}`} />
            </button>

            <h1 className="xiv-grotesk text-[16px] font-bold tracking-[0.03em] uppercase text-[#111111] mb-2">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-2.5 mb-2 tabular-nums">
              <span className="xiv-grotesk text-[16px] font-bold text-[#111111]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-[12px] text-[#8a8a8a] line-through">
                  MRP ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="xiv-grotesk text-[11px] font-bold text-[#000e8a]">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-[12px] text-[#8a8a8a] mb-6">
              <span>MRP incl. of all taxes</span>
              <span className="inline-flex items-center gap-1 text-[#111111] font-semibold tabular-nums">
                <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                {product.rating}
              </span>
            </div>

            <p className="text-[13px] leading-[1.55] text-[#111111] font-medium mb-8">
              {product.longDescription || product.description}
            </p>

            {/* Color Swatch Boxes */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <div className="flex justify-between text-[12px] text-[#5e5e5e] mb-2.5">
                  <span>Color</span>
                  <span className="text-[#111111] font-semibold">{selectedColor}</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {product.colors.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColor(col.name)}
                      title={col.name}
                      aria-label={`Color ${col.name}`}
                      className={`w-[34px] h-[34px] border border-[#d4d4d4] transition-transform hover:scale-105 cursor-pointer ${
                        selectedColor === col.name ? 'outline-2 outline-[#111111] outline-offset-2' : ''
                      }`}
                      style={{ backgroundColor: col.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Matrix */}
            <div className="mb-3">
              <div className="flex justify-between text-[12px] text-[#5e5e5e] mb-2.5">
                <span>Size</span>
                <span className="text-[#111111] font-semibold tabular-nums">
                  {formatSize(selectedSize)}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`h-[36px] border text-[11.5px] font-semibold transition-colors cursor-pointer tabular-nums ${
                      selectedSize === s
                        ? 'bg-[#111111] border-[#111111] text-white'
                        : 'border-[#bdbdbd] text-[#111111] hover:bg-[#111111] hover:border-[#111111] hover:text-white'
                    }`}
                  >
                    {formatSize(s)}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[10.5px] tracking-[0.04em] text-[#8a8a8a] mb-5">
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(true)}
                className="underline hover:text-[#111111] cursor-pointer"
              >
                FIND YOUR SIZE
              </button>{' '}
              &nbsp;|&nbsp;{' '}
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(true)}
                className="underline hover:text-[#111111] cursor-pointer"
              >
                MEASUREMENT GUIDE
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onAddToCart(product.id, selectedSize, selectedColor)}
                className="w-full h-[46px] bg-[#d9d9d9] hover:bg-[#111111] text-[#111111] hover:text-white xiv-grotesk text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer"
              >
                ADD TO BAG
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(product.id, selectedSize, selectedColor)}
                className="w-full h-[44px] bg-[#111111] hover:bg-[#000e8a] text-white xiv-grotesk text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer"
              >
                BUY NOW · ₹{product.price.toLocaleString('en-IN')}
              </button>
            </div>

            <p className="text-[11px] text-[#5e5e5e] mt-3 leading-snug">
              Use code <strong className="text-[#111111]">DWL40</strong> for 15% Club savings · Free
              express shipping above ₹999
            </p>
          </div>
        </div>

        {/* Technical Specs, PIN Delivery & Reviews */}
        <div className="max-w-[980px] mx-auto mt-14 pt-10 border-t border-[#dcdcdc] grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Dispatch & PIN Check */}
          <div className="space-y-4">
            <h2 className="xiv-grotesk text-[14px] font-bold uppercase tracking-[0.05em]">
              Dispatch &amp; Delivery Check
            </h2>
            <p className="text-[13px] text-[#5e5e5e] leading-relaxed">
              Direct dispatch within 24 hours from Kangeyam Road Looms, Tiruppur. 15-day easy size
              exchange across 19,000+ Indian postal codes.
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN"
                className="flex-1 h-[42px] px-4 bg-white border border-[#dcdcdc] text-[13px] focus:outline-none focus:border-[#111111] tabular-nums"
              />
              <button
                type="submit"
                className="px-6 h-[42px] bg-[#111111] text-white xiv-grotesk text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-[#000e8a] transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>
            {deliveryResult && (
              <div className="text-[12.5px]">
                {deliveryResult.isDeliverable ? (
                  <p className="text-[#111111] font-semibold flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#000e8a] shrink-0" />
                    <span>
                      {deliveryResult.deliveryDateText} ({deliveryResult.city})
                    </span>
                  </p>
                ) : (
                  <p className="text-[#e63946] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{deliveryResult.deliveryDateText}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Fabric & Specifications */}
          <div className="space-y-3">
            <h2 className="xiv-grotesk text-[14px] font-bold uppercase tracking-[0.05em]">
              Fabric &amp; Specifications
            </h2>
            <p className="text-[13px] text-[#5e5e5e] leading-relaxed">
              {product.fabricCare ||
                '100% bio-washed combed cotton knitted at Tiruppur. Cold machine wash inside out.'}
            </p>
            <div className="divide-y divide-[#dcdcdc] border-y border-[#dcdcdc] text-[12.5px]">
              <div className="flex justify-between py-2">
                <span className="text-[#5e5e5e]">Fabric Weight</span>
                <span className="font-semibold text-[#111111]">{product.gsm || 220} GSM</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#5e5e5e]">Origin</span>
                <span className="font-semibold text-[#111111]">Tiruppur, Tamil Nadu</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#5e5e5e]">SKU</span>
                <span className="font-semibold text-[#111111]">
                  {product.sku || `XAP-${product.id}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Client Reviews */}
        <section className="max-w-[980px] mx-auto mt-14 pt-10 border-t border-[#dcdcdc] space-y-6">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="xiv-grotesk text-[18px] font-bold uppercase tracking-[0.03em]">
                Verified Reviews
                <span className="xiv-count-sup">({reviewsList.length})</span>
              </h2>
              <p className="text-[12px] text-[#5e5e5e] mt-1 tabular-nums">
                {product.rating} / 5.0 average · {product.reviewsCount.toLocaleString('en-IN')} ratings
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsWriteReviewOpen(true)}
              className="px-5 h-[40px] border border-[#111111] xiv-grotesk text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              Write Review +
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviewsList.slice(0, 6).map((rev) => (
              <div key={rev.id} className="p-5 border border-[#dcdcdc] bg-white/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[13.5px]">{rev.title}</span>
                  <span className="xiv-grotesk text-[12px] font-bold tabular-nums flex items-center gap-1">
                    {rev.rating}.0 <Star className="w-3 h-3 fill-[#111111]" />
                  </span>
                </div>
                <p className="text-[12.5px] text-[#5e5e5e] leading-relaxed">{rev.comment}</p>
                <div className="pt-2.5 border-t border-[#e5e5e5] flex items-center justify-between text-[11px] text-[#8a8a8a]">
                  <span>
                    <strong className="text-[#111111]">{rev.author}</strong> · {rev.location}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleVoteReview(rev.id, 'up')}
                      className="inline-flex items-center gap-1 hover:text-[#111111] cursor-pointer"
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span className="tabular-nums">{rev.helpfulCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVoteReview(rev.id, 'down')}
                      className="hover:text-[#111111] cursor-pointer"
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* You May Also Like (4-Column XIV Row) */}
        {relatedProducts.length > 0 && (
          <section className="max-w-[980px] mx-auto mt-16 pt-10 border-t border-[#dcdcdc]">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="xiv-grotesk text-[18px] font-bold uppercase tracking-[0.03em]">
                You May Also Like
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="xiv-grotesk text-[12px] text-[#5e5e5e] underline hover:text-[#111111] cursor-pointer"
              >
                See All
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.slice(0, 4).map((rp) => (
                <article
                  key={rp.id}
                  onClick={() => {
                    if (onSelectRelated) {
                      setSelectedImageIndex(0);
                      setSelectedSize(rp.sizes[0] || '4-5Y');
                      setSelectedColor(rp.colors?.[0]?.name || 'Jet Black');
                      onSelectRelated(rp);
                    }
                  }}
                  className="group cursor-pointer"
                >
                  <div className="border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.6] overflow-hidden mb-2.5">
                    <img
                      src={rp.image}
                      alt={rp.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.035] transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-semibold truncate">{rp.title}</h3>
                    <span className="xiv-grotesk text-[13px] font-semibold tabular-nums shrink-0">
                      ₹{rp.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Size Guide Modal */}
      {isSizeChartOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsSizeChartOpen(false)} />
          <div className="relative bg-[#f5f5f5] border border-[#dcdcdc] max-w-2xl w-full p-6 sm:p-8 z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="xiv-grotesk text-[20px] font-bold uppercase">Size Guide</h3>
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(false)}
                className="w-8 h-8 flex items-center justify-center hover:bg-[#111111] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <p className="text-xs text-[#5e5e5e]">Measurements for {product.title}</p>
              <div className="inline-flex border border-[#dcdcdc]">
                <button
                  type="button"
                  onClick={() => setSizeUnit('inches')}
                  className={`px-3 py-1 text-[11px] font-semibold uppercase cursor-pointer ${
                    sizeUnit === 'inches' ? 'bg-[#111111] text-white' : 'bg-white text-[#5e5e5e]'
                  }`}
                >
                  Inches
                </button>
                <button
                  type="button"
                  onClick={() => setSizeUnit('cm')}
                  className={`px-3 py-1 text-[11px] font-semibold uppercase cursor-pointer ${
                    sizeUnit === 'cm' ? 'bg-[#111111] text-white' : 'bg-white text-[#5e5e5e]'
                  }`}
                >
                  CM
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12.5px] text-center bg-white">
                <thead>
                  <tr className="bg-[#e9e9e9] xiv-grotesk font-bold">
                    <th className="border border-[#dcdcdc] px-3 py-2">Size</th>
                    <th className="border border-[#dcdcdc] px-3 py-2">Age</th>
                    <th className="border border-[#dcdcdc] px-3 py-2">Chest</th>
                    <th className="border border-[#dcdcdc] px-3 py-2">Length</th>
                    <th className="border border-[#dcdcdc] px-3 py-2">Sleeve</th>
                    <th className="border border-[#dcdcdc] px-3 py-2">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {standardSizeChart.map((row) => (
                    <tr
                      key={row.size}
                      className={selectedSize.startsWith(row.size) ? 'bg-[#f0f1f3] font-bold' : ''}
                    >
                      <td className="border border-[#dcdcdc] px-3 py-2">{formatSize(row.size)}</td>
                      <td className="border border-[#dcdcdc] px-3 py-2 text-[#5e5e5e]">{row.age}</td>
                      <td className="border border-[#dcdcdc] px-3 py-2">
                        {sizeUnit === 'inches' ? `${row.chestInches}"` : `${row.chestCm} cm`}
                      </td>
                      <td className="border border-[#dcdcdc] px-3 py-2">
                        {sizeUnit === 'inches' ? `${row.lengthInches}"` : `${row.lengthCm} cm`}
                      </td>
                      <td className="border border-[#dcdcdc] px-3 py-2">
                        {sizeUnit === 'inches' ? `${row.sleeveInches}"` : `${row.sleeveCm} cm`}
                      </td>
                      <td className="border border-[#dcdcdc] px-3 py-2">
                        {sizeUnit === 'inches' ? `${row.shoulderInches}"` : `${row.shoulderCm} cm`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {isWriteReviewOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsWriteReviewOpen(false)} />
          <div className="relative bg-[#f5f5f5] border border-[#dcdcdc] max-w-lg w-full p-6 sm:p-8 z-10 space-y-4">
            <div className="flex items-center justify-between border-b border-[#dcdcdc] pb-3">
              <h3 className="xiv-grotesk text-[18px] font-bold uppercase">Write Review</h3>
              <button
                type="button"
                onClick={() => setIsWriteReviewOpen(false)}
                className="w-8 h-8 flex items-center justify-center hover:bg-[#111111] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitReview} className="space-y-4">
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
                        star <= newRating ? 'text-[#111111] fill-[#111111]' : 'text-[#c8c8c8]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Runs small', 'True to size', 'Runs large'] as const).map((fit) => (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => setNewFitFeedback(fit)}
                    className={`py-2 text-xs border font-semibold cursor-pointer ${
                      newFitFeedback === fit
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#dcdcdc] bg-white text-[#5e5e5e]'
                    }`}
                  >
                    {fit}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={newReviewTitle}
                onChange={(e) => setNewReviewTitle(e.target.value)}
                placeholder="Headline *"
                className="w-full h-[42px] px-3.5 bg-white border border-[#dcdcdc] text-[13px] focus:outline-none focus:border-[#111111]"
              />
              <textarea
                rows={3}
                required
                value={newReviewComment}
                onChange={(e) => setNewReviewComment(e.target.value)}
                placeholder="Share your thoughts on fabric weight, comfort, and fit... *"
                className="w-full p-3.5 bg-white border border-[#dcdcdc] text-[13px] focus:outline-none focus:border-[#111111]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newReviewAuthor}
                  onChange={(e) => setNewReviewAuthor(e.target.value)}
                  placeholder="Your name"
                  className="w-full h-[42px] px-3.5 bg-white border border-[#dcdcdc] text-[13px] focus:outline-none focus:border-[#111111]"
                />
                <input
                  type="text"
                  value={newReviewCity}
                  onChange={(e) => setNewReviewCity(e.target.value)}
                  placeholder="City"
                  className="w-full h-[42px] px-3.5 bg-white border border-[#dcdcdc] text-[13px] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-[46px] bg-[#111111] hover:bg-[#000e8a] text-white xiv-grotesk text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {isImageLightboxOpen && (
        <div className="fixed inset-0 z-70 bg-[#111111] flex flex-col justify-between p-6 text-white">
          <div className="flex justify-between items-center">
            <span className="xiv-grotesk text-xs font-semibold uppercase tracking-[0.1em] tabular-nums">
              {product.title} — 0{selectedImageIndex + 1} / 0{images.length}
            </span>
            <button
              type="button"
              onClick={() => setIsImageLightboxOpen(false)}
              className="p-2 hover:opacity-70 cursor-pointer"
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
          <div className="flex justify-center gap-2 overflow-x-auto">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                className={`w-12 h-16 overflow-hidden border-2 cursor-pointer ${
                  selectedImageIndex === idx ? 'border-white' : 'border-transparent opacity-45'
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
