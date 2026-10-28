import React, { useState } from 'react';
import { MapPin, X, Check } from 'lucide-react';
import { checkDeliveryPincode, DeliveryCheckResult } from '../data/productEnricher';

interface XapicPincodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPincode: string;
  currentCity: string;
  onSelectLocation: (pincode: string, city: string) => void;
}

export const XapicPincodeModal: React.FC<XapicPincodeModalProps> = ({
  isOpen,
  onClose,
  currentPincode,
  currentCity,
  onSelectLocation
}) => {
  const [inputPincode, setInputPincode] = useState(currentPincode);
  const [result, setResult] = useState<DeliveryCheckResult | null>(null);

  if (!isOpen) return null;

  const popularCities = [
    { city: 'Chennai', pin: '600001', state: 'Tamil Nadu' },
    { city: 'Coimbatore', pin: '641001', state: 'Tamil Nadu' },
    { city: 'Tiruppur', pin: '641604', state: 'Tamil Nadu' },
    { city: 'Bengaluru', pin: '560001', state: 'Karnataka' },
    { city: 'Hyderabad', pin: '500001', state: 'Telangana' },
    { city: 'Mumbai', pin: '400001', state: 'Maharashtra' },
    { city: 'Delhi NCR', pin: '110001', state: 'Delhi' },
  ];

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPincode || inputPincode.length < 6) return;
    const res = checkDeliveryPincode(inputPincode);
    setResult(res);
    if (res.isDeliverable) {
      onSelectLocation(inputPincode, res.city);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#04171C]/80 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative bg-[#082E37] text-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-white/15 z-10 text-left">
        
        {/* Header */}
        <div className="bg-[#052229]/95 p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center shadow-xs border border-amber-400/30">
              <MapPin className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-white">Delivery Location</h3>
              <p className="text-[11px] font-sans text-white/60">Check express dispatch from Tiruppur looms</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 font-sans">
          <form onSubmit={handleCheck} className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              placeholder="Enter 6-digit postal code"
              value={inputPincode}
              onChange={(e) => {
                setInputPincode(e.target.value.replace(/\D/g, ''));
                setResult(null);
              }}
              className="flex-1 px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-xs font-mono font-medium text-white placeholder-white/30 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-all tracking-wider"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer shadow-lg shadow-orange-500/25 transition-all"
            >
              Verify
            </button>
          </form>

          {/* Result Feedback */}
          {result && (
            <div className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
              result.isDeliverable 
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200' 
                : 'bg-white/5 border-white/10 text-white/80'
            }`}>
              {result.isDeliverable ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-white">Express Delivery to {result.city}, {result.state} ({inputPincode})</p>
                    <p className="text-[11px] text-cyan-200/90 mt-0.5">
                      {result.deliveryDateText} &bull; {result.carrier} &bull; {result.shippingFee === 0 ? 'Complimentary Shipping' : `₹${result.shippingFee}`}
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <p className="font-bold text-white">Standard dispatch to {result.city}</p>
                  <p className="text-[11px] text-white/60 mt-0.5">3-5 working days via BlueDart &bull; Tiruppur Central Looms.</p>
                </div>
              )}
            </div>
          )}

          {/* Popular Cities */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90 mb-2">
              Frequent Dispatch Destinations:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {popularCities.map((item) => (
                <button
                  key={item.pin}
                  onClick={() => {
                    setInputPincode(item.pin);
                    onSelectLocation(item.pin, item.city);
                    onClose();
                  }}
                  className={`p-3 rounded-2xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                    currentPincode === item.pin
                      ? 'border-amber-400 bg-amber-500/15 font-bold text-white shadow-xs'
                      : 'border-white/10 hover:border-white/20 bg-white/5 text-white/80'
                  }`}
                >
                  <div>
                    <span className="block font-medium">{item.city}</span>
                    <span className="text-[10px] text-cyan-200/70 font-mono">{item.pin}</span>
                  </div>
                  {currentPincode === item.pin && (
                    <Check className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/50">
            <span>Direct Looms &bull; Kangeyam Road, Tiruppur</span>
            <span className="text-emerald-400 font-medium">100% Cotton Assurance</span>
          </div>
        </div>

      </div>
    </div>
  );
};
