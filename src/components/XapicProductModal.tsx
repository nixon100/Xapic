import React, { useState } from 'react';
import { Product, ProductReview } from '../types';
import { 
  getCompleteProduct, 
  standardSizeChart, 
  checkDeliveryPincode, 
  DeliveryCheckResult 
} from '../data/productEnricher';
import { 
  X, 
  Star, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Tag, 
  Check, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  Heart, 
  Maximize2, 
  Ruler, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  ShoppingBag,
  Zap,
  Info,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Crown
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
  onShowToast
}) => {
  const product = getCompleteProduct(rawProduct);

  // Gallery state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || 'Jet Black');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');

  // Pincode Delivery checker state
  const [pincodeInput, setPincodeInput] = useState('641601');
  const [deliveryResult, setDeliveryResult] = useState<DeliveryCheckResult | null>(() => checkDeliveryPincode('641601'));

  // Modals state
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<'inches' | 'cm'>('inches');
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  // Review Filter & Interactive Review List
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4' | 'photos'>('all');
  const [reviewsList, setReviewsList] = useState<ProductReview[]>(product.reviews || []);
  const [votedReviews, setVotedReviews] = useState<Record<string, 'up' | 'down'>>({});

  // New Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newFitFeedback, setNewFitFeedback] = useState<'True to size' | 'Runs small' | 'Runs large'>('True to size');

  const discountPercent = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  // Pincode check handler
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

  // Review Vote Handler
  const handleVoteReview = (reviewId: string, type: 'up' | 'down') => {
    if (votedReviews[reviewId]) {
      onShowToast('You have already submitted feedback for this review');
      return;
    }
    setVotedReviews(prev => ({ ...prev, [reviewId]: type }));
    setReviewsList(prev =>
      prev.map(r => {
        if (r.id === reviewId) {
          return {
            ...r,
            helpfulCount: type === 'up' ? r.helpfulCount + 1 : r.helpfulCount,
            unhelpfulCount: type === 'down' ? (r.unhelpfulCount || 0) + 1 : r.unhelpfulCount
          };
        }
        return r;
      })
    );
    onShowToast(type === 'up' ? 'Marked as helpful' : 'Feedback recorded');
  };

  // Submit Review Handler
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewTitle.trim() || !newReviewComment.trim()) {
      onShowToast('Please fill in both title and comment', false);
      return;
    }

    const createdReview: ProductReview = {
      id: `user-rev-${Date.now()}`,
      author: newReviewAuthor.trim() || 'Verified Parent',
      location: newReviewCity.trim() ? `${newReviewCity.trim()}, India` : 'Verified Buyer, India',
      rating: newRating,
      date: 'Just now',
      title: newReviewTitle.trim(),
      comment: newReviewComment.trim(),
      verifiedBuyer: true,
      helpfulCount: 1,
      sizeBought: selectedSize,
      fitFeedback: newFitFeedback
    };

    setReviewsList([createdReview, ...reviewsList]);
    setIsWriteReviewOpen(false);
    setNewReviewTitle('');
    setNewReviewComment('');
    setNewReviewAuthor('');
    setNewReviewCity('');
    onShowToast('Thank you! Your review has been submitted.');
  };

  // Filtered reviews
  const filteredReviews = reviewsList.filter(rev => {
    if (reviewFilter === '5') return rev.rating === 5;
    if (reviewFilter === '4') return rev.rating === 4;
    if (reviewFilter === 'photos') return rev.images && rev.images.length > 0;
    return true;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white flex flex-col w-full h-full min-h-screen animate-in fade-in duration-200">
      
      {/* 1. STICKY TOP APP BAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 sm:px-8 py-3 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs font-medium text-stone-800 hover:text-[#9E3E29] p-2 -ml-2 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Back to Store"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Collections</span>
          </button>

          <div className="h-4 w-px bg-stone-200 hidden sm:block" />

          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-xs text-stone-500 overflow-hidden text-ellipsis whitespace-nowrap max-w-[180px] sm:max-w-md">
            <span>XAPIC</span>
            <span>/</span>
            <span>Top Offers</span>
            <span>/</span>
            <span className="font-semibold text-stone-900 truncate">{product.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Share button */}
          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              onShowToast('Product link copied to clipboard!');
            }}
            className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            title="Share Product"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* Wishlist button */}
          <button
            onClick={() => onToggleWishlist(product.id)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isWishlisted 
                ? 'text-[#9E3E29] bg-[#FAF5EA]' 
                : 'text-stone-600 hover:text-[#9E3E29] hover:bg-stone-100'
            }`}
            title={isWishlisted ? 'Saved in Shortlist' : 'Add to Shortlist'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-[#9E3E29]' : ''}`} />
          </button>

          {/* Close X button */}
          <button
            onClick={onClose}
            className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* 2. MAIN PRODUCT CONTENT */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-4 sm:py-8 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* LEFT COLUMN: Gallery */}
          <div className="lg:col-span-6 flex flex-col space-y-4">
            
            {/* Big Main Image */}
            <div className="relative w-full aspect-[4/5] bg-stone-100 rounded-2xl sm:rounded-3xl overflow-hidden border border-stone-200/80 shadow-xs group">
              <img
                src={images[selectedImageIndex] || product.image}
                alt={product.title}
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105 cursor-zoom-in"
                onClick={() => setIsImageLightboxOpen(true)}
              />

              {/* Badges on Image */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 font-sans">
                <span className="bg-white/95 backdrop-blur-xs text-stone-900 border border-stone-200/80 text-[10px] uppercase font-sans tracking-[0.16em] font-semibold px-2.5 py-1 rounded-sm shadow-2xs">
                  {product.tag}
                </span>
                {discountPercent > 40 && (
                  <span className="bg-[#181615] text-[#FAF8F5] text-[10px] font-medium uppercase tracking-[0.16em] px-2.5 py-1 rounded-sm shadow-2xs">
                    Save {discountPercent}%
                  </span>
                )}
              </div>

              {/* Rating Tag on Image */}
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg text-xs font-bold text-stone-900 shadow-sm flex items-center gap-1.5 border border-stone-200">
                <span>{product.rating}</span>
                <Star className="w-3.5 h-3.5 text-[#FFB300] fill-[#FFB300]" />
                <span className="text-stone-300">|</span>
                <span className="text-stone-500 font-normal">
                  {product.reviewsCount.toLocaleString()} Verified Ratings
                </span>
              </div>

              {/* Expand Zoom Button */}
              <button
                onClick={() => setIsImageLightboxOpen(true)}
                className="absolute bottom-3 right-3 p-2.5 bg-white/90 backdrop-blur-xs text-stone-700 hover:text-stone-900 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
                title="View Fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {/* Image prev / next on mobile */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-stone-800 shadow-sm flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedImageIndex(prev => (prev + 1) % images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-stone-800 shadow-sm flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Navigation Strip */}
            <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    selectedImageIndex === idx 
                      ? 'border-[#181615] shadow-xs' 
                      : 'border-stone-200 hover:border-stone-400 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img 
                    src={img} 
                    alt={`${product.title} angle ${idx + 1}`} 
                    className="w-full h-full object-cover" 
                  />
                </button>
              ))}
            </div>

            {/* Trust Badges Bar */}
            <div className="p-3.5 bg-stone-50/70 border border-stone-200/80 rounded-xl grid grid-cols-3 gap-2 text-center text-xs text-stone-600 font-sans">
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-[#3E5C48] mb-1" />
                <span className="font-semibold text-stone-900">100% Combed Cotton</span>
                <span className="text-[11px] text-stone-500">Tiruppur Mill Direct</span>
              </div>
              <div className="flex flex-col items-center border-x border-stone-200 px-1">
                <RotateCcw className="w-4 h-4 text-[#9E3E29] mb-1" />
                <span className="font-semibold text-stone-900">15 Days Return</span>
                <span className="text-[11px] text-stone-500">Free Doorstep Pickup</span>
              </div>
              <div className="flex flex-col items-center">
                <Truck className="w-4 h-4 text-stone-700 mb-1" />
                <span className="font-semibold text-stone-900">COD Available</span>
                <span className="text-[11px] text-stone-500">19,000+ PIN Codes</span>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Product Story, Pricing, Delivery, Specs, Reviews */}
          <div className="lg:col-span-6 flex flex-col space-y-6 text-left">
            
            {/* Brand & Title */}
            <div>
              <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#9E3E29] mb-1.5">
                <span>{product.brand || 'XAPIC ATELIER'}</span>
                <span className="text-stone-300">&bull;</span>
                <span className="text-stone-500 font-medium">Tiruppur Knitwear Looms</span>
              </div>
              
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-stone-950 font-normal leading-tight">
                {product.title}
              </h1>

              {/* Rating and Assured Strip */}
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                <div className="flex items-center gap-1 bg-emerald-700 text-white font-bold px-2.5 py-0.5 rounded-md text-xs">
                  <span>{product.rating}</span>
                  <Star className="w-3 h-3 fill-current" />
                </div>
                <span className="text-stone-600 font-semibold">
                  {product.reviewsCount.toLocaleString()} Ratings & {product.reviews?.length || 418} Reviews
                </span>
                <span className="text-stone-300">&bull;</span>
                <div className="flex items-center gap-1 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-4 h-4 fill-emerald-700 text-white" />
                  <span>XAPIC Certified Quality</span>
                </div>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 sm:p-5 bg-[#FAF8F5] rounded-xl border border-stone-200/80 font-sans">
              <div className="text-[10px] font-sans font-bold text-[#9E3E29] uppercase tracking-[0.2em] mb-1">
                Direct Looms Price
              </div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl sm:text-4xl font-mono font-bold text-stone-950">
                  ₹{product.price}
                </span>
                <span className="text-base font-mono text-stone-400 line-through">
                  ₹{product.originalPrice}
                </span>
                <span className="text-sm font-sans font-medium text-[#9E3E29]">
                  (Save {discountPercent}%)
                </span>
              </div>

              {/* VIP Club Price Pill */}
              <div className="mt-2.5 inline-flex items-center gap-2 bg-[#FAF5EA] border border-[#E8DAC2] text-[#8C6D2B] text-xs font-medium px-3 py-1.5 rounded-md">
                <Crown className="w-4 h-4 fill-current text-[#C59E50]" />
                <span>XAPIC Club VIP: ₹{Math.round(product.price * 0.95)} (Privilege 5% Off)</span>
              </div>

              <p className="text-xs text-stone-500 mt-2 font-sans">
                Taxes included &bull; Dispatched from Tiruppur: <strong className="text-[#3E5C48]">Complimentary Express Dispatch</strong>
              </p>
            </div>

            {/* Available Offers */}
            <div className="space-y-2 font-sans">
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-stone-800 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#9E3E29]" />
                <span>Applicable Privileges & Offers</span>
              </div>
              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-[#9E3E29] shrink-0">Coupon DWL40:</span>
                  <span>Extra festive combo savings on multiple items.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-[#9E3E29] shrink-0">Code XAPIC10:</span>
                  <span>Flat 10% Extra Savings on your first order.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-[#3E5C48] shrink-0">Direct Looms Benefit:</span>
                  <span>Tiruppur cluster dispatch guarantees 100% natural combed cotton with zero synthetic fillers.</span>
                </div>
              </div>
            </div>

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-800">
                    Color: <strong className="text-stone-900 normal-case">{selectedColor}</strong>
                  </span>
                  <span className="text-[11px] text-stone-400">{product.colors.length} shades available</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map(col => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColor(col.name)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
                        selectedColor === col.name
                          ? 'border-[#181615] bg-[#181615] text-[#FAF8F5] font-medium shadow-2xs'
                          : 'border-stone-200 text-stone-700 hover:border-stone-400 bg-white'
                      }`}
                    >
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-stone-300 shadow-2xs" 
                        style={{ backgroundColor: col.hex }} 
                      />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector & Interactive Size Chart */}
            <div className="font-sans">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-stone-800">
                  Select Age / Size:
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizeChartOpen(true)}
                  className="text-xs font-medium text-[#9E3E29] hover:text-[#7E2F1E] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Chart & Guide</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`text-xs px-4 py-2 border rounded-sm font-medium transition-all cursor-pointer ${
                      selectedSize === s
                        ? 'border-[#181615] bg-[#181615] text-[#FAF8F5] shadow-xs'
                        : 'border-stone-200 text-stone-700 hover:border-stone-800 bg-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-600 font-normal">
                <Sparkles className="w-3.5 h-3.5 text-[#C59E50]" />
                <span>Ready for instant dispatch in size <strong>{selectedSize}</strong> from Tiruppur Looms</span>
              </div>
            </div>

            {/* Live Pincode Delivery Check */}
            <div className="p-4 bg-stone-50/70 rounded-xl border border-stone-200/80 font-sans">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-stone-800 flex items-center gap-1.5 mb-2">
                <Truck className="w-4 h-4 text-stone-700" />
                <span>Check Delivery Date & Postal Code</span>
              </span>

              <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit Pincode"
                  className="flex-1 text-xs px-3.5 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:border-[#181615] bg-white font-mono"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#181615] hover:bg-[#9E3E29] text-white rounded-lg text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Verify
                </button>
              </form>

              {deliveryResult && (
                <div className="mt-3 text-xs">
                  {deliveryResult.isDeliverable ? (
                    <div className="space-y-1">
                      <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>{deliveryResult.deliveryDateText}</span>
                      </p>
                      <p className="text-stone-500 text-[11px]">
                        Dispatched via {deliveryResult.carrier} &bull; Delivery to {deliveryResult.city}, {deliveryResult.state}
                      </p>
                    </div>
                  ) : (
                    <p className="text-rose-600 text-xs flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      <span>{deliveryResult.deliveryDateText}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Product Highlights */}
            {product.highlights && product.highlights.length > 0 && (
              <div className="font-sans">
                <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-stone-800 mb-2.5">
                  Garment Highlights
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600">
                  {product.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9E3E29] mt-1.5 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Product Description */}
            <div className="border-t border-stone-200 pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-2">
                Product Description
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {product.longDescription || product.description}
              </p>
            </div>

            {/* Specifications Table */}
            {product.specs && product.specs.length > 0 && (
              <div className="border-t border-stone-200 pt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-stone-900">
                    Product Specifications
                  </h3>
                  <span className="text-[11px] text-stone-400">Tiruppur Mill Certified</span>
                </div>

                <div className="space-y-4">
                  {product.specs.map((sec, secIdx) => (
                    <div key={secIdx} className="bg-stone-50/80 border border-stone-200 rounded-xl overflow-hidden">
                      <div className="px-4 py-2.5 bg-stone-100 border-b border-stone-200 text-xs font-bold text-stone-800">
                        {sec.title}
                      </div>
                      <div className="divide-y divide-stone-200/70">
                        {sec.items.map((item, itmIdx) => (
                          <div key={itmIdx} className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 text-xs">
                            <span className="sm:col-span-4 text-stone-500 font-medium">
                              {item.label}
                            </span>
                            <span className="sm:col-span-8 text-stone-900 font-medium">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ratings & Customer Reviews Section */}
            <div className="border-t border-stone-200 pt-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-stone-900">
                    Customer Ratings & Reviews
                  </h3>
                  <p className="text-xs text-stone-500">
                    Feedback from verified parents across India
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsWriteReviewOpen(true)}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Rate Product / Write Review</span>
                </button>
              </div>

              {/* Rating Breakdown Scorecard */}
              <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 text-center md:border-r md:border-stone-200 md:pr-4">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-4xl font-extrabold text-stone-900 font-mono">
                      {product.rating}
                    </span>
                    <Star className="w-7 h-7 text-[#FFB300] fill-[#FFB300]" />
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    {product.reviewsCount.toLocaleString()} Ratings &bull; {reviewsList.length} Verified Reviews
                  </p>
                  <span className="inline-block mt-2 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    95% of parents recommend this style
                  </span>
                </div>

                {/* Progress bars */}
                <div className="md:col-span-8 space-y-1.5">
                  {[5, 4, 3, 2, 1].map(starNum => {
                    const counts = product.ratingsBreakdown || { 5: 2180, 4: 710, 3: 290, 2: 110, 1: 139 };
                    const count = counts[starNum as keyof typeof counts] || 10;
                    const total = Object.values(counts).reduce((a, b) => a + b, 0);
                    const pct = Math.round((count / total) * 100);

                    return (
                      <div key={starNum} className="flex items-center gap-2 text-xs">
                        <span className="w-6 text-stone-600 font-medium flex items-center gap-0.5">
                          {starNum} <Star className="w-2.5 h-2.5 fill-stone-400 text-stone-400" />
                        </span>
                        <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              starNum >= 4 ? 'bg-emerald-600' : starNum === 3 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-10 text-[11px] text-stone-500 text-right font-mono">
                          {count.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Review Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-xs text-stone-500 shrink-0 font-medium">Filter by:</span>
                <button
                  onClick={() => setReviewFilter('all')}
                  className={`text-xs px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    reviewFilter === 'all'
                      ? 'bg-stone-900 text-white font-bold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  All ({reviewsList.length})
                </button>
                <button
                  onClick={() => setReviewFilter('5')}
                  className={`text-xs px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    reviewFilter === '5'
                      ? 'bg-stone-900 text-white font-bold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  5 Stars
                </button>
                <button
                  onClick={() => setReviewFilter('4')}
                  className={`text-xs px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    reviewFilter === '4'
                      ? 'bg-stone-900 text-white font-bold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  4 Stars
                </button>
                <button
                  onClick={() => setReviewFilter('photos')}
                  className={`text-xs px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    reviewFilter === 'photos'
                      ? 'bg-stone-900 text-white font-bold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  With Photos
                </button>
              </div>

              {/* Review Cards List */}
              <div className="space-y-4">
                {filteredReviews.length === 0 ? (
                  <div className="text-center py-8 text-stone-500 text-xs">
                    No reviews matching the selected filter.
                  </div>
                ) : (
                  filteredReviews.map((rev) => (
                    <div 
                      key={rev.id} 
                      className="p-4 sm:p-5 bg-stone-50/70 border border-stone-200 rounded-xl space-y-2.5 transition-all hover:border-stone-300"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 bg-emerald-700 text-white font-bold text-[11px] px-2 py-0.5 rounded">
                          {rev.rating} <Star className="w-2.5 h-2.5 fill-current" />
                        </span>
                        <span className="font-bold text-xs text-stone-900">
                          {rev.title}
                        </span>
                      </div>

                      <p className="text-xs text-stone-700 leading-relaxed">
                        {rev.comment}
                      </p>

                      {/* Customer Photos */}
                      {rev.images && rev.images.length > 0 && (
                        <div className="flex gap-2 pt-1">
                          {rev.images.map((photo, pIdx) => (
                            <img
                              key={pIdx}
                              src={photo}
                              alt="Customer review photo"
                              className="w-16 h-16 object-cover rounded-lg border border-stone-200 shadow-2xs cursor-pointer hover:opacity-90"
                              onClick={() => setSelectedImageIndex(0)}
                            />
                          ))}
                        </div>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between text-[11px] text-stone-400 border-t border-stone-200/60 gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-700">{rev.author}</span>
                          {rev.verifiedBuyer && (
                            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3 h-3 fill-emerald-700 text-white" />
                              <span>{rev.location}</span>
                            </span>
                          )}
                          <span>&bull;</span>
                          <span>{rev.date}</span>
                        </div>

                        {/* Votes */}
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleVoteReview(rev.id, 'up')}
                            className={`flex items-center gap-1 text-xs transition-colors cursor-pointer ${
                              votedReviews[rev.id] === 'up' 
                                ? 'text-emerald-700 font-bold' 
                                : 'text-stone-500 hover:text-stone-900'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>{rev.helpfulCount}</span>
                          </button>
                          <button
                            onClick={() => handleVoteReview(rev.id, 'down')}
                            className={`flex items-center gap-1 text-xs transition-colors cursor-pointer ${
                              votedReviews[rev.id] === 'down' 
                                ? 'text-rose-700 font-bold' 
                                : 'text-stone-500 hover:text-stone-900'
                            }`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>

          </div>

        </div>
      </main>

      {/* 3. STICKY BOTTOM ACTION BAR */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-4 sm:px-8 lg:px-12 xl:px-16 py-3 shadow-lg">
        <div className="w-full flex items-center justify-between gap-3">
          
          {/* Left mini price summary on desktop */}
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-[11px] text-stone-500 font-sans">Tiruppur Mill Direct Price</span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold text-stone-900">₹{product.price}</span>
              <span className="font-mono text-xs text-stone-400 line-through">₹{product.originalPrice}</span>
              <span className="text-xs font-medium text-[#9E3E29]">(Save {discountPercent}%)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full sm:w-auto flex-1 sm:flex-initial justify-end font-sans">
            <button
              onClick={() => {
                onAddToCart(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="flex-1 sm:flex-initial py-3 px-6 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-2xs"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Bag</span>
            </button>

            <button
              onClick={() => {
                onBuyNow(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="flex-1 sm:flex-initial py-3 px-7 bg-[#FF4769] hover:bg-[#E02E52] text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
              <span>Buy Now (Instant)</span>
            </button>
          </div>

        </div>
      </div>

      {/* SIZE CHART MODAL */}
      {isSizeChartOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsSizeChartOpen(false)} />
          <div className="flex items-center justify-center min-h-screen p-0 sm:p-4">
            <div className="relative bg-white sm:rounded-2xl max-w-2xl w-full min-h-screen sm:min-h-0 shadow-2xl p-6 border border-stone-200 z-10 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <Ruler className="w-5 h-5 text-[#9E3E29]" />
                  <h3 className="font-serif text-xl font-normal text-stone-950">Garment Size Chart</h3>
                </div>
                <button 
                  onClick={() => setIsSizeChartOpen(false)} 
                  className="p-1 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Units toggle */}
              <div className="flex items-center justify-between">
                <p className="text-xs text-stone-500">
                  Standard measurements for {product.title}.
                </p>
                <div className="flex items-center p-0.5 bg-stone-100 rounded-lg text-xs">
                  <button
                    onClick={() => setSizeUnit('inches')}
                    className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      sizeUnit === 'inches' ? 'bg-white shadow-2xs text-stone-900' : 'text-stone-500'
                    }`}
                  >
                    Inches (in)
                  </button>
                  <button
                    onClick={() => setSizeUnit('cm')}
                    className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      sizeUnit === 'cm' ? 'bg-white shadow-2xs text-stone-900' : 'text-stone-500'
                    }`}
                  >
                    Centimeters (cm)
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-100 text-stone-700 uppercase font-semibold text-[11px]">
                    <tr>
                      <th className="px-3 py-2.5">Size</th>
                      <th className="px-3 py-2.5">Age Range</th>
                      <th className="px-3 py-2.5">Chest</th>
                      <th className="px-3 py-2.5">Body Length</th>
                      <th className="px-3 py-2.5">Sleeve</th>
                      <th className="px-3 py-2.5">Shoulder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {standardSizeChart.map((row) => (
                      <tr 
                        key={row.size} 
                        className={`hover:bg-stone-50 transition-colors ${
                          selectedSize.startsWith(row.size) ? 'bg-orange-50/60 font-semibold' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-bold text-stone-900">{row.size}</td>
                        <td className="px-3 py-2 text-stone-600">{row.age}</td>
                        <td className="px-3 py-2 font-mono">{sizeUnit === 'inches' ? `${row.chestInches}"` : `${row.chestCm} cm`}</td>
                        <td className="px-3 py-2 font-mono">{sizeUnit === 'inches' ? `${row.lengthInches}"` : `${row.lengthCm} cm`}</td>
                        <td className="px-3 py-2 font-mono">{sizeUnit === 'inches' ? `${row.sleeveInches}"` : `${row.sleeveCm} cm`}</td>
                        <td className="px-3 py-2 font-mono">{sizeUnit === 'inches' ? `${row.shoulderInches}"` : `${row.shoulderCm} cm`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-stone-50 rounded-xl text-[11px] text-stone-500 flex items-center gap-2">
                <Info className="w-4 h-4 text-[#9E3E29] shrink-0" />
                <span>Tip: If your child is between sizes, we recommend choosing one size up for a comfortable drape.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WRITE REVIEW MODAL */}
      {isWriteReviewOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsWriteReviewOpen(false)} />
          <div className="flex items-center justify-center min-h-screen p-0 sm:p-4">
            <div className="relative bg-white sm:rounded-2xl max-w-lg w-full min-h-screen sm:min-h-0 shadow-2xl p-6 border border-stone-200 z-10 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-900">Write a Parent Review</h3>
                  <p className="text-xs text-stone-500">{product.title}</p>
                </div>
                <button 
                  onClick={() => setIsWriteReviewOpen(false)} 
                  className="p-1 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Overall Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star 
                          className={`w-6 h-6 ${
                            star <= newRating 
                              ? 'text-amber-500 fill-amber-500' 
                              : 'text-stone-300'
                          }`} 
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-stone-800 ml-2">
                      {newRating === 5 ? '5 Stars - Excellent' : newRating === 4 ? '4 Stars - Very Good' : newRating === 3 ? '3 Stars - Average' : 'Needs Improvement'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    How was the fit?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Runs small', 'True to size', 'Runs large'] as const).map(fit => (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => setNewFitFeedback(fit)}
                        className={`py-1.5 px-2 text-xs rounded-lg border font-medium transition-colors cursor-pointer ${
                          newFitFeedback === fit
                            ? 'border-stone-900 bg-stone-900 text-white'
                            : 'border-stone-200 text-stone-700 hover:border-stone-400'
                        }`}
                      >
                        {fit}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Review Headline *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Super soft fleece! True value for money"
                    value={newReviewTitle}
                    onChange={(e) => setNewReviewTitle(e.target.value)}
                    className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-[#181615]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Detailed Review *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Share your thoughts on the fabric quality, stitching, graphics, and comfort..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-[#181615]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Anand R."
                      value={newReviewAuthor}
                      onChange={(e) => setNewReviewAuthor(e.target.value)}
                      className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-[#181615]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Coimbatore"
                      value={newReviewCity}
                      onChange={(e) => setNewReviewCity(e.target.value)}
                      className="w-full text-xs p-2.5 border border-stone-200 rounded-lg focus:outline-none focus:border-[#181615]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsWriteReviewOpen(false)}
                    className="px-4 py-2 border border-stone-200 text-stone-600 rounded-lg text-xs hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#181615] hover:bg-[#9E3E29] text-white font-medium rounded-lg text-xs shadow-xs cursor-pointer uppercase tracking-wider"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX */}
      {isImageLightboxOpen && (
        <div className="fixed inset-0 z-70 bg-black/95 flex flex-col justify-between p-4">
          <div className="flex justify-between items-center text-white">
            <span className="text-xs font-semibold">
              {product.title} ({selectedImageIndex + 1} of {images.length})
            </span>
            <button
              onClick={() => setIsImageLightboxOpen(false)}
              className="p-2 text-white hover:text-stone-300 rounded-full cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center justify-center max-h-[80vh]">
            <img
              src={images[selectedImageIndex] || product.image}
              alt="Fullscreen product view"
              className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl"
            />
          </div>

          <div className="flex justify-center gap-2 overflow-x-auto py-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImageIndex(idx)}
                className={`w-12 h-14 rounded-lg overflow-hidden border-2 cursor-pointer ${
                  selectedImageIndex === idx ? 'border-white' : 'border-stone-700 opacity-60'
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
