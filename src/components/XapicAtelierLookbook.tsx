import React from 'react';
import { ArrowRight } from 'lucide-react';
import atelierLoomImg from '../assets/images/editorial_atelier_loom_1797437577009.jpg';
import heroKidsImg from '../assets/images/editorial_hero_main_1797437578976.jpg';
import lookbookSpreadImg from '../assets/images/editorial_lookbook_spread_1797437580759.jpg';
import heroDetailImg from '../assets/images/editorial_hero_detail_1797437577871.jpg';
import { XapicLaunchFilmShowcase } from './XapicLaunchFilmShowcase';

interface XapicAtelierLookbookProps {
  onOpenClubModal: () => void;
  onExploreCollection: () => void;
  isClubMember: boolean;
}

export const XapicAtelierLookbook: React.FC<XapicAtelierLookbookProps> = ({
  onOpenClubModal,
  onExploreCollection,
  isClubMember,
}) => {
  const promises = [
    {
      title: '220 GSM Combed Cotton',
      sub: 'Bio-Washed Comfort',
      desc: 'Long-staple yarn knitted directly at our Tiruppur facility with natural enzyme finishes for breathable softness.',
    },
    {
      title: 'Express Pan-India Dispatch',
      sub: 'Free Above ₹999',
      desc: 'Fast, tracked courier dispatch covering 19,000+ Indian PIN codes directly from Tiruppur looms.',
    },
    {
      title: '15-Day Easy Exchange',
      sub: 'Hassle-Free Size Swaps',
      desc: 'Complimentary doorstep size exchanges so growing kids always have an effortless everyday fit.',
    },
    {
      title: 'Direct Loom Pricing',
      sub: 'Zero Retail Markups',
      desc: 'Flagship fabric durability offered straight from our knitwear studio without traditional retail intermediaries.',
    },
  ];

  const primarySwatches = [
    { name: 'Amber', hex: '#FA9819' },
    { name: 'Mist Blue', hex: '#B5C8D7' },
    { name: 'Pure White', hex: '#FFFFFF', border: true },
    { name: 'Baby Blue', hex: '#CEE6F3' },
  ];

  const secondarySwatches = [
    { name: 'Deep Navy', hex: '#1E3D59' },
    { name: 'Cerulean', hex: '#4B77A8' },
    { name: 'Sky Tint', hex: '#D2E5F7' },
    { name: 'Off Blue', hex: '#E9ECEF' },
    { name: 'Vermilion', hex: '#FD4900' },
    { name: 'Obsidian', hex: '#000000' },
    { name: 'Slate', hex: '#5A5A5A' },
    { name: 'Stone', hex: '#C7C5C5' },
  ];

  const artDirectionCards = [
    {
      img: heroKidsImg,
      title: 'Play & Everyday Comfort',
      caption: 'Natural studio movement tailored for kids ages 2–12 with zero stiff seams.',
    },
    {
      img: atelierLoomImg,
      title: 'Tiruppur Yarn Precision',
      caption: 'Selected 220 GSM combed cotton batches spun on Kangeyam Road looms.',
    },
    {
      img: lookbookSpreadImg,
      title: 'Breathable Layering',
      caption: 'Lightweight summer tees, soft shorts, and active bracers built for humid climates.',
    },
    {
      img: heroDetailImg,
      title: 'Flatlock Seam Craft',
      caption: 'Reinforced shoulder and collar construction tested across repeated washes.',
    },
  ];

  return (
    <section id="atelierSection" className="w-full bg-white text-black border-t border-[#E5E5E5]">
      {/* =====================================================================
          CHAPTER 02 · BRAND PROMISE & FABRIC ARCHITECTURE
          ===================================================================== */}
      <div
        id="promiseSection"
        className="px-6 sm:px-10 lg:px-14 py-14 sm:py-20 border-b border-[#E5E5E5] space-y-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          <div className="lg:col-span-5 flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-medium text-[#FD4900] tabular-nums">
              02
            </span>
            <h2 className="editorial-display text-3xl sm:text-4xl lg:text-[2.75rem] text-black">
              Fabric Standard
            </h2>
          </div>

          <div className="lg:col-span-7 text-sm sm:text-[15px] text-[#5A5A5A] leading-relaxed max-w-2xl">
            <p>
              Every XAPIC garment balances tactile softness with lasting colorfastness—engineered for
              childhood movement while keeping transparent, direct-loom pricing across India.
            </p>
          </div>
        </div>

        {/* Center-Aligned Architectural Keyword Panel (Exact Section 02 Reference) */}
        <div className="lg:pl-[41.666%]">
          <div className="bg-[#E9ECEF] py-14 sm:py-20 px-6 text-center space-y-1.5">
            <p className="editorial-display text-3xl sm:text-5xl text-black">Breathable</p>
            <p className="editorial-display text-3xl sm:text-5xl text-[#FD4900]">Combed 220 GSM</p>
            <p className="editorial-display text-3xl sm:text-5xl text-black">Bio-Washed</p>
            <p className="editorial-display text-3xl sm:text-5xl text-[#FD4900]">Direct Loom</p>
          </div>

          {/* 4-Column Crisp Hairline Copy Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-10">
            {promises.map((item) => (
              <div key={item.title} className="space-y-2 border-t border-[#E5E5E5] pt-4">
                <h3 className="text-xs font-bold text-black leading-snug">{item.title}</h3>
                <p className="text-[11px] font-medium text-[#FD4900]">{item.sub}</p>
                <p className="text-xs text-[#5A5A5A] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          CHAPTER 03 · COLORWAY & GRADIENT PALETTE
          ===================================================================== */}
      <div
        id="colorPaletteSection"
        className="px-6 sm:px-10 lg:px-14 py-14 sm:py-20 space-y-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          <div className="lg:col-span-5 flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-medium text-[#FD4900] tabular-nums">
              03
            </span>
            <h2 className="editorial-display text-3xl sm:text-4xl lg:text-[2.75rem] text-black">
              Color Palette
            </h2>
          </div>

          <div className="lg:col-span-7 text-sm sm:text-[15px] text-[#5A5A5A] leading-relaxed max-w-2xl">
            <p>
              XAPIC seasonal dyes pair sun-warmed Amber and Vermilion tones with airy coastal Blues
              and classic Obsidian neutrals—bio-washed for low-fade brilliance after dozens of cycles.
            </p>
          </div>
        </div>

        <div className="lg:pl-[41.666%] space-y-10">
          {/* Primary Palette Circles */}
          <div>
            <p className="text-xs font-medium text-[#5A5A5A] mb-5">Primary Studio Tones</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {primarySwatches.map((swatch) => (
                <div key={swatch.name} className="space-y-2">
                  <div
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full ${
                      swatch.border ? 'border border-[#E5E5E5]' : ''
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <p className="text-xs font-semibold text-black">{swatch.name}</p>
                  <p className="text-[11px] text-[#5A5A5A] uppercase tabular-nums">{swatch.hex}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Palette Circles */}
          <div>
            <p className="text-xs font-medium text-[#5A5A5A] mb-5">Secondary Garment Dyes</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {secondarySwatches.map((swatch) => (
                <div key={swatch.name} className="space-y-2">
                  <div
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <p className="text-xs font-semibold text-black">{swatch.name}</p>
                  <p className="text-[11px] text-[#5A5A5A] uppercase tabular-nums">{swatch.hex}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Atmospheric Gradient Palette Tiles */}
          <div>
            <p className="text-xs font-medium text-[#5A5A5A] mb-5">Seasonal Look Gradients</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { label: '01 Sunlit Horizon', cls: 'redo-gradient-hero' },
                { label: '02 Coastal Mist', cls: 'redo-gradient-sky' },
                { label: '03 Vermilion Warmth', cls: 'redo-gradient-sunset' },
                { label: '04 Midnight Loom', cls: 'redo-gradient-navy' },
              ].map((grad) => (
                <div key={grad.label} className="space-y-2">
                  <div className={`w-full aspect-[16/10] ${grad.cls}`} />
                  <p className="text-xs font-medium text-[#5A5A5A]">{grad.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          CHAPTER 04 · INFINITE ZOOM 3D LAUNCH FILM PORTAL
          ===================================================================== */}
      <XapicLaunchFilmShowcase
        onOpenClubModal={onOpenClubModal}
        onExploreCollection={onExploreCollection}
        isClubMember={isClubMember}
      />

      {/* =====================================================================
          CHAPTER 05 · TIRUPPUR ATELIER & TYPOGRAPHIC MANIFESTO
          ===================================================================== */}
      <div id="craftSection" className="px-6 sm:px-10 lg:px-14 py-14 sm:py-20 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          <div className="lg:col-span-5 flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-medium text-[#FD4900] tabular-nums">
              05
            </span>
            <h2 className="editorial-display text-3xl sm:text-4xl lg:text-[2.75rem] text-black">
              Tiruppur Atelier
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-8 max-w-2xl">
            <blockquote className="editorial-serif text-2xl sm:text-3xl lg:text-[2.2rem] text-black leading-snug">
              “Whether it is a weekday classroom morning or an afternoon run outdoors, our 220 GSM
              combed cotton holds its crisp form without ever feeling heavy on young skin.”
            </blockquote>

            {/* Unboxed Key Loom Figures */}
            <div className="grid grid-cols-3 gap-6 py-6 border-y border-[#E5E5E5]">
              <div>
                <p className="editorial-display text-3xl sm:text-4xl text-black tabular-nums">
                  220
                </p>
                <p className="text-xs text-[#5A5A5A] mt-1">GSM Combed Knit</p>
              </div>
              <div>
                <p className="editorial-display text-3xl sm:text-4xl text-[#FD4900] tabular-nums">
                  100%
                </p>
                <p className="text-xs text-[#5A5A5A] mt-1">Bio-Washed Cotton</p>
              </div>
              <div>
                <p className="editorial-display text-3xl sm:text-4xl text-black tabular-nums">
                  19K+
                </p>
                <p className="text-xs text-[#5A5A5A] mt-1">PINs Served</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenClubModal}
                className="inline-flex items-center gap-2.5 bg-black hover:bg-[#FD4900] text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <span>{isClubMember ? 'Club Privilege Active' : 'Join XAPIC Club · 15% Off'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={onExploreCollection}
                className="editorial-link text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-[#FD4900] transition-colors cursor-pointer py-1"
              >
                Shop All Styles
              </button>
            </div>
          </div>
        </div>

        {/* Art Direction 2x2 Photography Grid */}
        <div className="lg:pl-[41.666%] grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E5E5E5]">
          {artDirectionCards.map((card) => (
            <div key={card.title} className="space-y-2.5 pt-4">
              <div className="aspect-[16/10] bg-[#F4F4F4] overflow-hidden border border-[#E5E5E5]">
                <img
                  src={card.img}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <h3 className="text-xs font-bold text-black">{card.title}</h3>
              <p className="text-xs text-[#5A5A5A] leading-relaxed">{card.caption}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
