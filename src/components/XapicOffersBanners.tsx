import React from 'react';
import { Product } from '../types';
import kidsCampaignBanner from '../assets/images/xapic_kids_crimson_campaign_1795783308119.jpg';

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
}) => {
  const scrollToCatalog = () => {
    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEditorialRoute = (category: 'all' | 'boys' | 'girls', subcategory = 'all') => {
    onSelectCategory(category);
    if (onSelectSubcategory) {
      onSelectSubcategory(subcategory);
    }
    scrollToCatalog();
  };

  return (
    <div className="w-full bg-white text-[#0A0A0A]">
      {/* =====================================================================
          1. TOP BRAND MASTHEAD & VOLUME IV HEADER
          ===================================================================== */}
      <section className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-8 sm:pt-10 pb-6">
        <div className="flex flex-col justify-between gap-6 sm:gap-8">
          <div>
            <h1 className="editorial-display text-[clamp(2.5rem,7.2vw,5.75rem)] text-[#0A0A0A] select-none tracking-[-0.03em]">
              REFINED-WEAR
            </h1>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8 max-w-xl text-[13px] sm:text-sm leading-relaxed text-[#262626] font-normal">
              <p>
                A modern collection of pure combed-cotton kids wear designed around comfort,
                movement, and everyday style — made to look crisp and feel effortless all day.
              </p>
              <p>
                Fresh kids silhouettes crafted from breathable 220 GSM Tiruppur cotton, refined
                through soft stitching, clean fits, and durable fabric direct from our looms.
              </p>
            </div>

            <div className="text-left lg:text-right shrink-0">
              <span className="editorial-display text-[clamp(2rem,5vw,4rem)] text-[#0A0A0A] block select-none tracking-[-0.03em]">
                VOLUME IV
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. KIDS WEAR CRIMSON & WHITE STUDIO CAMPAIGN BANNER
          ===================================================================== */}
      <section className="w-full max-w-[1440px] mx-auto px-0 sm:px-8 lg:px-12 pb-10 sm:pb-14">
        <div className="relative w-full bg-[#9E0000] text-white overflow-hidden min-h-[480px] sm:min-h-[580px] lg:min-h-[660px] flex flex-col justify-between border-y sm:border border-[#E5E5E5]">
          {/* Kids Wear Split Crimson & White Studio Campaign Photo */}
          <div className="absolute inset-0 pointer-events-none">
            <img
              src={kidsCampaignBanner}
              alt="XAPIC Kids Wear — Pure Combed Cotton Collection"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            {/* Clean bottom scrim for razor-sharp white campaign typography without covering the kids */}
            <div className="absolute inset-x-0 bottom-0 h-56 sm:h-64 bg-gradient-to-t from-[#0A0A0A]/80 via-[#0A0A0A]/35 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/25 via-transparent to-transparent sm:hidden" />
          </div>

          {/* Top Navigation Links on the Clean Studio Backdrop */}
          <div className="relative z-10 flex items-start justify-between gap-6 px-6 sm:px-10 lg:px-12 pt-7 sm:pt-10">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-10 text-xs sm:text-[13px] bg-white/88 sm:bg-white/82 backdrop-blur-xs text-[#0A0A0A] px-4 py-3 border border-[#E5E5E5]">
              <span className="text-[#737373] font-medium whitespace-nowrap">Kids Essentials</span>
              <div className="flex flex-col items-start gap-1 font-medium">
                <button
                  onClick={() => handleEditorialRoute('girls', 'tshirts')}
                  className="text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer text-left"
                >
                  Daily Cotton Tees
                </button>
                <button
                  onClick={() => handleEditorialRoute('girls', 'shorts')}
                  className="text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer text-left"
                >
                  Pure Cotton Shorts
                </button>
                <button
                  onClick={() => handleEditorialRoute('girls', 'sportswear')}
                  className="text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer text-left"
                >
                  Active &amp; Sport Bracers
                </button>
                <button
                  onClick={() => handleEditorialRoute('boys', 'trousers')}
                  className="text-[#0A0A0A] hover:text-[#A80008] transition-colors cursor-pointer text-left"
                >
                  Boys Collection
                </button>
              </div>
            </div>

            <div className="text-right text-xs sm:text-[13px] leading-snug text-[#0A0A0A] bg-white/85 backdrop-blur-xs px-4 py-3 border border-[#E5E5E5] hidden sm:block">
              <p className="text-[#737373]">Modern Kids Wear</p>
              <p className="font-semibold text-[#0A0A0A]">Direct from Tiruppur Looms</p>
              <p className="text-[11px] text-[#A80008] font-medium mt-0.5">220 GSM Combed Cotton</p>
            </div>
          </div>

          {/* Bottom Monumental Campaign Strip */}
          <div className="relative z-10 px-6 sm:px-10 lg:px-12 pb-7 sm:pb-10 pt-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col items-start gap-3">
                <button
                  onClick={() => {
                    if (featuredProduct) {
                      onOpenProductModal(featuredProduct);
                    } else {
                      scrollToCatalog();
                    }
                  }}
                  className="bg-[#A80008] text-white text-[11px] font-semibold tracking-[0.12em] uppercase px-3 py-1.5 hover:bg-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  New Arrival
                </button>
                <h2 className="editorial-display text-[clamp(2.25rem,5.5vw,4.5rem)] text-white leading-[0.95] drop-shadow-sm">
                  KIDS COTTON COLLECTION
                </h2>
              </div>

              <div className="flex flex-col sm:items-end gap-2">
                <button
                  onClick={scrollToCatalog}
                  className="group inline-flex items-center gap-2.5 bg-white text-[#0A0A0A] hover:bg-[#A80008] hover:text-white px-6 py-3 text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Our Collection</span>
                  <span className="transition-transform group-hover:translate-x-0.5">+</span>
                </button>
                <span className="text-[11px] text-white/80 font-medium tracking-wide">
                  Ages 2–12 Years &bull; Pan-India Express Delivery
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
