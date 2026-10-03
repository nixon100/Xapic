import React from 'react';
import { Crown, Check, X, Sparkles, Truck, ShieldCheck, HeartHandshake, Percent, Gift } from 'lucide-react';

interface FirstCryClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyClubCoupon: () => void;
  isClubActive: boolean;
}

export const FirstCryClubModal: React.FC<FirstCryClubModalProps> = ({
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
      <div className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border-2 border-[#FFD200] z-10 text-left">
        
        {/* Golden Crown Header */}
        <div className="bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FFFBEB] p-6 border-b border-[#FDE68A] text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-700 flex items-center justify-center shadow-xs cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-[#D97706] text-white flex items-center justify-center mx-auto shadow-md mb-3">
            <Crown className="w-8 h-8 fill-current" />
          </div>

          <span className="text-[11px] font-black uppercase tracking-widest text-[#B45309] bg-[#FEF3C7] px-3 py-1 rounded-full border border-[#FDE68A]">
            VIP PRIVILEGE PROGRAM
          </span>

          <h2 className="text-2xl font-black text-stone-900 mt-2">
            FirstCry Club VIP Member
          </h2>
          <p className="text-xs text-stone-600 max-w-xs mx-auto mt-1">
            Over 3.5 Million Indian parents save an average of ₹5,400 every year with Club benefits.
          </p>
        </div>

        {/* Club Perks List */}
        <div className="p-6 space-y-4">
          <div className="space-y-3">
            
            {/* Perk 1 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FFFDF8] border border-amber-200/80">
              <div className="w-8 h-8 rounded-xl bg-[#FF5B37] text-white flex items-center justify-center shrink-0">
                <Percent className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Flat Extra 5% - 10% Club Discount</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Exclusive lower Club prices on all products, including the ₹367 FLYIND Sweatshirts.
                </p>
              </div>
            </div>

            {/* Perk 2 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FFFDF8] border border-amber-200/80">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Zero Delivery Fee On All Orders</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  No minimum order value requirement. Fast doorstep dispatch directly from Tiruppur.
                </p>
              </div>
            </div>

            {/* Perk 3 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FFFDF8] border border-amber-200/80">
              <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Early Access to Festive Mega Sales</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Shop Diwali, Winter and Summer collections 24 hours before non-members.
                </p>
              </div>
            </div>

            {/* Perk 4 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FFFDF8] border border-amber-200/80">
              <div className="w-8 h-8 rounded-xl bg-[#D97706] text-white flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Coupon FIRSTCRY10 Activated</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Extra 10% instant discount auto-applies at checkout for all club orders.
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
              className="w-full py-3.5 bg-[#FF5B37] hover:bg-[#E04826] text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <Crown className="w-4 h-4 fill-current" />
              <span>{isClubActive ? 'Club Benefits Active (Code FIRSTCRY10 Applied)' : 'Activate FirstCry Club VIP (Free Today)'}</span>
            </button>
            <p className="text-[10px] text-center text-stone-400 mt-2">
              No credit card needed &bull; Lifetime zero membership fee for our customers
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
