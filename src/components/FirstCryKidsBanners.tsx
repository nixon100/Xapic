import React, { useState, useEffect, useRef } from 'react';
import { 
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
  Star,
  Crown,
  Percent,
  Sparkles,
  HeartHandshake,
  Truck
} from 'lucide-react';
import { Product } from '../types';

interface FirstCryKidsBannersProps {
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSize: (size: string) => void;
  onFilterTag: (tag: string) => void;
  onOpenProductModal: (product: Product) => void;
  featuredProduct?: Product;
  onShowToast: (msg: string, isSuccess?: boolean) => void;
  onOpenClubModal?: () => void;
}

export const FirstCryKidsBanners: React.FC<FirstCryKidsBannersProps> = ({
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

  // Countdown timer for FirstCry Deal of the Day (Hours, Mins, Secs)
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

  // 5 FirstCry Signature Banners
  const heroSlides = [
    {
      id: 'slide-sweatshirt',
      tabLabel: '🧸 Sweatshirt Deal ₹367',
      badge: '🔥 FIRSTCRY SPECIAL SPOTLIGHT DEAL',
      title: 'FLYIND GRAPHIC FLEECE SWEATSHIRTS',
      subtitle: '260 GSM combed cotton fleece with crack-proof graphic art & warm ribbed cuffs',
      priceTag: '₹367',
      oldPrice: 'MRP ₹1,999',
      discount: '81% OFF',
      clubPrice: '₹349',
      rating: '4.8 ★ (1,420+ Ratings)',
      ctaText: 'Grab Deal at ₹367',
      stickers: [
        { text: '🧸 Super Soft Fleece', color: 'bg-[#FF5B37] text-white' },
        { text: '👑 Club Price: ₹349', color: 'bg-[#FFF3D6] text-[#B45309] font-bold border border-[#FDE68A]' },
        { text: '⚡ 81% OFF Mega Saver', color: 'bg-[#FFD200] text-stone-900 font-extrabold' }
      ],
      action: () => {
        if (featuredProduct) {
          onOpenProductModal(featuredProduct);
        } else {
          onFilterTag('Graphic');
        }
      },
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FFF8E7] via-[#FFF1E6] to-[#FFEBE6]',
      accentColor: 'text-[#FF5B37]',
      buttonBg: 'bg-[#FF5B37] hover:bg-[#E04826] shadow-[#FF5B37]/25'
    },
    {
      id: 'slide-organic',
      tabLabel: '🍼 Baby & 100% Organic',
      badge: '🌱 100% GOTS CERTIFIED ORGANIC COTTON',
      title: 'TIRUPPUR BABY CLOUD ESSENTIALS',
      subtitle: 'Zero-itch tagless rompers, camp collar tees & breezy linen shorts for delicate skin',
      priceTag: 'Under ₹599',
      oldPrice: 'MRP ₹1,499',
      discount: '60% OFF',
      clubPrice: '₹549',
      rating: '4.9 ★ (890+ Ratings)',
      ctaText: 'Shop Baby & Organic',
      stickers: [
        { text: '☁️ Zero-Scratch Tagless', color: 'bg-emerald-600 text-white' },
        { text: '👑 Club Price: ₹549', color: 'bg-[#FFF3D6] text-[#B45309] font-bold border border-[#FDE68A]' },
        { text: '👶 Dermatologically Safe', color: 'bg-white text-stone-800 border border-stone-200 shadow-2xs' }
      ],
      action: () => onFilterTag('Organic'),
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#EBFBF3] via-[#F0FDF4] to-[#EBF5FB]',
      accentColor: 'text-emerald-700',
      buttonBg: 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-200'
    },
    {
      id: 'slide-festive',
      tabLabel: '👑 Festive Twirl & Kurtas',
      badge: '✨ DIWALI & WEDDING DHAMAKA',
      title: 'ROYAL TWIRL FROCKS & SILK KURTAS',
      subtitle: 'Hand-smocked muslin dresses, broderie lace frocks & heritage mandarin collar kurta sets',
      priceTag: 'From ₹899',
      oldPrice: 'MRP ₹1,799',
      discount: '50% OFF',
      clubPrice: '₹849',
      rating: '4.9 ★ (2,100+ Twirls)',
      ctaText: 'Shop Festive Ready',
      stickers: [
        { text: '👑 360° Twirl Flare', color: 'bg-purple-600 text-white' },
        { text: '👑 Club Price: ₹849', color: 'bg-[#FFF3D6] text-[#B45309] font-bold border border-[#FDE68A]' },
        { text: '🪡 Pure Zari Handwork', color: 'bg-[#FFD200] text-stone-900 font-bold' }
      ],
      action: () => onFilterTag('Festive'),
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FDF4FF] via-[#FAF5FF] to-[#FFF1F2]',
      accentColor: 'text-purple-700',
      buttonBg: 'bg-purple-700 hover:bg-purple-800 shadow-purple-200'
    },
    {
      id: 'slide-boys',
      tabLabel: '🚀 Boys Urban Streetwear',
      badge: '🚀 SUPERSTAR BOYS CASUALS',
      title: 'COOL HOODIES, POLOS & PLAY CARGOS',
      subtitle: 'Reinforced knee stitches, deep utility pockets & 240 GSM heavy twill built for unhindered play',
      priceTag: 'Combos from ₹599',
      oldPrice: 'MRP ₹1,299',
      discount: 'BUY 2 SAVE 15%',
      clubPrice: '₹549',
      rating: '4.8 ★ (1,150+ Ratings)',
      ctaText: 'Shop Boys Collection',
      stickers: [
        { text: '🛹 Skater Approved', color: 'bg-blue-600 text-white' },
        { text: '👑 Club Price: ₹549', color: 'bg-[#FFF3D6] text-[#B45309] font-bold border border-[#FDE68A]' },
        { text: '🚀 Heavy-Duty Cotton', color: 'bg-white text-stone-800 border border-stone-200 shadow-2xs' }
      ],
      action: () => onSelectCategory('boys'),
      image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#EFF6FF] via-[#F0F9FF] to-[#ECFEFF]',
      accentColor: 'text-blue-700',
      buttonBg: 'bg-blue-700 hover:bg-blue-800 shadow-blue-200'
    },
    {
      id: 'slide-girls',
      tabLabel: '🌸 Girls Blossom Frocks',
      badge: '🌸 FAIRY DREAMS & FLORAL CAPSULES',
      title: 'MUSLIN SUNDRESSES & BLOSSOM SETS',
      subtitle: 'Featherlight breathable cambric cotton with wooden button accents & matching hair accessories',
      priceTag: 'Under ₹549',
      oldPrice: 'MRP ₹1,099',
      discount: 'FLAT 50% OFF',
      clubPrice: '₹499',
      rating: '4.9 ★ (950+ Ratings)',
      ctaText: 'Shop Girls Blossom',
      stickers: [
        { text: '🦄 Fairy Pastel Magic', color: 'bg-rose-500 text-white' },
        { text: '👑 Club Price: ₹499', color: 'bg-[#FFF3D6] text-[#B45309] font-bold border border-[#FDE68A]' },
        { text: '🎀 Free Matching Hairbow', color: 'bg-[#FFD200] text-stone-900 font-bold' }
      ],
      action: () => onSelectCategory('girls'),
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=1200&auto=format&fit=crop',
      bgGradient: 'from-[#FFF7ED] via-[#FEF2F2] to-[#FEF9C3]',
      accentColor: 'text-amber-800',
      buttonBg: 'bg-[#FF5B37] hover:bg-[#E04826] shadow-[#FF5B37]/25'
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
    navigator.clipboard?.writeText('FIRSTCRY10');
    setIsCopied(true);
    onShowToast('Coupon code FIRSTCRY10 copied! Extra 10% Off applied.');
    setTimeout(() => setIsCopied(false), 2500);
  };

  const scrollAgeList = (direction: 'left' | 'right') => {
    if (ageScrollRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      ageScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // FirstCry "Shop By Age" Circular Avatars
  const ageCategories = [
    {
      id: 'age-0',
      emoji: '🍼',
      label: '0 - 6 Months',
      sub: 'Newborn Baby',
      size: '2-3Y',
      image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-amber-400 via-yellow-400 to-orange-400'
    },
    {
      id: 'age-1',
      emoji: '👶',
      label: '6 - 12 Months',
      sub: 'Infant Clothes',
      size: '2-3Y',
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-orange-400 via-rose-400 to-pink-400'
    },
    {
      id: 'age-2',
      emoji: '🧸',
      label: '1 - 2 Years',
      sub: 'Toddler Sets',
      size: '2-3Y',
      image: 'https://images.unsplash.com/photo-1471286174890-9c112ffca56a?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-yellow-400 via-amber-400 to-emerald-400'
    },
    {
      id: 'age-3',
      emoji: '🚀',
      label: '2 - 4 Years',
      sub: 'Little Champs',
      size: '2-3Y',
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-blue-400 via-sky-400 to-indigo-400'
    },
    {
      id: 'age-4',
      emoji: '🛹',
      label: '4 - 6 Years',
      sub: 'Junior Squad',
      size: '4-5Y',
      image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-emerald-400 via-teal-400 to-cyan-400'
    },
    {
      id: 'age-5',
      emoji: '✨',
      label: '6 - 9 Years',
      sub: 'Explorers',
      size: '6-7Y',
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-purple-400 via-pink-400 to-rose-400'
    },
    {
      id: 'age-6',
      emoji: '👑',
      label: '10 - 14 Years',
      sub: 'Cool Teens',
      size: '10-12Y',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-indigo-400 via-blue-500 to-sky-400'
    },
    {
      id: 'cat-sweatshirt',
      emoji: '🔥',
      label: 'Sweatshirts',
      sub: 'Deal ₹367',
      tag: 'Deal',
      image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-red-500 via-orange-500 to-amber-500'
    },
    {
      id: 'cat-organic',
      emoji: '🌱',
      label: '100% Organic',
      sub: 'GOTS Cotton',
      tag: 'Organic',
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=300&auto=format&fit=crop',
      ringColor: 'from-teal-400 via-emerald-400 to-green-500'
    }
  ];

  const currentHero = heroSlides[currentSlide];

  return (
    <div className="w-full space-y-5 sm:space-y-7">
      
      {/* ========================================================
          1. FIRSTCRY CLUB VIP MEMBERSHIP HIGHLIGHT STRIP
          ======================================================== */}
      <div className="w-full bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FFFBEB] border-y border-[#FDE68A] px-4 sm:px-8 lg:px-12 xl:px-16 py-2">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#B45309] text-white flex items-center justify-center shrink-0">
              <Crown className="w-3.5 h-3.5 fill-current" />
            </span>
            <span className="font-bold text-[#92400E]">
              FIRSTCRY CLUB VIP:
            </span>
            <span className="text-stone-800">
              Save extra 5-10% on every garment + FREE express delivery on all orders!
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenClubModal || (() => onShowToast('FirstCry Club Membership active! Extra 10% coupon applied.'))}
              className="px-3 py-1 bg-[#D97706] hover:bg-[#B45309] text-white font-extrabold text-[11px] rounded-full uppercase tracking-wider transition-colors shadow-2xs cursor-pointer flex items-center gap-1"
            >
              <Crown className="w-3 h-3" />
              <span>Explore Club Perks</span>
            </button>
            <span className="text-[11px] font-mono text-stone-600 hidden md:inline">
              Use Coupon: <strong className="text-stone-900 bg-white px-1.5 py-0.5 rounded border border-amber-300">FIRSTCRY10</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. FIRSTCRY QUICK CATEGORY PILLS STRIP
          ======================================================== */}
      <div className="w-full bg-white/95 border-b border-stone-200/90 backdrop-blur-md px-4 sm:px-8 lg:px-12 xl:px-16 py-2">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 justify-start md:justify-center">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setCurrentSlide(idx)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
                currentSlide === idx
                  ? 'bg-[#FF5B37] text-white shadow-sm font-bold scale-102'
                  : 'bg-[#FFF9EB] text-stone-700 hover:bg-[#FFEFC7] hover:text-stone-900 border border-amber-200/60'
              }`}
            >
              <span>{slide.tabLabel}</span>
              {currentSlide === idx && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFD200] animate-ping ml-1" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================
          3. FIRSTCRY TRUE EDGE-TO-EDGE HERO PROMOTIONAL BANNER
          ======================================================== */}
      <div className="relative w-full overflow-hidden group shadow-2xs">
        <div 
          className={`w-full transition-all duration-700 bg-gradient-to-r ${currentHero.bgGradient} px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 md:py-16`}
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column Content */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-left z-10">
              
              {/* Badge & Rating */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-xs font-extrabold uppercase tracking-wider text-[#FF5B37] shadow-2xs border border-orange-200">
                  <Flame className="w-3.5 h-3.5 fill-[#FF5B37] animate-bounce" />
                  <span>{currentHero.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 text-[11px] font-semibold text-stone-700 border border-stone-200/60">
                  <Star className="w-3 h-3 text-[#FFD200] fill-[#FFD200]" />
                  <span>{currentHero.rating}</span>
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-sans text-3xl sm:text-5xl md:text-6xl text-stone-950 font-black leading-[1.08] tracking-tight">
                {currentHero.title}
              </h1>

              {/* Subtitle */}
              <p className="text-stone-700 text-sm sm:text-base md:text-lg max-w-2xl font-medium leading-relaxed">
                {currentHero.subtitle}
              </p>

              {/* Price & FirstCry Club Spotlight */}
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="font-mono text-3xl sm:text-4xl font-extrabold text-stone-950">
                  {currentHero.priceTag}
                </span>
                <span className="font-mono text-base sm:text-lg text-stone-400 line-through">
                  {currentHero.oldPrice}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#FF5B37] text-white font-extrabold text-xs uppercase tracking-wider shadow-2xs">
                  {currentHero.discount}
                </span>
                
                {/* FirstCry Club Price Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFF3D6] border border-[#FDE68A] text-xs font-bold text-[#B45309] shadow-2xs">
                  <Crown className="w-3.5 h-3.5 fill-current" />
                  <span>Club Price: <strong>{currentHero.clubPrice}</strong></span>
                </div>
              </div>

              {/* Value Stickers */}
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

              {/* Call to Action Buttons */}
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
                  className="px-6 py-3.5 bg-white hover:bg-stone-50 text-stone-900 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider border-2 border-stone-300 hover:border-stone-900 transition-all shadow-2xs cursor-pointer"
                >
                  Browse All Categories
                </button>
              </div>

              {/* FirstCry Trust Row */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-stone-600 font-medium">
                <span className="flex items-center gap-1.5 text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Cotton Mill Direct
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1.5 text-amber-800">
                  <Truck className="w-4 h-4 text-[#FF5B37]" /> Free Express Dispatch
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1.5 text-purple-800">
                  <Sparkles className="w-4 h-4 text-purple-600" /> 15-Day Easy Doorstep Returns
                </span>
              </div>
            </div>

            {/* Right Column Visual Showcase */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md aspect-[4/4] sm:aspect-[4/4] rounded-3xl overflow-hidden shadow-2xl border-4 border-white group-hover:scale-101 transition-transform duration-500 bg-white">
                <img
                  src={currentHero.image}
                  alt={currentHero.title}
                  className="w-full h-full object-cover object-top"
                />

                {/* Floating Discount Tag */}
                <div className="absolute top-4 right-4 bg-[#FFD200] text-stone-950 font-black px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5 text-xs">
                  <Percent className="w-3.5 h-3.5" />
                  <span>{currentHero.discount}</span>
                </div>

                {/* Floating Bottom Card */}
                <div className="absolute bottom-4 left-4 right-4 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl border border-stone-200/80 shadow-lg flex items-center justify-between">
                  <div className="text-left">
                    <p className="text-[10px] uppercase font-bold text-[#FF5B37]">FirstCry Quality Assured</p>
                    <p className="text-xs font-black text-stone-900">Pre-Shrunk Bio-Washed Cotton</p>
                  </div>
                  <button
                    onClick={currentHero.action}
                    className="text-xs font-bold text-white bg-[#FF5B37] hover:bg-[#E04826] px-3.5 py-1.5 rounded-xl cursor-pointer shadow-xs transition-colors flex items-center gap-1"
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

        {/* Slide Indicators */}
        <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-8 bg-[#FF5B37]' : 'w-2 bg-stone-300 hover:bg-stone-500'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* ========================================================
          4. FIRSTCRY DEAL OF THE DAY TICKER & COUPON RIBBON
          ======================================================== */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FFF3D6] via-[#FFE8D6] to-[#FFEBE6] border-2 border-[#FFD200] rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
          
          {/* Deal Countdown Clock */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFD200] text-stone-950 flex items-center justify-center shadow-xs shrink-0">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-stone-950 uppercase tracking-wide">
                <span>FirstCry Deal of the Day</span>
                <span className="px-1.5 py-0.5 rounded bg-[#FF5B37] text-white text-[10px] animate-pulse">LIVE NOW</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-xs font-mono text-stone-800">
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

          {/* Center Deal Spotlight: FLYIND Sweatshirt Special @ ₹367 */}
          {featuredProduct && (
            <div 
              onClick={() => onOpenProductModal(featuredProduct)}
              className="flex items-center gap-3 bg-white hover:bg-[#FFFDF8] px-4 py-2 rounded-xl border border-amber-300 shadow-2xs cursor-pointer transition-all hover:scale-102"
            >
              <img 
                src={featuredProduct.image} 
                alt={featuredProduct.title}
                className="w-12 h-12 rounded-lg object-cover border border-stone-200" 
              />
              <div className="text-left text-xs">
                <span className="font-extrabold text-[#FF5B37] uppercase text-[10px] flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-current" />
                  <span>FIRSTCRY MEGA TOP SELLER</span>
                </span>
                <span className="font-bold text-stone-900 line-clamp-1">{featuredProduct.title}</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono font-extrabold text-stone-900">₹{featuredProduct.price}</span>
                  <span className="line-through font-mono text-[11px] text-stone-400">₹{featuredProduct.originalPrice}</span>
                  <span className="text-emerald-700 font-extrabold text-[11px] bg-emerald-50 px-1 rounded">(81% OFF)</span>
                  <span className="text-[#B45309] font-bold text-[10px] bg-[#FEF3C7] px-1 rounded">Club: ₹349</span>
                </div>
              </div>
            </div>
          )}

          {/* Coupon Code Pill */}
          <div className="flex items-center gap-2">
            <div className="bg-white border-2 border-dashed border-[#FF5B37] px-3.5 py-1.5 rounded-xl flex items-center gap-2 shadow-2xs">
              <Gift className="w-4 h-4 text-[#FF5B37] shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-stone-500 font-bold block uppercase">Extra 10% Coupon:</span>
                <span className="font-mono font-extrabold text-xs text-[#FF5B37] tracking-wider">FIRSTCRY10</span>
              </div>
            </div>
            <button
              onClick={copyCouponCode}
              className="px-4 py-2 bg-[#FF5B37] hover:bg-[#E04826] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-xs"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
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
          5. FIRSTCRY "SHOP BY AGE & CATEGORIES" CIRCULAR CAROUSEL
          ======================================================== */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
              <span>EXPLORE BY AGE & CATEGORIES</span>
              <span className="text-xs font-bold text-[#FF5B37] bg-orange-50 px-2.5 py-0.5 rounded-full font-sans border border-orange-200">
                FirstCry Precision Sizing
              </span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">Quickly find the perfect fit for newborn babies up to 14 years</p>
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

        {/* Circular Avatars Carousel */}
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
              <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-gradient-to-tr ${cat.ringColor} shadow-sm transition-all duration-300 group-hover:scale-108 group-hover:shadow-md`}>
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-white bg-white relative">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-1 right-1 text-xs bg-white/95 rounded-full w-5 h-5 flex items-center justify-center shadow-xs">
                    {cat.emoji}
                  </div>
                </div>
              </div>
              <span className="mt-2 text-xs font-bold text-stone-900 group-hover:text-[#FF5B37] transition-colors">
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
          6. FIRSTCRY CURATED BOUTIQUES & CATEGORY TILES
          ======================================================== */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          
          {/* Tile 1: Boys Active Champs */}
          <div 
            onClick={() => {
              onSelectCategory('boys');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] border-2 border-blue-200 hover:border-blue-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-800 bg-white px-2.5 py-1 rounded-md shadow-2xs">
              🚀 Boys Boutique
            </span>
            <h3 className="font-sans text-lg sm:text-2xl font-black text-stone-900 mt-2.5 group-hover:text-blue-700 transition-colors">
              Active Champs
            </h3>
            <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">Cuban shirts, cargos & graphic tees</p>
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
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] border-2 border-pink-200 hover:border-pink-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-800 bg-white px-2.5 py-1 rounded-md shadow-2xs">
              🌸 Girls Boutique
            </span>
            <h3 className="font-sans text-lg sm:text-2xl font-black text-stone-900 mt-2.5 group-hover:text-rose-700 transition-colors">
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
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] border-2 border-[#FFD200] hover:border-amber-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 bg-white px-2.5 py-1 rounded-md shadow-2xs">
              🔥 Special ₹367 Deal
            </span>
            <h3 className="font-sans text-lg sm:text-2xl font-black text-stone-900 mt-2.5 group-hover:text-amber-800 transition-colors">
              Warm Sweatshirts
            </h3>
            <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">260 GSM Fleece & Street Prints</p>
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
            className="relative rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] border-2 border-emerald-200 hover:border-emerald-400 transition-all hover:shadow-lg cursor-pointer group text-left"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-white px-2.5 py-1 rounded-md shadow-2xs">
              🌱 GOTS Certified
            </span>
            <h3 className="font-sans text-lg sm:text-2xl font-black text-stone-900 mt-2.5 group-hover:text-emerald-800 transition-colors">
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
