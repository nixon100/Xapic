import React from 'react';
import { X, ArrowRight } from 'lucide-react';

interface XapicClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyClubCoupon: () => void;
  isClubActive: boolean;
}

export const XapicClubModal: React.FC<XapicClubModalProps> = ({
  isOpen,
  onClose,
  onApplyClubCoupon,
  isClubActive,
}) => {
  if (!isOpen) return null;

  const perks = [
    {
      title: 'Private 15% Atelier Privilege',
      desc: 'Automatic savings applied to every combed cotton silhouette direct from Tiruppur looms.',
    },
    {
      title: 'Complimentary Express Dispatch',
      desc: 'Zero shipping fees across 19,000+ Indian postal codes with priority tracking.',
    },
    {
      title: 'Early Seasonal Access',
      desc: 'Preview seasonal collections and small-batch fabric runs 24 hours ahead of public release.',
    },
    {
      title: 'Automatic Code DWL40',
      desc: 'Your privilege code activates directly inside your shopping bag at checkout.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-white text-black border border-[#E5E5E5] max-w-lg w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Atmospheric Hero Gradient Header */}
        <div className="redo-gradient-hero text-white p-7 sm:p-8 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-white/85 hover:text-white cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <p className="text-[11px] uppercase tracking-[0.2em] text-white/90 font-semibold">
            Atelier Membership
          </p>
          <h2 className="editorial-display text-3xl sm:text-4xl text-white mt-2">
            XAPIC Privilege
          </h2>
          <p className="text-sm text-white/90 max-w-sm mt-3 leading-relaxed">
            Direct loom privileges, complimentary express shipping, and early seasonal access.
          </p>
        </div>

        {/* Perks List */}
        <div className="p-7 sm:p-8 space-y-6">
          <div className="divide-y divide-[#E5E5E5]">
            {perks.map((perk) => (
              <div key={perk.title} className="py-3.5 first:pt-0 last:pb-0">
                <h4 className="text-sm font-semibold text-black">{perk.title}</h4>
                <p className="text-xs text-[#5A5A5A] mt-1 leading-relaxed">{perk.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                onApplyClubCoupon();
                onClose();
              }}
              className="w-full py-3.5 px-6 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>
                {isClubActive ? 'Membership Active (DWL40 Applied)' : 'Activate Membership — Free'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
