import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types';
import heroMainImg from '../assets/images/editorial_hero_main_1797437578976.jpg';
import lookbookSpreadImg from '../assets/images/editorial_lookbook_spread_1797437580759.jpg';
import atelierLoomImg from '../assets/images/editorial_atelier_loom_1797437577009.jpg';
import heroDetailImg from '../assets/images/editorial_hero_detail_1797437577871.jpg';

interface XapicOffersBannersProps {
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSubcategory?: (subcategory: string) => void;
  onSelectSize?: (size: string) => void;
  onFilterTag: (tag: string) => void;
  onOpenProductModal: (product: Product) => void;
  featuredProduct?: Product;
  onShowToast?: (msg: string, isSuccess?: boolean) => void;
  onOpenClubModal?: () => void;
}

export const XapicOffersBanners: React.FC<XapicOffersBannersProps> = ({
  onSelectCategory,
  onSelectSubcategory,
  featuredProduct,
  onOpenProductModal,
  onOpenClubModal,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRoute = (category: 'all' | 'boys' | 'girls', subcategory = 'all') => {
    onSelectCategory(category);
    if (onSelectSubcategory) {
      onSelectSubcategory(subcategory);
    }
    scrollToSection('catalogSection');
  };

  const slides = [
    {
      id: 'xapic-seasonal',
      kicker: 'Tiruppur Pure Cotton · 220 GSM',
      headline: 'XAPIC',
      subheadline: 'Kids Editorial Capsule',
      ctaLabel: 'Explore Collection',
      secondaryLabel: 'Featured Piece',
      bgClass: 'redo-gradient-hero',
      image: heroMainImg,
      alt: 'XAPIC Kids Seasonal Cotton Collection',
      onPrimary: () => handleRoute('all', 'all'),
      onSecondary: () => {
        if (featuredProduct) onOpenProductModal(featuredProduct);
        else scrollToSection('catalogSection');
      },
    },
    {
      id: 'girls-edit',
      kicker: 'Girls Studio Edit · Bio-Washed',
      headline: 'MOVE',
      subheadline: 'Shorts, Tees & Active Bracers',
      ctaLabel: 'Shop Girls Edit',
      secondaryLabel: 'Cotton Shorts',
      bgClass: 'redo-gradient-sky',
      image: lookbookSpreadImg,
      alt: 'XAPIC Girls Cotton Collection',
      onPrimary: () => handleRoute('girls', 'all'),
      onSecondary: () => handleRoute('girls', 'shorts'),
    },
    {
      id: 'club-pass',
      kicker: 'Direct Loom Pricing · Code DWL40',
      headline: '15% OFF',
      subheadline: 'Express Pan-India Dispatch',
      ctaLabel: 'Unlock Club Pass',
      secondaryLabel: 'View Launch Film',
      bgClass: 'redo-gradient-sunset',
      image: atelierLoomImg,
      alt: 'XAPIC Tiruppur Textile Studio',
      onPrimary: () => (onOpenClubModal ? onOpenClubModal() : scrollToSection('catalogSection')),
      onSecondary: () => scrollToSection('launchFilmSection'),
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const categoryLinks = [
    {
      label: 'All New In',
      sub: 'Full Capsule',
      image: heroMainImg,
      action: () => handleRoute('all', 'all'),
    },
    {
      label: 'Girls Shorts',
      sub: 'Combed Cotton',
      image: '/products/shorts-maroon/photo-1.jpg',
      action: () => handleRoute('girls', 'shorts'),
    },
    {
      label: 'Cotton Tees',
      sub: '220 GSM Knit',
      image: '/products/tshirts-blue/photo-1.jpg',
      action: () => handleRoute('girls', 'tshirts'),
    },
    {
      label: 'Sport Bracers',
      sub: 'Active Fit',
      image: '/products/sportswear-mauve/photo-1.jpg',
      action: () => handleRoute('girls', 'sportswear'),
    },
    {
      label: 'Boys Wear',
      sub: 'Shirts & Tees',
      image: heroDetailImg,
      action: () => handleRoute('boys', 'all'),
    },
    {
      label: 'White Classics',
      sub: 'Everyday Soft',
      image: '/products/tshirts-white/photo-1.jpg',
      action: () => handleRoute('girls', 'tshirts'),
    },
  ];

  const contentsIndex = [
    { num: '01', label: 'Collection', action: () => scrollToSection('catalogSection') },
    { num: '02', label: 'Fabric & Promise', action: () => scrollToSection('promiseSection') },
    { num: '03', label: 'Color Palette', action: () => scrollToSection('colorPaletteSection') },
    { num: '04', label: 'Launch Film', action: () => scrollToSection('launchFilmSection') },
    { num: '05', label: 'Tiruppur Atelier', action: () => scrollToSection('craftSection') },
  ];

  const current = slides[activeSlide];

  return (
    <div className="w-full bg-white text-black">
      {/* =====================================================================
          1. FULL-BLEED ATMOSPHERIC GRADIENT HERO (SWISS EDITORIAL STYLE)
          ===================================================================== */}
      <section className={`relative w-full overflow-hidden ${current.bgClass} transition-all duration-700`}>
        <div className="relative min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] px-6 sm:px-10 lg:px-14 py-10 sm:py-14 flex flex-col justify-between">
          {/* Subtle top index bar */}
          <div className="flex items-center justify-between text-white/90 text-[11px] font-medium uppercase tracking-[0.18em]">
            <span>{current.kicker}</span>
            <span className="tabular-nums">0{activeSlide + 1} / 0{slides.length}</span>
          </div>

          {/* Centered Bold Wordmark + Crisp Inset Studio Photo */}
          <div className="my-auto py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-4">
                <svg
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                  className="w-10 h-10 sm:w-14 sm:h-14 text-white shrink-0"
                >
                  <path
                    d="M27 12H13C9.686 12 7 14.686 7 18C7 21.314 9.686 24 13 24H25M22 7L27 12L22 17"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="square"
                  />
                </svg>
                <h1 className="editorial-display text-6xl sm:text-8xl lg:text-[6.5rem] text-white leading-none">
                  {current.headline}
                </h1>
              </div>
              <p className="text-lg sm:text-2xl text-white/95 font-normal tracking-tight">
                {current.subheadline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={current.onPrimary}
                  className="inline-flex items-center gap-2.5 bg-black text-white hover:bg-[#1E3D59] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <span>{current.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={current.onSecondary}
                  className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-black px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <span>{current.secondaryLabel}</span>
                </button>
              </div>
            </div>

            {/* Clean unframed campaign thumbnail on desktop */}
            <div className="hidden md:block w-52 lg:w-64 aspect-[4/5] bg-white/20 p-1.5 backdrop-blur-xs shrink-0">
              <img
                key={current.id}
                src={current.image}
                alt={current.alt}
                referrerPolicy="no-referrer"
                fetchPriority="high"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          {/* Minimal bottom carousel controls */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 transition-all cursor-pointer ${
                    activeSlide === idx ? 'w-10 bg-white' : 'w-3 bg-white/45 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
                aria-label="Previous slide"
                className="w-8 h-8 border border-white/40 text-white hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                aria-label="Next slide"
                className="w-8 h-8 border border-white/40 text-white hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SWISS 2-COLUMN EDITORIAL INTRO & NUMBERED CONTENTS INDEX
          ===================================================================== */}
      <section className="px-6 sm:px-10 lg:px-14 py-12 sm:py-16 border-b border-[#E5E5E5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-12 border-b border-[#E5E5E5]">
          <div className="lg:col-span-5">
            <h2 className="editorial-display text-4xl sm:text-5xl lg:text-[3.5rem] text-black">
              Kids Apparel
              <br />
              Storefront
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-4 text-sm sm:text-[15px] text-[#5A5A5A] leading-relaxed max-w-2xl">
            <p className="text-black font-medium">
              This storefront defines the XAPIC visual standard—pure 220 GSM combed-cotton garments
              knitted at our Kangeyam Road looms in Tiruppur for kids aged 2 to 12 years.
            </p>
            <p>
              Built for clarity, breathable stretch, and enduring drape across school mornings and
              active play, every silhouette ships directly from our atelier with effortless 15-day
              exchange support and transparent direct-loom pricing.
            </p>
          </div>
        </div>

        {/* Contents Split Row (Exact Reference Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 pt-8 pb-12 border-b border-[#E5E5E5]">
          <div className="lg:col-span-5">
            <span className="text-base font-medium text-black">Contents</span>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
            {contentsIndex.map((item) => (
              <button
                key={item.num}
                onClick={item.action}
                className="flex items-baseline gap-3 text-left group cursor-pointer py-0.5"
              >
                <span className="text-sm font-medium text-[#FD4900] tabular-nums">{item.num}</span>
                <span className="text-base sm:text-lg font-medium text-black group-hover:text-[#FD4900] transition-colors">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Photo Links Row (Clean Architectural Square Category Tiles) */}
        <div className="pt-10">
          <div className="flex items-center justify-between mb-5">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#5A5A5A]">
              Quick Category Links
            </span>
            <button
              onClick={() => handleRoute('all', 'all')}
              className="editorial-link text-xs font-semibold text-black hover:text-[#FD4900] transition-colors cursor-pointer"
            >
              View All Styles
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoryLinks.map((tile) => (
              <button
                key={tile.label}
                onClick={tile.action}
                className="group text-left cursor-pointer"
              >
                <div className="w-full aspect-square bg-[#F4F4F4] overflow-hidden border border-[#E5E5E5] group-hover:border-black transition-colors mb-2">
                  <img
                    src={tile.image}
                    alt={tile.label}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <span className="block text-xs font-semibold text-black group-hover:text-[#FD4900] underline underline-offset-4 decoration-[#E5E5E5] group-hover:decoration-[#FD4900] transition-colors">
                  {tile.label}
                </span>
                <span className="block text-[11px] text-[#5A5A5A] mt-0.5">{tile.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
