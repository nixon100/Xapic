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
        className="fixed inset-0 bg-[#04171C]/80 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative bg-[#082E37] text-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-white/15 z-10 text-left">
        
        {/* Golden Crown Header */}
        <div className="bg-[#052229]/95 p-6 border-b border-white/10 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-300 text-white flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20 mb-3 border border-white/20">
            <Crown className="w-7 h-7 fill-white" />
          </div>

          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-950 bg-gradient-to-r from-amber-400 to-amber-300 px-3 py-1 rounded-full shadow-xs">
            🌟 XAPIC KIDS CLUB VIP
          </span>

          <h2 className="font-display text-2xl sm:text-3xl font-black text-white mt-2.5">
            Unlock Joyful VIP Savings 🎈
          </h2>
          <p className="text-xs text-white/70 max-w-sm mx-auto mt-1 font-sans">
            Direct mill privileges, complimentary express dispatch, and extra 10% discount for happy parents!
          </p>
        </div>

        {/* Club Perks List */}
        <div className="p-6 space-y-4 font-sans">
          <div className="space-y-2.5">
            
            {/* Perk 1 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Percent className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Complimentary 10% VIP Savings</h4>
                <p className="text-[11px] text-white/60 mt-0.5">
                  Private VIP price on all handcrafted kids clothes directly from Tiruppur looms.
                </p>
              </div>
            </div>

            {/* Perk 2 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Zero Delivery Fee On All Orders</h4>
                <p className="text-[11px] text-white/60 mt-0.5">
                  Priority express dispatch across 19,000+ Indian postal codes with zero delivery fees.
                </p>
              </div>
            </div>

            {/* Perk 3 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 text-amber-950 flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Early Access to New Drops</h4>
                <p className="text-[11px] text-white/60 mt-0.5">
                  Shop festive collections and limited editions 24 hours prior to public release.
                </p>
              </div>
            </div>

            {/* Perk 4 */}
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Automatic Promo Code DWL40</h4>
                <p className="text-[11px] text-white/60 mt-0.5">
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
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Crown className="w-4 h-4 fill-white text-white" />
              <span>{isClubActive ? 'VIP Active (Code DWL40 Applied)' : 'Activate VIP Perks (Free Access)'}</span>
            </button>
            <p className="text-[10px] text-center text-white/50 mt-2 font-medium">
              100% Free Membership &bull; Built for happy growing families
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
