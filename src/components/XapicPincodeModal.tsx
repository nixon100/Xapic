import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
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
  onSelectLocation,
}) => {
  const [inputPincode, setInputPincode] = useState(currentPincode);
  const [result, setResult] = useState<DeliveryCheckResult | null>(null);

  if (!isOpen) return null;

  const popularCities = [
    { city: 'Chennai', pin: '600001' },
    { city: 'Coimbatore', pin: '641001' },
    { city: 'Tiruppur', pin: '641604' },
    { city: 'Bengaluru', pin: '560001' },
    { city: 'Hyderabad', pin: '500001' },
    { city: 'Mumbai', pin: '400001' },
    { city: 'Delhi NCR', pin: '110001' },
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
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-white text-[#0A0A0A] border border-[#0A0A0A] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Header */}
        <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
              Dispatch Destination
            </p>
            <h3 className="editorial-display text-2xl sm:text-3xl text-[#0A0A0A] mt-1">
              Delivery Location
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <form onSubmit={handleCheck} className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              placeholder="Enter 6-digit PIN"
              value={inputPincode}
              onChange={(e) => {
                setInputPincode(e.target.value.replace(/\D/g, ''));
                setResult(null);
              }}
              className="flex-1 px-3.5 py-2.5 border border-[#D4D4D4] text-xs font-mono text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A] tracking-wider"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0A0A0A] hover:bg-[#A80008] text-white font-mono text-xs uppercase tracking-[0.14em] cursor-pointer transition-colors"
            >
              Verify
            </button>
          </form>

          {result && (
            <div className="p-3.5 border border-[#0A0A0A] bg-[#F5F5F5] text-xs flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#0A0A0A] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#0A0A0A]">
                  {result.isDeliverable
                    ? `Express Dispatch to ${result.city}, ${result.state} (${inputPincode})`
                    : `Standard Dispatch to ${result.city}`}
                </p>
                <p className="text-[11px] text-[#525252] mt-0.5">
                  {result.deliveryDateText} · {result.carrier}
                </p>
              </div>
            </div>
          )}

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2.5">
              Frequent Destinations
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
                  className={`p-3 border text-left text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    currentPincode === item.pin
                      ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white font-semibold'
                      : 'border-[#E5E5E5] hover:border-[#0A0A0A] text-[#0A0A0A]'
                  }`}
                >
                  <div>
                    <span className="block">{item.city}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        currentPincode === item.pin ? 'text-white/70' : 'text-[#737373]'
                      }`}
                    >
                      {item.pin}
                    </span>
                  </div>
                  {currentPincode === item.pin && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-[#737373]">
            <span>Tiruppur Central Looms</span>
            <span className="text-[#0A0A0A]">Pan-India Dispatch</span>
          </div>
        </div>
      </div>
    </div>
  );
};
