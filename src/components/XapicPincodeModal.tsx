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

      <div className="relative bg-[#f5f5f5] text-[#111111] border border-[#111111] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        <div className="p-6 border-b border-[#dcdcdc] bg-[#f8f8f8] flex items-center justify-between">
          <div>
            <p className="xiv-grotesk text-[11px] uppercase tracking-[0.18em] text-[#000e8a] font-semibold">
              Dispatch Destination
            </p>
            <h3 className="font-black uppercase tracking-[-0.03em] leading-[0.98] text-2xl sm:text-3xl text-[#111111] mt-1">
              Delivery Location
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center border border-[#dcdcdc] bg-white text-[#5e5e5e] hover:text-[#111111] hover:border-[#111111] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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
              className="flex-1 h-[44px] px-4 bg-white border border-[#dcdcdc] text-sm text-[#111111] placeholder:text-[#8a8a8a] focus:outline-none focus:border-[#111111] tabular-nums"
            />
            <button
              type="submit"
              className="h-[44px] px-5 bg-[#111111] hover:bg-[#000e8a] text-white xiv-grotesk text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors"
            >
              Verify
            </button>
          </form>

          {result && (
            <div className="p-3.5 border border-[#dcdcdc] bg-white text-xs flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#000e8a] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#111111]">
                  {result.isDeliverable
                    ? `Express Dispatch to ${result.city}, ${result.state} (${inputPincode})`
                    : `Standard Dispatch to ${result.city}`}
                </p>
                <p className="text-[11px] text-[#5e5e5e] mt-0.5">
                  {result.deliveryDateText} · {result.carrier}
                </p>
              </div>
            </div>
          )}

          <div>
            <p className="xiv-grotesk text-[11px] uppercase tracking-[0.16em] text-[#5e5e5e] mb-2.5 font-semibold">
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
                      ? 'border-[#111111] bg-[#111111] text-white font-semibold'
                      : 'border-[#dcdcdc] bg-white hover:border-[#111111] text-[#111111]'
                  }`}
                >
                  <div>
                    <span className="block xiv-grotesk uppercase tracking-[0.04em]">{item.city}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        currentPincode === item.pin ? 'text-white/75' : 'text-[#5e5e5e]'
                      }`}
                    >
                      {item.pin}
                    </span>
                  </div>
                  {currentPincode === item.pin && <Check className="w-3.5 h-3.5 shrink-0 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#dcdcdc] flex items-center justify-between text-xs text-[#5e5e5e]">
            <span>Tiruppur Central Looms</span>
            <span className="xiv-grotesk text-[#000e8a] font-semibold uppercase tracking-[0.06em]">
              Pan-India Dispatch
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
