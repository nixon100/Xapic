import React from 'react';
import atelierLoomImg from '../assets/images/editorial_atelier_loom_1797437577009.jpg';
import heroKidsImg from '../assets/images/editorial_hero_main_1797437578976.jpg';
import lookbookSpreadImg from '../assets/images/editorial_lookbook_spread_1797437580759.jpg';
import heroDetailImg from '../assets/images/editorial_hero_detail_1797437577871.jpg';
import { XapicLaunchFilmShowcase } from './XapicLaunchFilmShowcase';

interface XapicAtelierLookbookProps {
  onOpenClubModal: () => void;
  onExploreCollection: () => void;
  onSelectCategory?: (category: 'all' | 'boys' | 'girls', subcategory?: string) => void;
  isClubMember: boolean;
}

export const XapicAtelierLookbook: React.FC<XapicAtelierLookbookProps> = ({
  onOpenClubModal,
  onExploreCollection,
  onSelectCategory,
  isClubMember,
}) => {
  const handleSelectEdit = (cat: 'all' | 'boys' | 'girls', sub = 'all') => {
    if (onSelectCategory) {
      onSelectCategory(cat, sub);
    } else {
      onExploreCollection();
    }
  };

  const approachPhotos = [
    { src: heroKidsImg, alt: 'Architectural Kids Silhouette', cat: 'all' as const },
    { src: atelierLoomImg, alt: 'Tiruppur 220 GSM Combed Cotton Loom', cat: 'boys' as const },
    { src: lookbookSpreadImg, alt: 'Soft Wash Everyday Tailoring', cat: 'girls' as const },
    { src: heroDetailImg, alt: 'Minimalist Bio-Washed Cotton Detail', cat: 'all' as const },
  ];

  return (
    <div className="w-full text-[#111111]">
      {/* Infinite-Zoom 3D Launch Film Portal */}
      <XapicLaunchFilmShowcase
        onOpenClubModal={onOpenClubModal}
        onExploreCollection={onExploreCollection}
        isClubMember={isClubMember}
      />

      {/* OUR APPROACH TO FASHION DESIGN (Exact XIV staggered 4-photo editorial section) */}
      <section
        id="approach"
        className="max-w-[1200px] mx-auto px-5 sm:px-9 pt-20 pb-8"
      >
        <div className="text-center max-w-[660px] mx-auto mb-12 sm:mb-14">
          <h2 className="xiv-grotesk text-[clamp(26px,3.2vw,38px)] font-normal tracking-[0.02em] uppercase text-[#111111] mb-3.5">
            Our Approach to Fashion Design
          </h2>
          <p className="text-[13.5px] leading-[1.65] text-[#5e5e5e]">
            At Xapic Kids Store, we blend clean tailoring with pure 220 GSM Tiruppur combed
            cotton to create everyday essentials that breathe effortlessly, wash softly, and
            outlast fleeting trends.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6 items-start">
          {approachPhotos.map((photo, idx) => (
            <button
              key={photo.alt}
              type="button"
              onClick={() => handleSelectEdit(photo.cat)}
              className={`group block w-full border border-[#e2e2e2] bg-[#f0f1f3] overflow-hidden aspect-[3/3.9] cursor-pointer ${
                idx === 1 || idx === 3 ? 'mt-6 md:mt-[52px]' : ''
              }`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
