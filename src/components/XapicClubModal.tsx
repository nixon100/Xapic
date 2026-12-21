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

      <div className="relative bg-[#f5f5f5] text-[#111111] border border-[#111111] max-w-lg w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Monochrome Header */}
        <div className="bg-[#111111] text-white p-7 sm:p-8 relative border-b border-[#111111]">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center border border-white/25 text-white hover:bg-white hover:text-[#111111] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <p className="xiv-grotesk text-[11px] uppercase tracking-[0.2em] text-white/70 font-semibold">
            Atelier Membership
          </p>
          <h2 className="font-black uppercase tracking-[-0.04em] leading-[0.95] text-3xl sm:text-4xl text-white mt-2">
            XAPIC Privilege
          </h2>
          <p className="text-sm text-white/75 max-w-sm mt-3 leading-relaxed">
            Direct loom privileges, complimentary express shipping, and early seasonal access.
          </p>
        </div>

        {/* Perks List */}
        <div className="p-7 sm:p-8 space-y-6 bg-[#f5f5f5]">
          <div className="divide-y divide-[#dcdcdc]">
            {perks.map((perk, idx) => (
              <div key={perk.title} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                <span className="xiv-grotesk text-[11px] font-bold text-[#000e8a] tabular-nums mt-0.5">
                  0{idx + 1}
                </span>
                <div>
                  <h4 className="xiv-grotesk text-[13px] font-bold uppercase tracking-[0.04em] text-[#111111]">
                    {perk.title}
                  </h4>
                  <p className="text-xs text-[#5e5e5e] mt-1 leading-relaxed">{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                onApplyClubCoupon();
                onClose();
              }}
              className="w-full h-[46px] px-6 bg-[#111111] hover:bg-[#000e8a] text-white xiv-grotesk text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-between cursor-pointer"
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
