import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Truck, 
  Save, 
  Bell, 
  Sliders, 
  Database,
  Check
} from 'lucide-react';

interface SettingsTabProps {
  onShowToast: (msg: string) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ onShowToast }) => {
  const [millInfo, setMillInfo] = useState({
    legalName: 'XAPIC Apparels Private Limited',
    brandName: 'XAPIC Kids Wear',
    gstin: '33AAECX8821N1ZM',
    iecCode: '3209841289',
    unitAddress: 'SF No. 248/2, Cotton Blossom Avenue, Kangeyam Main Road',
    city: 'Tiruppur',
    state: 'Tamil Nadu',
    pincode: '641604',
    directorName: 'Murugan K.',
    contactPhone: '+91 421 247 8890',
    contactEmail: 'ops.tiruppur@xapickids.com',
    dailyCutoff: '15:00',
    autoGenerateAWB: true,
    notifyLowStock: true,
    notifyNewOrder: true,
    notifyPayout: true,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('Mill operational profile & logistics rules saved.');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Unit Profile Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Tiruppur Manufacturing Facility</h3>
              <p className="text-xs text-slate-500">Official company records and registered GST profile</p>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full border border-emerald-200">
              Verified Mill Partner
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Company Legal Name
              </label>
              <input
                type="text"
                value={millInfo.legalName}
                onChange={(e) => setMillInfo({ ...millInfo, legalName: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                GSTIN Number (Tamil Nadu)
              </label>
              <input
                type="text"
                value={millInfo.gstin}
                onChange={(e) => setMillInfo({ ...millInfo, gstin: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-mono font-bold text-slate-900 uppercase"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                IEC Export Code
              </label>
              <input
                type="text"
                value={millInfo.iecCode}
                onChange={(e) => setMillInfo({ ...millInfo, iecCode: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-mono text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Plant Operations Director
              </label>
              <input
                type="text"
                value={millInfo.directorName}
                onChange={(e) => setMillInfo({ ...millInfo, directorName: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
              />
            </div>
          </div>

          <div className="text-xs space-y-3 pt-2">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Dispatch Facility Street Address
              </label>
              <input
                type="text"
                value={millInfo.unitAddress}
                onChange={(e) => setMillInfo({ ...millInfo, unitAddress: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={millInfo.city}
                  onChange={(e) => setMillInfo({ ...millInfo, city: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={millInfo.state}
                  onChange={(e) => setMillInfo({ ...millInfo, state: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-medium text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  value={millInfo.pincode}
                  onChange={(e) => setMillInfo({ ...millInfo, pincode: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-600 font-mono text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Logistics & BlueDart Settings */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Express Logistics & Pickup Window</h3>
              <p className="text-xs text-slate-500">BlueDart & Delhivery integration protocols</p>
            </div>
            <Truck size={18} className="text-indigo-600" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Daily Pickup Cut-Off Time
              </label>
              <input
                type="time"
                value={millInfo.dailyCutoff}
                onChange={(e) => setMillInfo({ ...millInfo, dailyCutoff: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
              />
              <p className="text-[10px] text-slate-400 mt-1">Orders booked before this time ship same day</p>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={millInfo.autoGenerateAWB}
                  onChange={(e) => setMillInfo({ ...millInfo, autoGenerateAWB: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="font-medium text-slate-800">Auto-generate BlueDart AWB upon order booking</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={millInfo.notifyLowStock}
                  onChange={(e) => setMillInfo({ ...millInfo, notifyLowStock: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="font-medium text-slate-800">Send WhatsApp ping when size stock drops below 10</span>
              </label>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            <Save size={14} />
            <span>Save Settings</span>
          </button>
        </div>

      </form>
    </div>
  );
};
