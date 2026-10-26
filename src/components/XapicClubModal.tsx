import React from 'react';
import { Crown, X, Sparkles, Truck, Percent, Gift } from 'lucide-react';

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
  isClubActive
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-amber-200/80 z-10 text-left">
        
        {/* Golden Crown Header */}
        <div className="bg-gradient-to-b from-amber-50 to-orange-50/40 p-6 border-b border-amber-200/70 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center shadow-xs cursor-pointer border border-slate-200"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-[#FFB703] text-white flex items-center justify-center mx-auto shadow-md mb-3">
            <Crown className="w-7 h-7 fill-white" />
          </div>

          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-900 bg-amber-200/80 px-3 py-1 rounded-full border border-amber-300">
            🌟 XAPIC KIDS CLUB VIP
          </span>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            Unlock Joyful VIP Savings 🎈
          </h2>
          <p className="text-xs text-slate-600 max-w-sm mx-auto mt-1 font-sans font-medium">
            Direct mill privileges, complimentary express dispatch, and extra 10% discount for happy parents!
          </p>
        </div>

        {/* Club Perks List */}
        <div className="p-6 space-y-4 font-sans">
          <div className="space-y-3">
            
            {/* Perk 1 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-rose-50/60 border border-rose-200/70">
              <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Percent className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Complimentary 10% VIP Savings</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Private VIP price on all handcrafted kids clothes directly from Tiruppur looms.
                </p>
              </div>
            </div>

            {/* Perk 2 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/70">
              <div className="w-8 h-8 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Zero Delivery Fee On All Orders</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Priority express dispatch across 19,000+ Indian postal codes with zero delivery fees.
                </p>
              </div>
            </div>

            {/* Perk 3 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/70">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0 shadow-2xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Early Access to New Drops</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Shop festive collections and limited editions 24 hours prior to public release.
                </p>
              </div>
            </div>

            {/* Perk 4 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Automatic Promo Code DWL40</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Exclusive savings automatically deducted at final checkout without hunting for coupons.
                </p>
              </div>
            </div>

          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              onClick={() => {
                onApplyClubCoupon();
                onClose();
              }}
              className="w-full py-3.5 bg-[#FF4769] hover:bg-[#E02E52] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Crown className="w-4 h-4 fill-white text-white" />
              <span>{isClubActive ? 'VIP Active (Code DWL40 Applied)' : 'Activate VIP Perks (Free Access)'}</span>
            </button>
            <p className="text-[10px] text-center text-slate-400 mt-2 font-medium">
              100% Free Membership &bull; Built for happy growing families
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
