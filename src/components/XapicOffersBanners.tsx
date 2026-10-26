import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Copy, 
  Check, 
  ArrowRight, 
  Gift, 
  ShieldCheck, 
  ShoppingBag, 
  Star,
  Crown,
  Percent,
  Sparkles,
  Truck
} from 'lucide-react';
import { Product } from '../types';

interface XapicOffersBannersProps {
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSize: (size: string) => void;
  onFilterTag: (tag: string) => void;
  onOpenProductModal: (product: Product) => void;
  featuredProduct?: Product;
  onShowToast: (msg: string, isSuccess?: boolean) => void;
  onOpenClubModal?: () => void;
}

export const XapicOffersBanners: React.FC<XapicOffersBannersProps> = ({
  onSelectCategory,
  onSelectSize,
  onFilterTag,
  onOpenProductModal,
  featuredProduct,
  onShowToast,
  onOpenClubModal
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const ageScrollRef = useRef<HTMLDivElement>(null);

  // Countdown timer for Curated Spotlight (Hours, Mins, Secs)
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

  // Curated Cheerful Kids Slides
  const heroSlides = [
    {
      id: 'slide-sweatshirt',
      tabLabel: '🎈 Graphic Fleece Hoodies · ₹367',
      kicker: '🧸 SUPER COZY WINTER EDIT',
      title: 'Playful Fleece Graphic Sweatshirts',
      subtitle: '260 GSM cloud-soft combed cotton fleece with cheerful crack-proof art & stretchable snug cuffs built for play!',
      priceTag: '₹367',
      oldPrice: 'MRP ₹1,999',
      discount: '81% OFF · DIRECT MILL',
      clubPrice: '₹349',
      rating: '4.8 ★ · 1,420+ Happy Parents',
      ctaText: 'Grab Deal at ₹367',
      specs: ['☁️ 100% Combed Cotton Fleece', '🧸 Zero-Itch Scratch-Free Interior', '🏭 Tiruppur Mill Direct'],
      action: () => {
        if (featuredProduct) {
          onOpenProductModal(featuredProduct);
        } else {
          onFilterTag('Graphic');
        }
      },
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FFF1F2] via-[#FFE4E6] to-[#FED7AA]',
      accentColor: 'text-[#FF4769]'
    },
    {
      id: 'slide-festive',
      tabLabel: '✨ Festive Twirl Frocks & Kurtas',
      kicker: '🎉 CELEBRATION & TWIRL CAPSULE',
      title: 'Festive Twirl Frocks & Silk Kurtas',
      subtitle: '360° twirl-ready muslin gowns, delicate lace frocks & heritage silk kurta sets with gentle 100% cotton inner lining.',
      priceTag: 'From ₹899',
      oldPrice: 'MRP ₹1,799',
      discount: '50% OFF',
      clubPrice: '₹849',
      rating: '4.9 ★ · 2,100+ Happy Parents',
      ctaText: 'Shop Festive Twirl Sets',
      specs: ['💃 360° Twirl Flare', '✨ Soft Golden Zari Accents', '☁️ Gentle Pure Cotton Lining'],
      action: () => onFilterTag('Festive'),
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FEF3C7] via-[#FDE68A] to-[#FCE7F3]',
      accentColor: 'text-[#D97706]'
    },
    {
      id: 'slide-organic',
      tabLabel: '🍼 Baby Rompers & Cotton Clouds',
      kicker: '🌿 100% GOTS CERTIFIED ORGANIC',
      title: 'Baby Cloud Rompers & Sleepsuits',
      subtitle: 'Dermatologist-tested, zero-scratch tagless rompers, snap suits & gentle bloomers woven specially for tender newborn skin.',
      priceTag: 'Under ₹599',
      oldPrice: 'MRP ₹1,499',
      discount: '60% OFF',
      clubPrice: '₹549',
      rating: '4.9 ★ · 890+ Happy Parents',
      ctaText: 'Explore Baby Cloudwear',
      specs: ['🌿 GOTS Certified 100% Organic', '🍼 Nickel-Free Easy Snaps', '☁️ Breathable & Anti-Allergic'],
      action: () => onFilterTag('Organic'),
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#ECFDF5] via-[#D1FAE5] to-[#E0F2FE]',
      accentColor: 'text-[#059669]'
    },
    {
      id: 'slide-boys',
      tabLabel: '👦 Boys Playground Cargos & Polos',
      kicker: '⚡ PLAYGROUND-READY ACTIVE GEAR',
      title: 'Heavy Twill Cargos & Piqué Polos',
      subtitle: 'Reinforced knee stitches, deep snack & toy pockets, stretchy waistband & heavy 240 GSM combed cotton for non-stop action!',
      priceTag: 'Combos from ₹599',
      oldPrice: 'MRP ₹1,299',
      discount: 'SPECIAL COMBO',
      clubPrice: '₹549',
      rating: '4.8 ★ · 1,150+ Happy Parents',
      ctaText: 'Shop Boys Squad',
      specs: ['🏃 Knee-Patch Reinforced', '🎈 Deep Utility Pockets', '🛡️ Durable Active Wash'],
      action: () => onSelectCategory('boys'),
      image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#EFF6FF] via-[#DBEAFE] to-[#E0E7FF]',
      accentColor: 'text-[#2563EB]'
    },
    {
      id: 'slide-girls',
      tabLabel: '👧 Girls Blossom Muslin Frocks',
      kicker: '🌸 FAIRY BLOSSOM SPRING COLLECTION',
      title: 'Muslin Twirl Frocks & Petal Sets',
      subtitle: 'Featherlight breathable cambric cotton with natural shell button accents & matching free organic hair bow accessory!',
      priceTag: 'Under ₹549',
      oldPrice: 'MRP ₹1,099',
      discount: '50% OFF',
      clubPrice: '₹499',
      rating: '4.9 ★ · 950+ Happy Parents',
      ctaText: 'Shop Girls Blossom',
      specs: ['🌸 Featherlight Cambric Cotton', '🎀 Free Matching Hair Bow', '☀️ Cool Summer Comfort'],
      action: () => onSelectCategory('girls'),
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FDF2F8] via-[#FCE7F3] to-[#FEF3C7]',
      accentColor: 'text-[#DB2777]'
    }
  ];

  // Auto-play carousel
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 7000);
    return () => clearInterval(slideTimer);
  }, [heroSlides.length]);

  const copyCouponCode = () => {
    navigator.clipboard?.writeText('DWL40');
    setIsCopied(true);
    onShowToast('Coupon code DWL40 copied! Festive 40% offer applied.');
    setTimeout(() => setIsCopied(false), 2500);
  };

  const scrollAgeList = (direction: 'left' | 'right') => {
    if (ageScrollRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      ageScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Cheerful Age Selector Avatars
  const ageCategories = [
    {
      id: 'age-0',
      label: '0 - 6 Months',
      sub: '🍼 Newborn Baby',
      size: '2-3Y',
      borderCol: 'border-pink-300 group-hover:border-pink-500',
      image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'age-1',
      label: '6 - 12 Months',
      sub: '👶 Infant Crawlers',
      size: '2-3Y',
      borderCol: 'border-amber-300 group-hover:border-amber-500',
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'age-2',
      label: '1 - 2 Years',
      sub: '🧸 Toddler Sets',
      size: '2-3Y',
      borderCol: 'border-emerald-300 group-hover:border-emerald-500',
      image: 'https://images.unsplash.com/photo-1471286174890-9c112ffca56a?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'age-3',
      label: '2 - 4 Years',
      sub: '🎈 Little Champs',
      size: '2-3Y',
      borderCol: 'border-sky-300 group-hover:border-sky-500',
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'age-4',
      label: '4 - 6 Years',
      sub: '🎒 Junior Squad',
      size: '4-5Y',
      borderCol: 'border-purple-300 group-hover:border-purple-500',
      image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'age-5',
      label: '6 - 9 Years',
      sub: '🚀 Explorers',
      size: '6-7Y',
      borderCol: 'border-orange-300 group-hover:border-orange-500',
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'age-6',
      label: '10 - 14 Years',
      sub: '🛹 Cool Teens',
      size: '10-12Y',
      borderCol: 'border-indigo-300 group-hover:border-indigo-500',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'cat-sweatshirt',
      label: 'Sweatshirts',
      sub: '🎨 Mill Deal ₹367',
      tag: 'Deal',
      borderCol: 'border-rose-300 group-hover:border-rose-500',
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'cat-organic',
      label: '100% Organic',
      sub: '🌿 Pure GOTS',
      tag: 'Organic',
      borderCol: 'border-teal-300 group-hover:border-teal-500',
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=300&auto=format&fit=crop',
    }
  ];

  const currentHero = heroSlides[currentSlide];

  return (
    <div className="w-full space-y-5 sm:space-y-6">
      
      {/* 1. XAPIC CLUB VIP JOYFUL PERKS STRIP */}
      <div className="w-full bg-[#FFF8E7] border-y border-amber-200/80 px-4 sm:px-8 lg:px-12 xl:px-16 py-2.5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[#FFB703] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Crown className="w-4 h-4 fill-white" />
            </span>
            <span className="font-serif font-bold text-amber-950 tracking-wide text-sm flex items-center gap-1.5">
              <span>XAPIC Kids Club VIP</span>
              <span className="text-[10px] bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full font-bold">10% OFF</span>
            </span>
            <span className="text-amber-400 hidden md:inline">·</span>
            <span className="text-amber-900 font-medium hidden sm:inline">
              🚚 Free Express Delivery across India + Extra 10% Savings on every order!
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenClubModal || (() => onShowToast('🌟 XAPIC Kids Club VIP activated! Extra 10% savings applied.'))}
              className="px-4 py-1.5 bg-[#FF4769] hover:bg-[#E02E52] text-white font-bold text-xs rounded-full transition-all shadow-xs active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5 fill-white text-white" />
              <span>Unlock VIP Savings</span>
            </button>
            <span className="text-xs font-sans text-amber-900 hidden md:inline">
              Use Coupon: <strong className="font-mono text-rose-600 bg-white px-2 py-0.5 rounded-md border border-amber-300 font-bold">DWL40</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 2. CHEERFUL CATEGORY TABS */}
      <div className="w-full bg-white/90 border-b border-slate-100 backdrop-blur-md px-4 sm:px-8 lg:px-12 xl:px-16 py-2">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 justify-start md:justify-center">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setCurrentSlide(idx)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs transition-all cursor-pointer font-sans font-bold flex items-center gap-1.5 ${
                currentSlide === idx
                  ? 'bg-[#FF4769] text-white shadow-sm scale-102'
                  : 'bg-slate-100/80 text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 border border-slate-200/50'
              }`}
            >
              <span>{slide.tabLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. HERO VIBRANT KIDS LOOKBOOK BANNER */}
      <div className="relative w-full overflow-hidden group">
        <div 
          className={`w-full transition-all duration-700 bg-gradient-to-r ${currentHero.bgGradient} px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 md:py-14 border-y border-slate-200/60`}
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column Content */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-left z-10">
              
              {/* Kicker & Parent Rating */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] font-sans uppercase font-bold tracking-wider text-rose-600 bg-white/80 px-2.5 py-1 rounded-full border border-rose-200/60 shadow-2xs">
                  {currentHero.kicker}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-sans font-bold text-slate-700 bg-white/80 px-2.5 py-1 rounded-full border border-amber-200/80 shadow-2xs">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{currentHero.rating}</span>
                </span>
              </div>

              {/* Display Headline */}
              <h1 className="font-serif text-3xl sm:text-5xl md:text-5xl lg:text-6xl text-slate-900 font-bold leading-[1.1] tracking-tight">
                {currentHero.title}
              </h1>

              {/* Subtitle */}
              <p className="text-slate-700 text-sm sm:text-base md:text-lg max-w-2xl font-normal leading-relaxed">
                {currentHero.subtitle}
              </p>

              {/* Price & Mill Lockup */}
              <div className="flex flex-wrap items-baseline gap-3.5 pt-1">
                <span className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
                  {currentHero.priceTag}
                </span>
                <span className="font-mono text-base sm:text-lg text-slate-400 line-through">
                  {currentHero.oldPrice}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-white bg-rose-500 px-2.5 py-1 rounded-full shadow-2xs">
                  {currentHero.discount}
                </span>
                
                {/* VIP Club Price Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900">
                  <Crown className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>VIP Club: <strong>{currentHero.clubPrice}</strong></span>
                </div>
              </div>

              {/* Feature Specs */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 font-semibold pt-1">
                {currentHero.specs.map((spec, sIdx) => (
                  <span 
                    key={sIdx}
                    className="bg-white/80 border border-slate-200/60 px-3 py-1 rounded-full shadow-2xs"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              {/* Call to Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  onClick={currentHero.action}
                  className="px-7 py-3.5 bg-[#FF4769] hover:bg-[#E02E52] text-white rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center gap-2.5 cursor-pointer shadow-md hover:shadow-lg active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{currentHero.ctaText}</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>

                <button
                  onClick={() => {
                    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 rounded-full text-xs sm:text-sm font-bold tracking-wide border border-slate-200 shadow-xs hover:border-slate-400 transition-all cursor-pointer"
                >
                  Explore All Kids Wear
                </button>
              </div>

              {/* Reassurance Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium">
                <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Cotton · Scratch-Free Tags
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1.5 text-blue-700 font-semibold">
                  <Truck className="w-4 h-4 text-blue-600" /> Express Dispatch within 24h
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1.5 text-amber-700 font-semibold">
                  <Sparkles className="w-4 h-4 text-amber-500" /> 15-Day Free Doorstep Return
                </span>
              </div>
            </div>

            {/* Right Column Visual Showcase */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-sm sm:max-w-md aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                <img
                  src={currentHero.image}
                  alt={currentHero.title}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-103"
                />

                {/* Cheerful Discount Sticker */}
                <div className="absolute top-4 right-4 bg-[#FF4769] text-white font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 text-xs">
                  <Percent className="w-3.5 h-3.5" />
                  <span>{currentHero.discount}</span>
                </div>

                {/* Floating Bottom Card */}
                <div className="absolute bottom-4 left-4 right-4 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-100 shadow-lg flex items-center justify-between">
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Kid-Approved Comfort</p>
                    <p className="font-serif text-sm font-bold text-slate-900">Pre-Washed Natural Cotton</p>
                  </div>
                  <button
                    onClick={currentHero.action}
                    className="text-xs font-bold text-white bg-[#FF4769] hover:bg-[#E02E52] px-3.5 py-1.5 rounded-full cursor-pointer transition-colors flex items-center gap-1 shadow-xs"
                  >
                    <span>View Deal</span>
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
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-105 cursor-pointer border border-slate-200"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => setCurrentSlide(prev => (prev + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-105 cursor-pointer border border-slate-200"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-8 bg-[#FF4769]' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* 4. CHEERFUL DEAL TICKER & PROMO CODE */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50 via-rose-50 to-orange-50 border border-amber-200/80 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
          
          {/* Deal Countdown Clock */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FF4769] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-serif font-bold text-slate-900 tracking-wide">
                <span>⚡ TODAY'S KIDS FLASH OFFER</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">LIMITED TIME</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 text-xs font-mono font-bold text-slate-800">
                <span className="text-slate-500 font-sans text-xs">Ends in:</span>
                <span className="bg-slate-900 text-white px-2 py-0.5 rounded-md">
                  {String(timeLeft.hours).padStart(2, '0')}h
                </span>
                <span>:</span>
                <span className="bg-slate-900 text-white px-2 py-0.5 rounded-md">
                  {String(timeLeft.minutes).padStart(2, '0')}m
                </span>
                <span>:</span>
                <span className="bg-slate-900 text-white px-2 py-0.5 rounded-md">
                  {String(timeLeft.seconds).padStart(2, '0')}s
                </span>
              </div>
            </div>
          </div>

          {/* Center Deal Spotlight */}
          {featuredProduct && (
            <div 
              onClick={() => onOpenProductModal(featuredProduct)}
              className="flex items-center gap-3.5 bg-white hover:bg-slate-50 px-4 py-2.5 rounded-2xl border border-rose-200 cursor-pointer transition-all hover:border-rose-400 shadow-xs"
            >
              <img 
                src={featuredProduct.image} 
                alt={featuredProduct.title}
                className="w-12 h-14 rounded-xl object-cover border border-slate-200" 
              />
              <div className="text-left text-xs">
                <span className="font-bold text-[#FF4769] uppercase text-[10px] tracking-wider block">
                  🌟 TODAY'S TOP PICK
                </span>
                <span className="font-serif text-sm font-bold text-slate-900 line-clamp-1">{featuredProduct.title}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-serif font-bold text-slate-950 text-base">₹{featuredProduct.price}</span>
                  <span className="line-through font-mono text-xs text-slate-400">₹{featuredProduct.originalPrice}</span>
                  <span className="text-rose-600 font-bold text-xs">(81% Off)</span>
                  <span className="text-amber-800 font-bold text-[10px] bg-amber-100 px-1.5 py-0.5 rounded-full">VIP: ₹349</span>
                </div>
              </div>
            </div>
          )}

          {/* Coupon Code Lockup */}
          <div className="flex items-center gap-2">
            <div className="bg-white border border-amber-200 px-3.5 py-1.5 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <Gift className="w-5 h-5 text-[#FF4769] shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Special Promo:</span>
                <span className="font-mono font-bold text-sm text-slate-900 tracking-wider">DWL40</span>
              </div>
            </div>
            <button
              onClick={copyCouponCode}
              className="px-4 py-2.5 bg-[#FF4769] hover:bg-[#E02E52] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Applied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>

      {/* 5. SHOP BY AGE & SIZING */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200/80">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-slate-900 font-bold">
              Shop by Kids Age & Sizing 🎈
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Find true-to-size, comfy clothes crafted for newborns all the way to 14 years</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollAgeList('left')}
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer shadow-2xs"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollAgeList('right')}
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer shadow-2xs"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Circular Avatars Carousel */}
        <div 
          ref={ageScrollRef}
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto pb-3 pt-1 scrollbar-none"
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
              <div className={`relative w-20 h-20 sm:w-22 sm:h-22 rounded-full p-1 border-2 ${cat.borderCol || 'border-rose-300'} transition-all duration-300 group-hover:scale-108 shadow-sm bg-white`}>
                <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 relative">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
              </div>
              <span className="mt-2 text-xs font-serif font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                {cat.label}
              </span>
              <span className="text-[11px] font-sans font-medium text-slate-500">
                {cat.sub}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 6. CHEERFUL KIDS CAPSULE TILES */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Tile 1: Boys Active Champs */}
          <div 
            onClick={() => {
              onSelectCategory('boys');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="rounded-3xl overflow-hidden p-5 bg-gradient-to-br from-blue-50 to-indigo-50/70 border border-blue-200/80 hover:border-blue-400 transition-all hover:shadow-lg cursor-pointer group text-left flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-blue-600 bg-white/90 px-2 py-0.5 rounded-full border border-blue-200 inline-block">
                👦 BOYS SQUAD
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-2 group-hover:text-blue-600 transition-colors">
                Active Champs
              </h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-1">Twill cargos, polos & tees</p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-blue-200/50">
              <span className="text-xs font-sans font-bold text-blue-700 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Explore Boys &rarr;
              </span>
              <div className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-white shadow-2xs shrink-0">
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
            className="rounded-3xl overflow-hidden p-5 bg-gradient-to-br from-pink-50 to-rose-50/70 border border-pink-200/80 hover:border-pink-400 transition-all hover:shadow-lg cursor-pointer group text-left flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-pink-600 bg-white/90 px-2 py-0.5 rounded-full border border-pink-200 inline-block">
                👧 GIRLS WONDERLAND
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-2 group-hover:text-pink-600 transition-colors">
                Twirl & Blossom
              </h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-1">Muslin frocks, lace & florals</p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-pink-200/50">
              <span className="text-xs font-sans font-bold text-pink-700 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Explore Girls &rarr;
              </span>
              <div className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-white shadow-2xs shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=200&auto=format&fit=crop" 
                  alt="Girls" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>

          {/* Tile 3: Sweatshirt Special ₹367 */}
          <div 
            onClick={() => {
              if (featuredProduct) {
                onOpenProductModal(featuredProduct);
              } else {
                onFilterTag('Graphic');
              }
            }}
            className="rounded-3xl overflow-hidden p-5 bg-gradient-to-br from-amber-50 to-orange-50/70 border border-amber-200/80 hover:border-amber-400 transition-all hover:shadow-lg cursor-pointer group text-left flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-700 bg-white/90 px-2 py-0.5 rounded-full border border-amber-200 inline-block">
                🎨 SPECIAL DEAL ₹367
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-2 group-hover:text-amber-700 transition-colors">
                Fleece Sweatshirts
              </h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-1">260 GSM fleece & street art</p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-amber-200/50">
              <span className="text-xs font-sans font-bold text-amber-800 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Claim ₹367 &rarr;
              </span>
              <div className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-white shadow-2xs shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=200&auto=format&fit=crop" 
                  alt="Sweatshirt" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>

          {/* Tile 4: 100% GOTS Organic Cotton */}
          <div 
            onClick={() => {
              onFilterTag('Organic');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="rounded-3xl overflow-hidden p-5 bg-gradient-to-br from-emerald-50 to-teal-50/70 border border-emerald-200/80 hover:border-emerald-400 transition-all hover:shadow-lg cursor-pointer group text-left flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-emerald-700 bg-white/90 px-2 py-0.5 rounded-full border border-emerald-200 inline-block">
                🌿 100% GOTS ORGANIC
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-2 group-hover:text-emerald-700 transition-colors">
                Cotton Clouds
              </h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-1">Zero-chemical ultra-soft wear</p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-emerald-200/50">
              <span className="text-xs font-sans font-bold text-emerald-800 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Shop Organic &rarr;
              </span>
              <div className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-white shadow-2xs shrink-0">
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
