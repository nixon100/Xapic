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

  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4' | 'photos'>('all');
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

  const discountPercent = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  const scrollInsideModal = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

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
      sizeBought: selectedSize,
      fitFeedback: newFitFeedback,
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-black flex flex-col lg:flex-row w-full h-full min-h-screen">
      {/* =====================================================================
          0. DESKTOP FIXED LEFT SWISS EDITORIAL SIDEBAR RAIL
          ===================================================================== */}
      <aside className="hidden lg:flex lg:w-[225px] xl:w-[245px] shrink-0 border-r border-[#E5E5E5] bg-white sticky top-0 h-screen flex-col justify-between z-40">
        <div>
          <div className="px-6 py-5 border-b border-[#E5E5E5]">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 editorial-wordmark text-xl text-black hover:text-[#FD4900] transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="w-5 h-5">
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

          <div className="px-6 py-4 border-b border-[#E5E5E5]">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 text-xs font-semibold text-black hover:text-[#FD4900] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Collection</span>
            </button>
          </div>

          <nav aria-label="Product Section Index" className="px-6 py-6 space-y-2.5 border-b border-[#E5E5E5]">
            {[
              { num: '01', label: 'Gallery & Details', id: 'pdp-gallery' },
              { num: '02', label: 'Size & Purchase', id: 'pdp-purchase' },
              { num: '03', label: 'Specifications', id: 'pdp-specs' },
              { num: '04', label: 'Client Reviews', id: 'pdp-reviews' },
            ].map((item) => (
              <button
                key={item.num}
                onClick={() => scrollInsideModal(item.id)}
                className="block w-full text-left py-1 text-[13px] font-medium text-[#5A5A5A] hover:text-black transition-colors cursor-pointer"
              >
                <span>{item.label}</span>
                <sup className="text-[10px] font-semibold text-[#FD4900] ml-0.5 tabular-nums">
                  {item.num}
                </sup>
              </button>
            ))}
          </nav>

          {/* Quick Selection Readout */}
          <div className="px-6 py-5 space-y-2 text-xs text-[#5A5A5A]">
            <div className="flex justify-between">
              <span>Price</span>
              <span className="font-semibold text-black tabular-nums">₹{product.price}</span>
            </div>
            <div className="flex justify-between">
              <span>Size</span>
              <span className="font-semibold text-black tabular-nums">{selectedSize}</span>
            </div>
            <div className="flex justify-between">
              <span>Shade</span>
              <span className="font-semibold text-black truncate ml-2">{selectedColor}</span>
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-[#E5E5E5] space-y-2">
          <button
            onClick={() => {
              onAddToCart(product.id, selectedSize, selectedColor);
              onClose();
            }}
            className="w-full py-2.5 px-4 bg-black hover:bg-[#1E3D59] text-white text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
          >
            Add to Bag
          </button>
          <button
            onClick={() => {
              onBuyNow(product.id, selectedSize, selectedColor);
              onClose();
            }}
            className="w-full py-2.5 px-4 bg-[#FD4900] hover:bg-[#FA9819] text-white text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
          >
            Buy Now →
          </button>
        </div>
      </aside>

      {/* =====================================================================
          RIGHT MAIN EDITORIAL PRODUCT CANVAS
          ===================================================================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header (Mobile/Tablet primary nav + Desktop breadcrumb utility) */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] px-5 sm:px-8 lg:px-12 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={onClose}
              className="flex items-center gap-2 font-semibold text-xs text-black hover:text-[#FD4900] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Back to Collection"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Collection</span>
            </button>

            <span className="text-[#D4D4D4] hidden sm:inline">/</span>

            <div className="hidden sm:flex items-center gap-2 font-medium text-xs text-[#5A5A5A] truncate">
              <span>{product.genderLabel}</span>
              <span>/</span>
              <span className="text-black font-semibold truncate">{product.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                onShowToast('Product link copied to clipboard');
              }}
              className="p-2 text-[#5A5A5A] hover:text-black transition-colors cursor-pointer"
              title="Share Product"
              aria-label="Share Product"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => onToggleWishlist(product.id)}
              className={`p-2 transition-colors cursor-pointer ${
                isWishlisted ? 'text-[#FD4900]' : 'text-[#5A5A5A] hover:text-[#FD4900]'
              }`}
              title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-2 text-[#5A5A5A] hover:text-black transition-colors cursor-pointer"
              title="Close"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* ===================================================================
            SECTION 01 · STUDIO GALLERY CANVAS (PURE NEUTRAL #F4F4F4, SHARP EDGES)
            =================================================================== */}
        <section id="pdp-gallery" className="w-full bg-white text-black border-b border-[#E5E5E5]">
          <div className="px-5 sm:px-8 lg:px-12 py-8 sm:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-6 lg:gap-10">
              {/* Vertical Filmstrip Thumbnails (Desktop) */}
              {images.length > 1 && (
                <div className="hidden lg:flex lg:col-span-2 flex-col gap-3 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`group relative w-full aspect-[3/4] bg-[#F4F4F4] overflow-hidden border transition-colors cursor-pointer shrink-0 ${
                        selectedImageIndex === idx
                          ? 'border-black opacity-100'
                          : 'border-[#E5E5E5] opacity-65 hover:opacity-100 hover:border-black'
                      }`}
                      aria-label={`View photo ${idx + 1}`}
                    >
                      <img
                        src={img}
                        alt={`${product.title} view ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                      <span
                        className={`absolute bottom-1.5 right-1.5 text-[10px] font-semibold px-1.5 py-0.5 tabular-nums ${
                          selectedImageIndex === idx
                            ? 'bg-[#FD4900] text-white'
                            : 'bg-white/95 text-black border border-[#E5E5E5]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Center Clean Studio Frame */}
              <div
                className={`${
                  images.length > 1 ? 'lg:col-span-7' : 'lg:col-span-9'
                } flex flex-col items-center`}
              >
                <div className="relative w-full max-w-[540px] aspect-[4/5] bg-[#F4F4F4] border border-[#E5E5E5] overflow-hidden group">
                  <img
                    key={selectedImageIndex}
                    src={images[selectedImageIndex] || product.image}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.025]"
                    onClick={() => setIsImageLightboxOpen(true)}
                  />

                  <button
                    onClick={() => setIsImageLightboxOpen(true)}
                    className="absolute top-3.5 right-3.5 w-9 h-9 bg-white/95 border border-[#E5E5E5] text-black hover:bg-black hover:text-white hover:border-black flex items-center justify-center transition-colors cursor-pointer"
                    title="Zoom Fullscreen"
                    aria-label="Zoom Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>

                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setSelectedImageIndex((prev) =>
                            prev === 0 ? images.length - 1 : prev - 1
                          )
                        }
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 border border-[#E5E5E5] text-black hover:bg-black hover:text-white hover:border-black flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedImageIndex((prev) => (prev + 1) % images.length)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 border border-[#E5E5E5] text-black hover:bg-black hover:text-white hover:border-black flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {images.length > 1 && (
                    <div className="absolute inset-x-0 bottom-0 px-4 py-3 bg-gradient-to-t from-black/25 via-transparent to-transparent flex items-center justify-between gap-4">
                      <span className="bg-white border border-[#E5E5E5] text-black text-[10px] font-semibold tracking-[0.14em] px-2.5 py-1 tabular-nums">
                        0{selectedImageIndex + 1} / 0{images.length}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {images.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedImageIndex(idx)}
                            aria-label={`Go to photo ${idx + 1}`}
                            className={`h-1.5 transition-all cursor-pointer ${
                              selectedImageIndex === idx
                                ? 'w-8 bg-[#FD4900]'
                                : 'w-2.5 bg-white/85 hover:bg-white'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile / Tablet Thumbnail Strip */}
                {images.length > 1 && (
                  <div className="flex lg:hidden items-center justify-center gap-2.5 mt-4 overflow-x-auto max-w-full pb-1">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`w-15 h-20 bg-[#F4F4F4] overflow-hidden border transition-all shrink-0 cursor-pointer ${
                          selectedImageIndex === idx
                            ? 'border-black opacity-100'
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

              {/* Right Studio Metadata Dossier */}
              <div className="lg:col-span-3 hidden lg:flex flex-col justify-between self-stretch border-l border-[#E5E5E5] pl-8 py-2">
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FD4900]">
                      01 · Capsule
                    </p>
                    <p className="text-sm font-semibold text-black mt-1">
                      {product.genderLabel} {product.subcategory ? `· ${product.subcategory}` : ''}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5A5A]">
                      Fabric Weight
                    </p>
                    <p className="text-sm font-semibold text-black mt-1">
                      {product.gsm || 220} GSM Combed Cotton
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5A5A]">
                      Craft Origin
                    </p>
                    <p className="text-sm font-semibold text-black mt-1">
                      Tiruppur Looms, Tamil Nadu
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5A5A]">
                      Edition
                    </p>
                    <p className="text-sm font-semibold text-black mt-1">
                      {product.tag || 'Everyday Essential'}
                    </p>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E5E5E5]">
                  <button
                    onClick={() => setIsImageLightboxOpen(true)}
                    className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-black hover:text-[#FD4900] transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Inspect Full Resolution</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 02 · SWISS 4-COLUMN PURCHASE ARCHITECTURE
            =================================================================== */}
        <main className="flex-1 w-full px-5 sm:px-8 lg:px-12 py-12 sm:py-16 pb-32 space-y-16">
          <section id="pdp-purchase" className="border-b border-[#E5E5E5] pb-14 space-y-8">
            <div className="flex items-baseline gap-3">
              <span className="text-xl sm:text-2xl font-medium text-[#FD4900] tabular-nums">
                02
              </span>
              <h2 className="editorial-display text-2xl sm:text-3xl text-black">
                Garment &amp; Selection
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
              {/* COL 1: TITLE & SHADE */}
              <div className="lg:col-span-3 space-y-5">
                <div>
                  <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#FD4900] mb-2">
                    Garment Name
                  </p>
                  <h1 className="text-xl sm:text-2xl font-semibold text-black leading-snug tracking-tight">
                    {product.title}
                  </h1>
                  <p className="font-medium text-xs text-[#5A5A5A] mt-2">
                    {product.brand || 'XAPIC Atelier'} · {product.sku || `XAP-${product.id}`}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E5E5] flex items-center gap-2 text-xs text-[#5A5A5A]">
                  <Star className="w-3.5 h-3.5 fill-[#FA9819] text-[#FA9819]" />
                  <span className="font-semibold text-black tabular-nums">
                    {product.rating}
                  </span>
                  <span className="text-[#D4D4D4]">/</span>
                  <span>{product.reviewsCount.toLocaleString()} verified ratings</span>
                </div>

                {product.colors && product.colors.length > 0 && (
                  <div className="pt-2">
                    <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] mb-2.5">
                      Color — <span className="text-black font-semibold">{selectedColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((col) => (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => setSelectedColor(col.name)}
                          className={`flex items-center gap-2 px-3 py-1.5 border text-xs transition-colors cursor-pointer ${
                            selectedColor === col.name
                              ? 'border-black bg-black text-white font-semibold'
                              : 'border-[#E5E5E5] bg-white text-[#5A5A5A] hover:border-black hover:text-black'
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
                    <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A]">
                      Size
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSizeChartOpen(true)}
                      className="font-semibold text-[10px] uppercase tracking-[0.14em] text-black underline underline-offset-4 hover:text-[#FD4900] flex items-center gap-1 cursor-pointer"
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
                        className={`font-semibold text-xs px-3 py-2 border transition-colors cursor-pointer tabular-nums ${
                          selectedSize === s
                            ? 'border-black bg-black text-white'
                            : 'border-[#E5E5E5] bg-[#F4F4F4] text-black hover:border-black'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] mb-1.5">
                    Price
                  </p>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-2xl font-bold text-black tabular-nums">
                      ₹{product.price}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="font-medium text-xs text-[#8E8E8E] line-through tabular-nums">
                        ₹{product.originalPrice}
                      </span>
                    )}
                    {discountPercent > 0 && (
                      <span className="px-2 py-0.5 bg-[#FD4900] text-white text-[11px] font-semibold">
                        -{discountPercent}%
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5A5A5A] mt-1">
                    Inclusive of taxes · Club Price: ₹{Math.round(product.price * 0.85)}
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] mb-1.5">
                    Care Instructions
                  </p>
                  <p className="text-xs text-[#5A5A5A] leading-relaxed">
                    {product.fabricCare ||
                      'Cold machine wash recommended inside out. Do not bleach or tumble dry.'}
                  </p>
                </div>
              </div>

              {/* COL 3: FIT & PINCODE CHECK */}
              <div className="lg:col-span-3 space-y-6">
                <div>
                  <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] mb-2">
                    Silhouette &amp; Fit
                  </p>
                  <p className="editorial-serif text-sm text-black leading-relaxed">
                    {product.longDescription || product.description}
                  </p>
                  {product.highlights && product.highlights.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-xs text-[#5A5A5A]">
                      {product.highlights.slice(0, 4).map((h, idx) => (
                        <li key={idx} className="leading-snug">
                          — {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E5E5E5]">
                  <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] mb-2">
                    Dispatch Verification
                  </p>
                  <form onSubmit={handleCheckPincode} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={pincodeInput}
                      onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="6-digit PIN"
                      className="flex-1 min-w-0 px-3 py-2 bg-[#F4F4F4] border border-[#E5E5E5] text-xs font-medium text-black placeholder:text-[#8E8E8E] focus:outline-none focus:border-black"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-black text-white font-semibold text-[11px] uppercase tracking-[0.12em] hover:bg-[#FD4900] transition-colors cursor-pointer shrink-0"
                    >
                      Check
                    </button>
                  </form>
                  {deliveryResult && (
                    <div className="mt-2.5 text-xs">
                      {deliveryResult.isDeliverable ? (
                        <p className="text-black font-semibold flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#FD4900] shrink-0" />
                          <span>
                            {deliveryResult.deliveryDateText} ({deliveryResult.city})
                          </span>
                        </p>
                      ) : (
                        <p className="text-[#FD4900] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{deliveryResult.deliveryDateText}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* COL 4: ACTIONS & TERMS */}
              <div className="lg:col-span-3 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      onAddToCart(product.id, selectedSize, selectedColor);
                      onClose();
                    }}
                    className="w-full py-3.5 px-6 bg-black hover:bg-[#1E3D59] text-white font-semibold text-xs uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Add to Bag</span>
                    <span>+</span>
                  </button>

                  <button
                    onClick={() => {
                      onBuyNow(product.id, selectedSize, selectedColor);
                      onClose();
                    }}
                    className="w-full py-3.5 px-6 bg-[#FD4900] hover:bg-[#FA9819] text-white font-semibold text-xs uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Buy Now</span>
                    <span>→</span>
                  </button>

                  <p className="font-medium text-[11px] text-[#5A5A5A] pt-1">
                    Ready for Tiruppur dispatch in size <strong className="text-black">{selectedSize}</strong>
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E5E5] space-y-2">
                  <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A]">
                    Direct Atelier Terms
                  </p>
                  <div className="text-xs text-[#5A5A5A] space-y-1 leading-relaxed">
                    <p>15-day complimentary doorstep return &amp; exchange</p>
                    <p>Cash on Delivery available across 19,000+ PIN codes</p>
                    <p>
                      Codes <span className="font-semibold text-black">XAPIC10</span> or{' '}
                      <span className="font-semibold text-[#FD4900]">DWL40</span> accepted in bag
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =================================================================
              SECTION 03 · SPECIFICATIONS DOSSIER
              ================================================================= */}
          {product.specs && product.specs.length > 0 && (
            <section id="pdp-specs" className="space-y-8 border-b border-[#E5E5E5] pb-14">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-xl sm:text-2xl font-medium text-[#FD4900] tabular-nums">
                    03
                  </span>
                  <h2 className="editorial-display text-3xl sm:text-4xl text-black">
                    Specifications
                  </h2>
                </div>
                <span className="font-medium text-[11px] uppercase tracking-[0.14em] text-[#5A5A5A]">
                  Tiruppur Mill Technical Dossier
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                {product.specs.map((sec, secIdx) => (
                  <div key={secIdx} className="space-y-3 bg-[#F4F4F4] p-6 border border-[#E5E5E5]">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-black pb-2 border-b border-[#E5E5E5]">
                      0{secIdx + 1}. {sec.title}
                    </h3>
                    <div className="divide-y divide-[#E5E5E5]">
                      {sec.items.map((item, itmIdx) => (
                        <div key={itmIdx} className="grid grid-cols-12 py-2.5 text-xs gap-2">
                          <span className="col-span-5 text-[#5A5A5A]">{item.label}</span>
                          <span className="col-span-7 text-black font-semibold">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* =================================================================
              SECTION 04 · VERIFIED CLIENT REVIEWS
              ================================================================= */}
          <section id="pdp-reviews" className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="text-xl sm:text-2xl font-medium text-[#FD4900] tabular-nums">
                  04
                </span>
                <div>
                  <h2 className="editorial-display text-3xl sm:text-4xl text-black">
                    Client Reviews
                  </h2>
                  <p className="text-xs text-[#5A5A5A] mt-1">
                    {product.rating} / 5.0 average · {product.reviewsCount.toLocaleString()} verified ratings
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsWriteReviewOpen(true)}
                className="px-5 py-2.5 border border-black text-black hover:bg-[#FD4900] hover:text-white hover:border-[#FD4900] font-semibold text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer self-start sm:self-auto"
              >
                Write Review +
              </button>
            </div>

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
                  className={`px-3.5 py-1.5 border font-semibold text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                    reviewFilter === tab.id
                      ? 'border-black bg-black text-white'
                      : 'border-[#E5E5E5] bg-white text-[#5A5A5A] hover:border-black hover:text-black'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredReviews.length === 0 ? (
                <div className="col-span-full py-12 text-center border border-[#E5E5E5] bg-[#F4F4F4] text-xs text-[#5A5A5A]">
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
                        <span className="font-semibold text-sm text-black">{rev.title}</span>
                        <span className="text-xs font-semibold text-black flex items-center gap-1 shrink-0">
                          {rev.rating}.0 <Star className="w-3 h-3 fill-[#FA9819] text-[#FA9819]" />
                        </span>
                      </div>
                      <p className="text-xs text-[#5A5A5A] leading-relaxed">{rev.comment}</p>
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

                    <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] text-[#5A5A5A]">
                      <div>
                        <span className="font-semibold text-black">{rev.author}</span>
                        <span className="mx-1.5">/</span>
                        <span>{rev.location}</span>
                        <span className="mx-1.5">/</span>
                        <span>{rev.date}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleVoteReview(rev.id, 'up')}
                          className={`flex items-center gap-1 cursor-pointer transition-colors ${
                            votedReviews[rev.id] === 'up'
                              ? 'text-black font-semibold'
                              : 'text-[#5A5A5A] hover:text-black'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span className="font-medium tabular-nums">{rev.helpfulCount}</span>
                        </button>
                        <button
                          onClick={() => handleVoteReview(rev.id, 'down')}
                          className={`cursor-pointer transition-colors ${
                            votedReviews[rev.id] === 'down'
                              ? 'text-[#FD4900]'
                              : 'text-[#5A5A5A] hover:text-black'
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

        {/* Mobile / Compact Fixed Bottom Purchase Bar */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E5E5] px-5 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                onAddToCart(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="flex-1 py-3 px-4 border border-black bg-white text-black hover:bg-black hover:text-white font-semibold text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              Add to Bag
            </button>
            <button
              onClick={() => {
                onBuyNow(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="flex-1 py-3 px-4 bg-[#FD4900] text-white font-semibold text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              Buy Now · ₹{product.price}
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
            <div className="relative bg-white text-black border border-[#E5E5E5] max-w-2xl w-full p-6 sm:p-8 z-10 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <h3 className="editorial-display text-2xl sm:text-3xl text-black">Size Chart</h3>
                <button
                  onClick={() => setIsSizeChartOpen(false)}
                  className="p-1.5 text-[#5A5A5A] hover:text-black cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#5A5A5A]">Measurements for {product.title}</p>
                <div className="flex p-0.5 bg-[#F4F4F4] border border-[#E5E5E5]">
                  <button
                    onClick={() => setSizeUnit('inches')}
                    className={`px-3 py-1 font-semibold text-[11px] uppercase cursor-pointer ${
                      sizeUnit === 'inches' ? 'bg-black text-white' : 'text-[#5A5A5A]'
                    }`}
                  >
                    Inches
                  </button>
                  <button
                    onClick={() => setSizeUnit('cm')}
                    className={`px-3 py-1 font-semibold text-[11px] uppercase cursor-pointer ${
                      sizeUnit === 'cm' ? 'bg-black text-white' : 'text-[#5A5A5A]'
                    }`}
                  >
                    CM
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E5E5E5]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F4F4F4] text-black font-semibold uppercase text-[10px] tracking-[0.12em] border-b border-[#E5E5E5]">
                    <tr>
                      <th className="px-4 py-3">Size</th>
                      <th className="px-4 py-3">Age</th>
                      <th className="px-4 py-3">Chest</th>
                      <th className="px-4 py-3">Length</th>
                      <th className="px-4 py-3">Sleeve</th>
                      <th className="px-4 py-3">Shoulder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] tabular-nums">
                    {standardSizeChart.map((row) => (
                      <tr
                        key={row.size}
                        className={selectedSize.startsWith(row.size) ? 'bg-[#CEE6F3]/40 font-semibold' : ''}
                      >
                        <td className="px-4 py-2.5 font-semibold">{row.size}</td>
                        <td className="px-4 py-2.5 text-[#5A5A5A]">{row.age}</td>
                        <td className="px-4 py-2.5 font-medium">
                          {sizeUnit === 'inches' ? `${row.chestInches}"` : `${row.chestCm} cm`}
                        </td>
                        <td className="px-4 py-2.5 font-medium">
                          {sizeUnit === 'inches' ? `${row.lengthInches}"` : `${row.lengthCm} cm`}
                        </td>
                        <td className="px-4 py-2.5 font-medium">
                          {sizeUnit === 'inches' ? `${row.sleeveInches}"` : `${row.sleeveCm} cm`}
                        </td>
                        <td className="px-4 py-2.5 font-medium">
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
            <div className="relative bg-white text-black border border-[#E5E5E5] max-w-lg w-full p-6 sm:p-8 z-10 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <h3 className="editorial-display text-2xl text-black">Write Review</h3>
                  <p className="text-xs text-[#5A5A5A] mt-0.5">{product.title}</p>
                </div>
                <button
                  onClick={() => setIsWriteReviewOpen(false)}
                  className="p-1.5 text-[#5A5A5A] hover:text-black cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block font-semibold text-[10px] uppercase tracking-[0.14em] text-[#5A5A5A] mb-1.5">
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
                            star <= newRating ? 'text-[#FA9819] fill-[#FA9819]' : 'text-[#D4D4D4]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[10px] uppercase tracking-[0.14em] text-[#5A5A5A] mb-1.5">
                    Fit Assessment
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Runs small', 'True to size', 'Runs large'] as const).map((fit) => (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => setNewFitFeedback(fit)}
                        className={`py-2 text-xs border font-semibold transition-colors cursor-pointer ${
                          newFitFeedback === fit
                            ? 'border-black bg-black text-white'
                            : 'border-[#E5E5E5] text-[#5A5A5A] hover:border-black'
                        }`}
                      >
                        {fit}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[10px] uppercase tracking-[0.14em] text-[#5A5A5A] mb-1.5">
                    Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={newReviewTitle}
                    onChange={(e) => setNewReviewTitle(e.target.value)}
                    placeholder="Fabric clarity and fit"
                    className="w-full text-xs p-3 bg-[#F4F4F4] border border-[#E5E5E5] focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[10px] uppercase tracking-[0.14em] text-[#5A5A5A] mb-1.5">
                    Review *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Share your thoughts on fabric weight, comfort, and fit..."
                    className="w-full text-xs p-3 bg-[#F4F4F4] border border-[#E5E5E5] focus:outline-none focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[10px] uppercase tracking-[0.14em] text-[#5A5A5A] mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newReviewAuthor}
                      onChange={(e) => setNewReviewAuthor(e.target.value)}
                      placeholder="Anand R."
                      className="w-full text-xs p-3 bg-[#F4F4F4] border border-[#E5E5E5] focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[10px] uppercase tracking-[0.14em] text-[#5A5A5A] mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={newReviewCity}
                      onChange={(e) => setNewReviewCity(e.target.value)}
                      placeholder="Coimbatore"
                      className="w-full text-xs p-3 bg-[#F4F4F4] border border-[#E5E5E5] focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWriteReviewOpen(false)}
                    className="px-5 py-2.5 border border-[#E5E5E5] text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] hover:border-black cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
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
        <div className="fixed inset-0 z-70 bg-black flex flex-col justify-between p-5 sm:p-8 text-white">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-xs uppercase tracking-[0.14em]">
              {product.title} — 0{selectedImageIndex + 1} / 0{images.length}
            </span>
            <button
              onClick={() => setIsImageLightboxOpen(false)}
              className="p-2 text-white hover:text-[#FD4900] cursor-pointer"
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
                  selectedImageIndex === idx ? 'border-[#FD4900]' : 'border-transparent opacity-50'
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
