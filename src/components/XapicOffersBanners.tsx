import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types';

interface XapicOffersBannersProps {
  products: Product[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSubcategory?: (subcategory: string) => void;
  onOpenProductModal: (product: Product) => void;
  onGoToShop: () => void;
}

export const XapicOffersBanners: React.FC<XapicOffersBannersProps> = ({
  products,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
  onSelectSubcategory,
  onOpenProductModal,
  onGoToShop,
}) => {
  const [heroIdx, setHeroIdx] = useState(0);

  // Build curated 2-card hero pairs from real catalog products
  const heroPairs = useMemo(() => {
    const valid = products.filter((p) => p && p.image);
    if (valid.length === 0) return [];
    const pairs: [Product, Product][] = [];
    for (let i = 0; i < Math.min(6, valid.length); i += 2) {
      const a = valid[i];
      const b = valid[(i + 1) % valid.length];
      pairs.push([a, b]);
    }
    return pairs;
  }, [products]);

  const currentPair = heroPairs.length > 0 ? heroPairs[heroIdx % heroPairs.length] : null;

  const handleCategoryPick = (cat: 'all' | 'boys' | 'girls') => {
    onSelectCategory(cat);
    if (onSelectSubcategory) onSelectSubcategory('all');
    onGoToShop();
  };

  return (
    <div className="w-full">
      {/* Top Category Stack & Flat Gray Search Bar (Matching XIV Home) */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-9 pt-4 pb-10">
        <div className="flex flex-col gap-4 w-fit mb-5">
          <div className="flex flex-col gap-1">
            {(['all', 'boys', 'girls'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryPick(cat)}
                className="xiv-grotesk text-[13px] font-medium tracking-[0.08em] text-[#111111] hover:opacity-55 transition-opacity text-left uppercase cursor-pointer w-fit"
              >
                {cat === 'all' ? 'ALL' : cat === 'boys' ? 'BOYS' : 'GIRLS'}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="flex items-center bg-[#d9d9d9] h-[46px] px-4 w-full max-w-[360px]"
        >
          <Search className="w-4 h-4 text-[#111111] shrink-0 mr-2.5 stroke-[1.8]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search products"
            className="w-full bg-transparent border-0 outline-none text-[13px] text-[#111111] placeholder:text-[#5e5e5e] placeholder:text-right placeholder:tracking-[0.03em]"
          />
        </form>
      </section>

      {/* Asymmetric Hero: NEW COLLECTION + 2-Card Product Pair */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-9 pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-7 lg:gap-9 items-stretch">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-between py-1">
            <div>
              <h1 className="xiv-display-xl">
                NEW
                <br />
                COLLECTION
              </h1>
              <p className="xiv-grotesk mt-3.5 text-[15px] leading-[1.35] text-[#5e5e5e]">
                Summer
                <br />
                2026 · Tiruppur 220 GSM
              </p>
            </div>

            <div className="flex items-center gap-3.5 mt-8 lg:mt-12">
              <button
                type="button"
                onClick={onGoToShop}
                className="group inline-flex items-center justify-between gap-7 bg-[#d9d9d9] hover:bg-[#111111] text-[#111111] hover:text-white h-[44px] px-5 min-w-[220px] xiv-grotesk text-[14px] font-medium transition-colors cursor-pointer"
              >
                <span>Go To Shop</span>
                <svg
                  width="36"
                  height="14"
                  viewBox="0 0 36 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  <line x1="0" y1="7" x2="34" y2="7" />
                  <polyline points="28 1 34 7 28 13" />
                </svg>
              </button>

              {heroPairs.length > 1 && (
                <div className="hidden sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIdx((prev) => (prev - 1 + heroPairs.length) % heroPairs.length)
                    }
                    aria-label="Previous hero items"
                    className="w-[38px] h-[38px] border border-[#c8c8c8] hover:border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[1.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((prev) => (prev + 1) % heroPairs.length)}
                    aria-label="Next hero items"
                    className="w-[38px] h-[38px] border border-[#c8c8c8] hover:border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[1.8]" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right 2-Photo Visual Pair */}
          {currentPair && (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-7">
              {currentPair.map((p) => (
                <div key={p.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenProductModal(p)}
                    className="group block w-full border border-[#e2e2e2] bg-[#f0f1f3] aspect-[4/4.4] overflow-hidden cursor-pointer text-left"
                  >
                    <img
                      src={p.image}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </button>
                  {/* Mobile subtle caption matching XIV responsive spec */}
                  <div className="sm:hidden mt-2 flex items-baseline justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#111111] truncate">
                      {p.title}
                    </span>
                    <span className="xiv-grotesk text-[12px] font-semibold text-[#111111] tabular-nums shrink-0">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
