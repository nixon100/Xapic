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
        className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-200/90 z-10 text-left">
        
        {/* Header */}
        <div className="bg-[#FAF8F5] p-5 border-b border-stone-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#181615] text-[#FAF8F5] flex items-center justify-center shadow-2xs border border-stone-800">
              <MapPin className="w-4 h-4 text-[#9E3E29]" />
            </div>
            <div>
              <h3 className="font-serif text-base font-normal text-stone-950">Delivery Location</h3>
              <p className="text-[11px] font-sans text-stone-500">Check express dispatch from Tiruppur looms</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-stone-600 flex items-center justify-center cursor-pointer transition-colors border border-stone-200"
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
              className="flex-1 px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-mono font-medium focus:outline-none focus:border-[#181615] focus:bg-white"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#181615] hover:bg-[#9E3E29] text-white text-xs font-medium uppercase tracking-wider rounded-lg cursor-pointer shadow-2xs transition-colors"
            >
              Verify
            </button>
          </form>

          {/* Result Feedback */}
          {result && (
            <div className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
              result.isDeliverable 
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' 
                : 'bg-stone-50 border-stone-200 text-stone-900'
            }`}>
              {result.isDeliverable ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Express Delivery to {result.city}, {result.state} ({inputPincode})</p>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      {result.deliveryDateText} &bull; {result.carrier} &bull; {result.shippingFee === 0 ? 'Complimentary Shipping' : `₹${result.shippingFee}`}
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <p className="font-semibold">Standard dispatch to {result.city}</p>
                  <p className="text-[11px] text-stone-600 mt-0.5">3-5 working days via BlueDart &bull; Tiruppur Central Looms.</p>
                </div>
              )}
            </div>
          )}

          {/* Popular Cities */}
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500 mb-2">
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
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    currentPincode === item.pin
                      ? 'border-[#181615] bg-[#FAF8F5] font-semibold text-stone-950'
                      : 'border-stone-200 hover:border-stone-400 bg-white text-stone-700'
                  }`}
                >
                  <div>
                    <span className="block font-medium">{item.city}</span>
                    <span className="text-[10px] text-stone-400 font-mono">{item.pin}</span>
                  </div>
                  {currentPincode === item.pin && (
                    <Check className="w-3.5 h-3.5 text-[#9E3E29]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>Direct Looms &bull; Kangeyam Road, Tiruppur</span>
            <span className="text-[#3E5C48] font-medium">100% Cotton Assurance</span>
          </div>
        </div>

      </div>
    </div>
  );
};
