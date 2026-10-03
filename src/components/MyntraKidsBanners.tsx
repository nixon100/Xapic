import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Clock, 
  Flame, 
  ChevronLeft, 
  ChevronRight, 
  Copy, 
  Check, 
  ArrowRight, 
  Gift, 
  ShieldCheck, 
  Zap, 
  ShoppingBag, 
  Heart,
  Star,
  CheckCircle2,
  TrendingUp,
  Percent
} from 'lucide-react';
import { Product } from '../types';

interface MyntraKidsBannersProps {
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSize: (size: string) => void;
  onFilterTag: (tag: string) => void;
  onOpenProductModal: (product: Product) => void;
  featuredProduct?: Product;
  onShowToast: (msg: string, isSuccess?: boolean) => void;
}

export const MyntraKidsBanners: React.FC<MyntraKidsBannersProps> = ({
  onSelectCategory,
  onSelectSize,
  onFilterTag,
  onOpenProductModal,
  featuredProduct,
  onShowToast
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const ageScrollRef = useRef<HTMLDivElement>(null);

  // Countdown timer for Deal of the Day (Hours, Mins, Secs)
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 30, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 5 Super-Attractive Slides with Kids Appeal & Soft Pastel Luxury Styling
  const heroSlides = [
    {
      id: 'slide-sweatshirt',
      tabLabel: '🧸 Sweatshirt Deal ₹367',
      badge: '🔥 FLIPKART & MYNTRA EXCLUSIVE SPOTLIGHT',
      title: 'FLYIND GRAPHIC FLEECE SWEATSHIRTS',
      subtitle: '260 GSM combed cotton fleece with crack-proof street graphic print & warm ribbed cuffs',
      priceTag: '₹367 ONLY',
      oldPrice: 'MRP ₹1,999',
      discount: '81% OFF',
      rating: '4.8 ★ (1,420+ Reviews)',
      ctaText: 'Grab Deal at ₹367',
      stickers: [
        { text: '🧸 Super Soft Fleece', color: 'bg-rose-500 text-white' },
        { text: '⚡ 81% OFF', color: 'bg-amber-400 text-stone-950 font-bold' },
        { text: '🛡️ No-Shrink Peach Finish', color: 'bg-white text-stone-800 border border-stone-200 shadow-xs' }
      ],
      action: () => {
        if (featuredProduct) {
          onOpenProductModal(featuredProduct);
        } else {
          onFilterTag('Graphic');
        }
      },
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FFF1F2] via-[#FFF7ED] to-[#FEF3C7]',
      accentColor: 'text-rose-600',
      buttonBg: 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
    },
    {
      id: 'slide-organic',
      tabLabel: '☁️ 100% Organic Cloud',
      badge: '🌱 100% GOTS CERTIFIED ORGANIC COTTON',
      title: 'TIRUPPUR GENTLE TOUCH CLOUD EDITS',
      subtitle: 'Zero-itch tagless rompers, camp shirts & breezy linen shorts designed for pure skin comfort',
      priceTag: 'Under ₹699',
      oldPrice: 'MRP ₹1,499',
      discount: '53% OFF',
      rating: '4.9 ★ (890+ Reviews)',
      ctaText: 'Explore Organic Edits',
      stickers: [
        { text: '☁️ Zero-Scratch Fabric', color: 'bg-emerald-600 text-white' },
        { text: '🌿 Non-Toxic Dyes', color: 'bg-teal-500 text-white' },
        { text: '👶 100% Baby Safe', color: 'bg-white text-stone-800 border border-stone-200 shadow-xs' }
      ],
      action: () => onFilterTag('Organic'),
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#ECFDF5] via-[#F0FDF4] to-[#EFF6FF]',
      accentColor: 'text-emerald-700',
      buttonBg: 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-200'
    },
    {
      id: 'slide-festive',
      tabLabel: '✨ Festive Twirl & Kurtas',
      badge: '✨ DIWALI, CELEBRATION & ROYAL PARTY',
      title: 'ROYAL TWIRL FROCKS & SILK KURTAS',
      subtitle: 'Hand-smocked muslin dresses, broderie lace frocks & heritage mandarin collar kurta sets',
      priceTag: 'From ₹899',
      oldPrice: 'MRP ₹1,799',
      discount: 'FLAT 50% OFF',
      rating: '4.9 ★ (2,100+ Twirls)',
      ctaText: 'Shop Festive Ready',
      stickers: [
        { text: '👑 Princess Twirl Flare', color: 'bg-purple-600 text-white' },
        { text: '🪡 Pure Zari Weave', color: 'bg-amber-500 text-stone-950 font-bold' },
        { text: '🌟 Photo-Ready Colors', color: 'bg-white text-stone-800 border border-stone-200 shadow-xs' }
      ],
      action: () => onFilterTag('Festive'),
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FAF5FF] via-[#FDF2F8] to-[#FFF1F2]',
      accentColor: 'text-purple-700',
      buttonBg: 'bg-purple-700 hover:bg-purple-800 shadow-purple-200'
    },
    {
      id: 'slide-boys',
      tabLabel: '🚀 Boys Cool Streetwear',
      badge: '🚀 SUPERSTAR BOYS URBAN EDITION',
      title: 'COOL HOODIES, POLOS & PLAY CARGOS',
      subtitle: 'Reinforced knee stitches, deep utility pockets & 240 GSM heavy twill built for active play',
      priceTag: 'Combos from ₹599',
      oldPrice: 'MRP ₹1,299',
      discount: 'BUY 2 SAVE 15%',
      rating: '4.8 ★ (1,150+ Reviews)',
      ctaText: 'Shop Boys Collection',
      stickers: [
        { text: '🛹 Skater Approved', color: 'bg-blue-600 text-white' },
        { text: '🚀 Heavy-Duty Cotton', color: 'bg-sky-500 text-white' },
        { text: '💪 Rip-Resistant Play', color: 'bg-white text-stone-800 border border-stone-200 shadow-xs' }
      ],
      action: () => onSelectCategory('boys'),
      image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#EFF6FF] via-[#F0F9FF] to-[#F5F3FF]',
      accentColor: 'text-blue-700',
      buttonBg: 'bg-blue-700 hover:bg-blue-800 shadow-blue-200'
    },
    {
      id: 'slide-girls',
      tabLabel: '🌸 Girls Blossom Frocks',
      badge: '🌸 FAIRY DREAMS & FLORAL CAPSULES',
      title: 'MUSLIN SUNDRESSES & BLOSSOM SETS',
      subtitle: 'Featherlight breathable cambric cotton with coconut shell buttons & matching cute hairbows',
      priceTag: 'Under ₹549',
      oldPrice: 'MRP ₹1,099',
      discount: 'FLAT 50% OFF',
      rating: '4.9 ★ (950+ Reviews)',
      ctaText: 'Shop Girls Blossom',
      stickers: [
        { text: '🦄 Fairy Pastel Magic', color: 'bg-rose-500 text-white' },
        { text: '🎀 Free Hair Accessory', color: 'bg-pink-400 text-stone-900 font-bold' },
        { text: '🌻 Pure Cambric Cotton', color: 'bg-white text-stone-800 border border-stone-200 shadow-xs' }
      ],
      action: () => onSelectCategory('girls'),
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FFF7ED] via-[#FEF2F2] to-[#FEF9C3]',
      accentColor: 'text-amber-800',
      buttonBg: 'bg-amber-700 hover:bg-amber-800 shadow-amber-200'
    }
  ];

  // Auto-play carousel
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, [heroSlides.length]);

  const copyCouponCode = () => {
    navigator.clipboard?.writeText('XAPIC10');
    setIsCopied(true);
    onShowToast('Coupon code XAPIC10 copied! Extra 10% Off applied.');
    setTimeout(() => setIsCopied(false), 2500);
  };

  const scrollAgeList = (direction: 'left' | 'right') => {
    if (ageScrollRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      ageScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Shop By Age Circular Bubbles (Myntra Kids Signature)
  const ageCategories = [
    {
      id: 'age-0',
      emoji: '🧸',
      label: '0 - 2 Yrs',
      sub: 'Baby & Romper',
      size: '2-3Y',
      image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-pink-400 to-rose-400',
      bgSoft: 'bg-pink-50'
    },
    {
      id: 'age-1',
      emoji: '🚀',
      label: '2 - 4 Yrs',
      sub: 'Little Stars',
      size: '2-3Y',
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-amber-400 to-orange-400',
      bgSoft: 'bg-amber-50'
    },
    {
      id: 'age-2',
      emoji: '🛹',
      label: '4 - 6 Yrs',
      sub: 'Junior Champs',
      size: '4-5Y',
      image: 'https://images.unsplash.com/photo-1471286174890-9c112ffca56a?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-emerald-400 to-teal-500',
      bgSoft: 'bg-emerald-50'
    },
    {
      id: 'age-3',
      emoji: '✨',
      label: '6 - 9 Yrs',
      sub: 'Active Squad',
      size: '6-7Y',
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-indigo-400 to-blue-500',
      bgSoft: 'bg-indigo-50'
    },
    {
      id: 'age-4',
      emoji: '👑',
      label: '10 - 14 Yrs',
      sub: 'Cool Teens',
      size: '10-12Y',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-sky-400 to-cyan-500',
      bgSoft: 'bg-sky-50'
    },
    {
      id: 'cat-festive',
      emoji: '🌟',
      label: 'Festive Twirl',
      sub: 'Silk & Frocks',
      tag: 'Festive',
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-purple-400 to-fuchsia-500',
      bgSoft: 'bg-purple-50'
    },
    {
      id: 'cat-sweatshirt',
      emoji: '🔥',
      label: 'Sweatshirts',
      sub: 'Deal ₹367',
      tag: 'Deal',
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-rose-500 to-amber-500',
      bgSoft: 'bg-rose-50'
    },
    {
      id: 'cat-organic',
      emoji: '🌱',
      label: '100% Organic',
      sub: 'Zero Chemical',
      tag: 'Organic',
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-teal-400 to-emerald-500',
      bgSoft: 'bg-teal-50'
    }
  ];

  const currentHero = heroSlides[currentSlide];

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      
      {/* ========================================================
          1. INTERACTIVE QUICK BANNER TABS (EDGE-TO-EDGE BAR)
          ======================================================== */}
      <div className="w-full bg-white/90 border-b border-stone-200/80 backdrop-blur-md px-4 sm:px-8 lg:px-12 xl:px-16 py-2.5">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 justify-start md:justify-center">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setCurrentSlide(idx)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
                currentSlide === idx
                  ? 'bg-stone-900 text-white shadow-sm scale-102 font-bold'
                  : 'bg-stone-100/90 text-stone-700 hover:bg-stone-200 hover:text-stone-900'
              }`}
            >
              <span>{slide.tabLabel}</span>
              {currentSlide === idx && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping ml-1" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================
          2. TRUE EDGE-TO-EDGE FULL-BLEED HERO CAROUSEL BANNER
          ======================================================== */}
      <div className="relative w-full overflow-hidden group shadow-xs">
        <div 
          className={`w-full transition-all duration-700 bg-gradient-to-r ${currentHero.bgGradient} px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 md:py-16`}
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-left z-10">
              
              {/* Badge & Social Proof */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-stone-900 shadow-xs border border-white">
                  <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-bounce" />
                  <span>{currentHero.badge}</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 text-[11px] font-semibold text-stone-700">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  {currentHero.rating}
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-stone-900 font-extrabold leading-[1.08] tracking-tight">
                {currentHero.title}
              </h1>

              {/* Description */}
              <p className="text-stone-700 text-sm sm:text-base md:text-lg max-w-2xl font-medium leading-relaxed">
                {currentHero.subtitle}
              </p>

              {/* Price & Discount Spotlight */}
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="font-mono text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
                  {currentHero.priceTag}
                </span>
                <span className="font-mono text-base sm:text-lg text-stone-500 line-through">
                  {currentHero.oldPrice}
                </span>
                <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-xs">
                  {currentHero.discount}
                </span>
                <span className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                  ⚡ Limited Stock Deal
                </span>
              </div>

              {/* Kid-Friendly Value Stickers */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {currentHero.stickers.map((stk, sIdx) => (
                  <span
                    key={sIdx}
                    className={`text-xs px-2.5 py-1 rounded-lg font-medium ${stk.color} flex items-center gap-1 shadow-2xs`}
                  >
                    {stk.text}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  onClick={currentHero.action}
                  className={`px-8 py-3.5 ${currentHero.buttonBg} text-white rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg transition-all flex items-center gap-2.5 cursor-pointer active:scale-95 hover:scale-102`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{currentHero.ctaText}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                <button
                  onClick={() => {
                    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 bg-white/95 hover:bg-white text-stone-900 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider border border-stone-300 hover:border-stone-900 transition-all shadow-xs cursor-pointer"
                >
                  View All Collections
                </button>
              </div>

              {/* Bottom Trust Row */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-stone-600 font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Skin Safe Tested
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500 fill-amber-500" /> Tiruppur Mill Direct &bull; No Middleman
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" /> 15-Day Free Exchanges
                </span>
              </div>
            </div>

            {/* Right Image Display with Playful Stickers */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md aspect-[4/4] sm:aspect-[4/4] rounded-3xl overflow-hidden shadow-2xl border-4 border-white group-hover:scale-101 transition-transform duration-500 bg-white">
                <img
                  src={currentHero.image}
                  alt={currentHero.title}
                  className="w-full h-full object-cover object-top"
                />

                {/* Floating Top Deal Pill */}
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-md border border-white flex items-center gap-1.5 text-xs font-extrabold text-stone-900">
                  <Percent className="w-3.5 h-3.5 text-rose-600" />
                  <span>{currentHero.discount}</span>
                </div>

                {/* Floating Bottom Card */}
                <div className="absolute bottom-4 left-4 right-4 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl border border-white/60 shadow-lg flex items-center justify-between">
                  <div className="text-left">
                    <p className="text-[10px] uppercase font-bold text-stone-500">Tiruppur Mill Sourced</p>
                    <p className="text-xs font-extrabold text-stone-900">Pre-Shrunk Bio-Wash Cotton</p>
                  </div>
                  <button
                    onClick={currentHero.action}
                    className="text-xs font-bold text-white bg-stone-900 hover:bg-stone-800 px-3 py-1.5 rounded-xl cursor-pointer shadow-xs transition-colors flex items-center gap-1"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Carousel Arrow Controls */}
        <button
          onClick={() => setCurrentSlide(prev => (prev === 0 ? heroSlides.length - 1 : prev - 1))}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-110 cursor-pointer"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={() => setCurrentSlide(prev => (prev + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-110 cursor-pointer"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Carousel Slide Indicators */}
        <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-8 bg-stone-900' : 'w-2 bg-stone-400/60 hover:bg-stone-600'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* ========================================================
          3. FULL-WIDTH EDGE-TO-EDGE FLASH OFFER & COUPON TICKER
          ======================================================== */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-500/15 via-rose-500/12 to-indigo-500/15 border border-amber-300/80 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
          
          {/* Deal Timer */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-xs shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 uppercase tracking-wide">
                <span>Festival Crazy Hours Deal</span>
                <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] animate-pulse">LIVE NOW</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-xs font-mono text-stone-700">
                <span>Ends in:</span>
                <span className="bg-stone-900 text-white font-bold px-1.5 py-0.5 rounded shadow-2xs">
                  {String(timeLeft.hours).padStart(2, '0')}h
                </span>
                <span>:</span>
                <span className="bg-stone-900 text-white font-bold px-1.5 py-0.5 rounded shadow-2xs">
                  {String(timeLeft.minutes).padStart(2, '0')}m
                </span>
                <span>:</span>
                <span className="bg-stone-900 text-white font-bold px-1.5 py-0.5 rounded shadow-2xs">
                  {String(timeLeft.seconds).padStart(2, '0')}s
                </span>
              </div>
            </div>
          </div>

          {/* Center Spotlight: FLYIND Sweatshirt Special @ ₹367 */}
          {featuredProduct && (
            <div 
              onClick={() => onOpenProductModal(featuredProduct)}
              className="flex items-center gap-3 bg-white/95 hover:bg-white px-4 py-2 rounded-xl border border-amber-300 shadow-xs cursor-pointer transition-all hover:scale-102"
            >
              <img 
                src={featuredProduct.image} 
                alt={featuredProduct.title}
                className="w-11 h-11 rounded-lg object-cover border border-stone-200" 
              />
              <div className="text-left text-xs">
                <span className="font-bold text-rose-600 uppercase text-[10px] flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-rose-600" />
                  <span>FLIPKART HOTTEST DEAL</span>
                </span>
                <span className="font-semibold text-stone-900 line-clamp-1">{featuredProduct.title}</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono font-extrabold text-stone-900">₹{featuredProduct.price}</span>
                  <span className="line-through font-mono text-[11px] text-stone-400">₹{featuredProduct.originalPrice}</span>
                  <span className="text-emerald-700 font-extrabold text-[11px] bg-emerald-50 px-1 rounded">(81% OFF)</span>
                </div>
              </div>
            </div>
          )}

          {/* Coupon Code Pill */}
          <div className="flex items-center gap-2">
            <div className="bg-white border-2 border-dashed border-rose-300 px-3.5 py-1.5 rounded-xl flex items-center gap-2 shadow-2xs">
              <Gift className="w-4 h-4 text-rose-500 shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-stone-500 font-bold block uppercase">Extra 10% Coupon:</span>
                <span className="font-mono font-extrabold text-xs text-stone-900 tracking-wider">XAPIC10</span>
              </div>
            </div>
            <button
              onClick={copyCouponCode}
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-xs"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>

      {/* ========================================================
          4. FULL-WIDTH "EXPLORE BY AGE & EDITIONS" (KIDS BUBBLES)
          ======================================================== */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 flex items-center gap-2">
              <span>SHOP BY AGE & EDITIONS</span>
              <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full font-sans border border-rose-200">
                Precision Fit for Kids
              </span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">Explore by age group for accurate sizing from newborn to teens</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollAgeList('left')}
              className="w-8 h-8 rounded-full border border-stone-200 bg-white hover:bg-stone-100 flex items-center justify-center text-stone-700 cursor-pointer shadow-2xs"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollAgeList('right')}
              className="w-8 h-8 rounded-full border border-stone-200 bg-white hover:bg-stone-100 flex items-center justify-center text-stone-700 cursor-pointer shadow-2xs"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Circular Bubbles Carousel with Left/Right Scroll */}
        <div 
          ref={ageScrollRef}
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-3 pt-1 scrollbar-none"
        >
          {ageCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                if (cat.size) {
                  onSelectSize(cat.size);
                } else if (cat.tag) {
                  onFilterTag(cat.tag);
                }
                document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex flex-col items-center shrink-0 group cursor-pointer focus:outline-none"
            >
              <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-gradient-to-tr ${cat.ringColor} shadow-md transition-all duration-300 group-hover:scale-108 group-hover:shadow-lg`}>
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-white bg-white relative">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-1 right-1 text-xs bg-white/90 rounded-full w-5 h-5 flex items-center justify-center shadow-xs">
                    {cat.emoji}
                  </div>
                </div>
              </div>
              <span className="mt-2 text-xs font-extrabold text-stone-800 group-hover:text-rose-600 transition-colors">
                {cat.label}
              </span>
              <span className="text-[10px] text-stone-500 font-medium">
                {cat.sub}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================
          5. CURATED PASTEL CATEGORY TILES (FULL-WIDTH EDGE-TO-EDGE)
          ======================================================== */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          
          {/* Tile 1: Boys Active Champs */}
          <div 
            onClick={() => {
              onSelectCategory('boys');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-sky-50 to-blue-100/70 border border-sky-200 hover:border-blue-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-800 bg-white/95 px-2.5 py-1 rounded-md shadow-2xs">
              🚀 Boys Wardrobe
            </span>
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-stone-900 mt-2.5 group-hover:text-blue-700 transition-colors">
              Active Champs
            </h3>
            <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">Cuban shirts, cargos & tees</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-bold text-blue-700 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Shop Boys &rarr;
              </span>
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=200&auto=format&fit=crop" 
                  alt="Boys" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>

          {/* Tile 2: Girls Twirl & Blossom */}
          <div 
            onClick={() => {
              onSelectCategory('girls');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-pink-50 to-rose-100/70 border border-pink-200 hover:border-pink-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-800 bg-white/95 px-2.5 py-1 rounded-md shadow-2xs">
              🌸 Girls Wardrobe
            </span>
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-stone-900 mt-2.5 group-hover:text-rose-700 transition-colors">
              Twirl & Blossom
            </h3>
            <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">Muslin frocks, eyelet & lace</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-bold text-rose-700 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Shop Girls &rarr;
              </span>
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=200&auto=format&fit=crop" 
                  alt="Girls" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>

          {/* Tile 3: FLYIND Sweatshirt Special ₹367 */}
          <div 
            onClick={() => {
              if (featuredProduct) {
                onOpenProductModal(featuredProduct);
              } else {
                onFilterTag('Graphic');
              }
            }}
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-amber-50 to-orange-100/70 border border-amber-200 hover:border-orange-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 bg-white/95 px-2.5 py-1 rounded-md shadow-2xs">
              🔥 Deal At ₹367
            </span>
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-stone-900 mt-2.5 group-hover:text-amber-800 transition-colors">
              Warm Sweatshirts
            </h3>
            <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">260 GSM Fleece & Crack-Proof</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Grab ₹367 Deal &rarr;
              </span>
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=200&auto=format&fit=crop" 
                  alt="Sweatshirt" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>

          {/* Tile 4: 100% Bio-Wash Organic Line */}
          <div 
            onClick={() => {
              onFilterTag('Organic');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-emerald-50 to-teal-100/70 border border-emerald-200 hover:border-emerald-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-white/95 px-2.5 py-1 rounded-md shadow-2xs">
              🌱 GOTS Organic
            </span>
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-stone-900 mt-2.5 group-hover:text-emerald-800 transition-colors">
              Cotton Clouds
            </h3>
            <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">Zero Itch & Chemical-Free</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Shop Organic &rarr;
              </span>
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=200&auto=format&fit=crop" 
                  alt="Organic" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
