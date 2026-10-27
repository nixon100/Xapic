import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  Heart, 
  ShieldCheck, 
  Star,
  Quote
} from 'lucide-react';
import { Product } from '../types';

interface XapicOffersBannersProps {
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSize?: (size: string) => void;
  onFilterTag: (tag: string) => void;
  onOpenProductModal: (product: Product) => void;
  featuredProduct?: Product;
  onShowToast?: (msg: string, isSuccess?: boolean) => void;
  onOpenClubModal?: () => void;
}

export const XapicOffersBanners: React.FC<XapicOffersBannersProps> = ({
  onSelectCategory,
  onSelectSize,
  onFilterTag,
  onOpenProductModal,
  featuredProduct,
  onShowToast,
}) => {
  return (
    <div className="w-full text-white space-y-10 sm:space-y-14 pt-4 sm:pt-8 pb-4">

      {/* 1. DRIBBBLE HERO SECTION - 3 FLOATING TILT CARDS */}
      <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center select-none overflow-hidden sm:overflow-visible">
        
        {/* Breadcrumb Tags Row */}
        <div className="flex items-center justify-center gap-3 sm:gap-6 text-[11px] sm:text-xs font-mono uppercase tracking-wider text-cyan-200/80 mb-3 sm:mb-4">
          <span>// Organic Looms</span>
          <span>// Scratch-Free</span>
          <span>// Tiruppur Direct</span>
          <span className="hidden sm:inline">// 100% Pure Combed</span>
        </div>

        {/* Giant Hero Stencil Headline */}
        <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-none drop-shadow-sm mb-6 sm:mb-8">
          BRIGHT MINDS, <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300">
            TIMELESS COTTON
          </span>
        </h1>

        <p className="text-sm sm:text-base text-cyan-100/90 max-w-xl mx-auto font-sans font-medium mb-8 sm:mb-12">
          Pure cotton wear designed for curious minds and boundless play. Crafted directly in Tiruppur looms for supreme softness.
        </p>

        {/* 3 FLOATING TILT CARDS (SIGNATURE DRIBBBLE KIDDIFY COMPOSITION) */}
        <div className="relative flex items-center justify-center max-w-2xl mx-auto pt-2 pb-6">
          {/* Radiant Halo Glow behind cards matching IMG_3960 */}
          <div className="absolute -inset-x-24 top-1/2 -translate-y-1/2 h-[320px] sm:h-[400px] bg-gradient-to-r from-amber-400/60 via-orange-500/65 to-rose-500/60 blur-3xl rounded-full pointer-events-none -z-0" />
          
          {/* Left Tilted Card (-7 deg) */}
          <div 
            onClick={() => onSelectCategory('boys')}
            className="relative w-36 sm:w-48 aspect-[3/4] rounded-2xl bg-white p-1.5 shadow-2xl transform -rotate-6 hover:-rotate-2 hover:scale-105 transition-all duration-300 cursor-pointer -mr-6 sm:-mr-8 z-10 shrink-0"
          >
            <div className="relative w-full h-full rounded-xl overflow-hidden bg-amber-50">
              <img
                src="https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=85&w=800&auto=format&fit=crop"
                alt="Active Boys Wear"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute top-2 left-2 bg-amber-400 text-stone-900 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs">
                Active Squad
              </div>
            </div>
          </div>

          {/* Center Card (Elevated & Prominent) */}
          <div 
            onClick={() => {
              if (featuredProduct) {
                onOpenProductModal(featuredProduct);
              } else {
                onFilterTag('Organic');
              }
            }}
            className="w-44 sm:w-60 aspect-[3/4] rounded-2xl bg-white p-2 shadow-2xl transform scale-105 hover:scale-110 transition-all duration-300 cursor-pointer z-20 shrink-0 border-2 border-white/80"
          >
            <div className="relative w-full h-full rounded-xl overflow-hidden bg-rose-50 flex flex-col justify-between">
              <img
                src="https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=85&w=800&auto=format&fit=crop"
                alt="Your Journey Begins Here"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute top-2 right-2 bg-rose-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs">
                Best Choice
              </div>
              <div className="absolute bottom-2 inset-x-2 bg-white/95 backdrop-blur-md rounded-lg py-1.5 px-2 text-center shadow-md">
                <p className="font-display text-[11px] sm:text-xs font-bold text-stone-900 tracking-tight">
                  Your Journey Begins Here!
                </p>
                <span className="text-[9px] font-sans text-stone-500 font-semibold">Tiruppur Mill Direct</span>
              </div>
            </div>
          </div>

          {/* Right Tilted Card (+7 deg) */}
          <div 
            onClick={() => onSelectCategory('girls')}
            className="w-36 sm:w-48 aspect-[3/4] rounded-2xl bg-white p-1.5 shadow-2xl transform rotate-6 hover:rotate-2 hover:scale-105 transition-all duration-300 cursor-pointer -ml-6 sm:-ml-8 z-10 shrink-0"
          >
            <div className="relative w-full h-full rounded-xl overflow-hidden bg-emerald-50">
              <img
                src="https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=85&w=800&auto=format&fit=crop"
                alt="Girls Twirl & Blossom"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute top-2 right-2 bg-cyan-400 text-stone-900 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs">
                Gentle Touch
              </div>
            </div>
          </div>

        </div>

        {/* Action Button Below 3-Cards */}
        <div className="pt-2">
          <button
            onClick={() => {
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-display font-bold text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-orange-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* 2. FEATURED HERO CAPSULE (SHAPING BRIGHT FUTURES POD) */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-[#FFFDF8] rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-8 md:p-10 shadow-2xl border border-white/20 text-stone-900 overflow-hidden">
          
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden shadow-lg group cursor-pointer"
            onClick={() => {
              if (onShowToast) onShowToast('🌟 Tiruppur Cotton Mill Tour: 100% GOTS combed organic yarns');
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=85&w=1600&auto=format&fit=crop"
              alt="Shaping Bright Futures"
              className="w-full h-full object-cover object-center group-hover:scale-104 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/30 to-transparent flex flex-col justify-between p-4 sm:p-8">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center text-white">
                  <Play className="w-3.5 h-3.5 fill-white" />
                </span>
                <span className="text-[11px] font-mono uppercase text-white/90 font-bold tracking-wider">
                  Direct From Weaving Looms
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                  Shaping Bright Futures with Fun-Filled Cotton
                </h3>
                <p className="text-xs sm:text-sm text-stone-200 mt-1 max-w-xl hidden sm:block">
                  Talk about your educational philosophy and how you aim to make learning and play free and accessible.
                </p>
                <div className="mt-3">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-1.5 rounded-full bg-white text-stone-900 font-display font-bold text-xs uppercase tracking-wider hover:bg-amber-300 transition-colors cursor-pointer"
                  >
                    Explore Garments
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. AGE-BASED LEARNING PATHS (APPARREL BY AGE) */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-300">
            Tailored Fit By Growth Stage
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Age-Based Paths for Every Child
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          
          {/* Card 1: 0 - 2 Years */}
          <div 
            onClick={() => {
              if (onSelectSize) onSelectSize('2-3Y');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-[#FFFDF8] rounded-2xl p-4 sm:p-5 shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-stone-900 border border-white/60 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-display font-extrabold text-amber-600 uppercase tracking-wider">
                  Preschool Explorers
                </span>
                <span className="text-[10px] font-mono text-stone-400 font-bold bg-amber-50 px-2 py-0.5 rounded-full">
                  0 - 2 Years
                </span>
              </div>
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 mb-3">
                <img
                  src="https://images.unsplash.com/photo-1519689680058-324335c77eba?q=85&w=600&auto=format&fit=crop"
                  alt="Preschool Explorers"
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                />
              </div>
              <p className="text-xs text-stone-600 line-clamp-2">
                Chemical-free organic rompers, soft stretch waistbands and zero-scratch labels.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-amber-600 group-hover:text-amber-700">
              <span>View Baby Edit</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 2: 2 - 6 Years */}
          <div 
            onClick={() => {
              if (onSelectSize) onSelectSize('4-5Y');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-[#FFFDF8] rounded-2xl p-4 sm:p-5 shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-stone-900 border border-white/60 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-display font-extrabold text-rose-600 uppercase tracking-wider">
                  Junior Learners
                </span>
                <span className="text-[10px] font-mono text-stone-400 font-bold bg-rose-50 px-2 py-0.5 rounded-full">
                  2 - 6 Years
                </span>
              </div>
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 mb-3">
                <img
                  src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=85&w=600&auto=format&fit=crop"
                  alt="Junior Learners"
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                />
              </div>
              <p className="text-xs text-stone-600 line-clamp-2">
                Durable twill pants, breathable combed tees and playful graphic fleece sweatshirts.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-rose-600 group-hover:text-rose-700">
              <span>View Junior Edit</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 3: 6 - 12 Years */}
          <div 
            onClick={() => {
              if (onSelectSize) onSelectSize('8-9Y');
              document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-[#FFFDF8] rounded-2xl p-4 sm:p-5 shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-stone-900 border border-white/60 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-display font-extrabold text-teal-600 uppercase tracking-wider">
                  Creative Thinkers
                </span>
                <span className="text-[10px] font-mono text-stone-400 font-bold bg-teal-50 px-2 py-0.5 rounded-full">
                  6 - 12 Years
                </span>
              </div>
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 mb-3">
                <img
                  src="https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=85&w=600&auto=format&fit=crop"
                  alt="Creative Thinkers"
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                />
              </div>
              <p className="text-xs text-stone-600 line-clamp-2">
                Comfort-fit polos, twirl frocks and contemporary festive coordinates.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-teal-600 group-hover:text-teal-700">
              <span>View Senior Edit</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </div>

      {/* 4. PHILOSOPHY QUOTE & PARENT PROMISE POD */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FFFDF8] rounded-[2rem] p-6 sm:p-10 shadow-2xl border border-white/50 text-stone-900 flex flex-col md:flex-row items-center gap-6 sm:gap-10">
          
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-cyan-400 to-amber-400 flex items-center justify-center shrink-0 shadow-lg text-white">
            <Quote className="w-8 h-8 sm:w-10 sm:h-10 rotate-180" />
          </div>

          <div className="flex-1 text-center md:text-left">
            <blockquote className="font-display text-lg sm:text-2xl font-extrabold text-stone-900 leading-snug">
              &ldquo;Clothing children is not about stiff formality, but lighting a fire of boundless play, curiosity, and comfort.&rdquo;
            </blockquote>
            <p className="text-xs sm:text-sm text-stone-500 font-sans font-medium mt-2">
              — XAPIC Tiruppur Looms Mill Philosophy &bull; 100% Skin Safe &bull; Zero Heavy Metals
            </p>
          </div>

          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200/80 shrink-0 text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <span className="text-xs font-display font-extrabold text-stone-900 block">4.9 / 5.0 Rating</span>
            <span className="text-[10px] text-stone-500 font-mono">14,200+ Verified Parents</span>
          </div>

        </div>
      </div>

    </div>
  );
};
