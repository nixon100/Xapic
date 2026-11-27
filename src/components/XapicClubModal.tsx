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
      num: '01',
      title: 'Private 15% Atelier Privilege',
      desc: 'Automatic savings applied to every combed cotton piece direct from Tiruppur looms.',
    },
    {
      num: '02',
      title: 'Complimentary Express Dispatch',
      desc: 'Zero shipping fees across 19,000+ Indian postal codes with priority tracking.',
    },
    {
      num: '03',
      title: 'Early Volume Access',
      desc: 'Preview seasonal drops and limited-edition fabric runs 24 hours ahead of public release.',
    },
    {
      num: '04',
      title: 'Automatic Code DWL40',
      desc: 'Privilege code activates directly in your shopping bag at checkout.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-white text-[#0A0A0A] border border-[#0A0A0A] max-w-lg w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Crimson Editorial Header */}
        <div className="bg-[#9E0000] text-white p-6 sm:p-8 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 text-white/80 hover:text-white cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">
            Studio Membership
          </p>
          <h2 className="editorial-display text-4xl sm:text-5xl text-white mt-2">
            XAPIC CLUB
          </h2>
          <p className="text-xs text-white/85 max-w-sm mt-3 leading-relaxed">
            Direct mill privileges, complimentary express shipping, and seasonal early access.
          </p>
        </div>

        {/* Perks List */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="divide-y divide-[#E5E5E5]">
            {perks.map((perk) => (
              <div key={perk.num} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-4">
                <span className="font-mono text-[11px] font-semibold text-[#A80008] pt-0.5 shrink-0">
                  {perk.num}
                </span>
                <div>
                  <h4 className="text-xs font-semibold text-[#0A0A0A] uppercase tracking-[0.06em]">
                    {perk.title}
                  </h4>
                  <p className="text-xs text-[#525252] mt-1 leading-relaxed">{perk.desc}</p>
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
              className="w-full py-3.5 px-6 bg-[#0A0A0A] hover:bg-[#A80008] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer"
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
