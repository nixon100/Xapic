import React from 'react';
import { Crown, Check, X, Sparkles, Truck, ShieldCheck, Percent, Gift } from 'lucide-react';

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
      <div className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-stone-200 z-10 text-left">
        
        {/* Golden Crown Header */}
        <div className="bg-gradient-to-r from-[#FAF7F2] via-[#F4EFE6] to-[#FAF7F2] p-6 border-b border-stone-200 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-700 flex items-center justify-center shadow-xs cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-[#D95338] text-white flex items-center justify-center mx-auto shadow-md mb-3">
            <Crown className="w-8 h-8 fill-current" />
          </div>

          <span className="text-[11px] font-black uppercase tracking-widest text-[#9A3412] bg-[#FFF5EB] px-3 py-1 rounded-full border border-[#FCD34D]/70">
            VIP PRIVILEGE PROGRAM
          </span>

          <h2 className="text-2xl font-black text-stone-900 mt-2">
            XAPIC Club VIP Member
          </h2>
          <p className="text-xs text-stone-600 max-w-xs mx-auto mt-1">
            Exclusive mill-direct benefits, extra discounts, and zero delivery charges for privileged parents.
          </p>
        </div>

        {/* Club Perks List */}
        <div className="p-6 space-y-4">
          <div className="space-y-3">
            
            {/* Perk 1 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-stone-50/80 border border-stone-200">
              <div className="w-8 h-8 rounded-xl bg-[#D95338] text-white flex items-center justify-center shrink-0">
                <Percent className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Flat Extra 5% - 10% Club Discount</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Lower Club pricing on all XAPIC kids and baby apparel direct from Tiruppur.
                </p>
              </div>
            </div>

            {/* Perk 2 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-stone-50/80 border border-stone-200">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Zero Delivery Fee On All Orders</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  No minimum order value required. Fast priority air dispatch across India.
                </p>
              </div>
            </div>

            {/* Perk 3 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-stone-50/80 border border-stone-200">
              <div className="w-8 h-8 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Early Access to Festive Drops & Offers</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Shop exclusive capsule collections 24 hours prior to public launch.
                </p>
              </div>
            </div>

            {/* Perk 4 */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-stone-50/80 border border-stone-200">
              <div className="w-8 h-8 rounded-xl bg-stone-900 text-white flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Festive Coupon DWL40 / XAPIC10 Activated</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Automatic extra discounts applied directly to your shopping bag.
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
              className="w-full py-3.5 bg-[#D95338] hover:bg-[#C2442B] text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-md shadow-[#D95338]/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <Crown className="w-4 h-4 fill-current" />
              <span>{isClubActive ? 'XAPIC Club Active (Code XAPIC10 Applied)' : 'Activate XAPIC Club VIP (Free Access)'}</span>
            </button>
            <p className="text-[10px] text-center text-stone-400 mt-2">
              No credit card needed &bull; Zero subscription fees for our valued community
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
