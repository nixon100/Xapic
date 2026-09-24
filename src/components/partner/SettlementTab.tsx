import React from 'react';
import { 
  CreditCard, 
  IndianRupee, 
  Building2, 
  Download, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ShieldCheck, 
  ArrowUpRight,
  HelpCircle
} from 'lucide-react';
import { initialPayoutRecords } from '../../data/vendorData';

interface SettlementTabProps {
  onShowToast: (msg: string) => void;
}

export const SettlementTab: React.FC<SettlementTabProps> = ({ onShowToast }) => {
  const downloadGstSummary = (payoutId: string) => {
    onShowToast(`Downloading GST-compliant remittance invoice for ${payoutId}...`);
    setTimeout(() => {
      onShowToast('Remittance certificate saved to your downloads.');
      window.print();
    }, 800);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Next Scheduled Payout */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-indigo-950 relative overflow-hidden">
        {/* Background Subtle Pattern */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Amount & Cycle */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-xs font-semibold text-indigo-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Next Weekly Payout Cycle: Friday, 26 Sep 2026</span>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-medium">Estimated Net Disbursement</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-mono font-bold text-white tracking-tight mt-1">
                ₹3,12,000<span className="text-lg font-normal text-slate-400">.00</span>
              </h2>
            </div>

            <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
              Auto-settled directly to your verified Tiruppur SME corporate current account after deduction of standard 8% platform fee, GST and 1% TDS.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => downloadGstSummary('CYCLE-2026-W38')}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-2"
              >
                <Download size={14} />
                <span>Download Projected GST Invoice</span>
              </button>
              <button
                onClick={() => onShowToast('Bank ledger is synced via HDFC Tiruppur Corporate API.')}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition-colors"
              >
                View Remittance Ledger
              </button>
            </div>
          </div>

          {/* Right: Linked Bank Account Details */}
          <div className="lg:col-span-5 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-3.5 text-xs text-slate-300">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 font-bold text-white">
                <Building2 size={16} className="text-indigo-400" />
                <span>Verified Remittance Account</span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold border border-emerald-500/30">
                ACTIVE
              </span>
            </div>

            <div className="space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Bank:</span>
                <span className="text-white font-bold">HDFC Bank Limited</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Branch:</span>
                <span className="text-white">Tiruppur SME Main Branch</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Account No:</span>
                <span className="text-indigo-300 font-bold tracking-wider">•••• •••• 4092</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">IFSC Code:</span>
                <span className="text-white">HDFC0001882</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Beneficiary:</span>
                <span className="text-slate-200 font-sans font-medium text-[11px] truncate">
                  XAPIC Apparels Pvt Ltd
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 pt-1 flex items-center gap-1.5 border-t border-white/10">
              <ShieldCheck size={13} className="text-emerald-400" />
              <span>Direct RTGS / NEFT Clearance &bull; RBI Regulated</span>
            </p>
          </div>

        </div>
      </div>

      {/* Financial Ledger Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Gross Sales (Month)</p>
          <p className="text-2xl font-bold font-mono text-slate-900">₹18,42,500</p>
          <p className="text-[11px] text-slate-400 mt-1">2,840 garments delivered</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Platform Fee (8%)</p>
          <p className="text-2xl font-bold font-mono text-rose-600">-₹1,47,400</p>
          <p className="text-[11px] text-slate-400 mt-1">Order hosting & gateway</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">GST & TDS (19% on fee)</p>
          <p className="text-2xl font-bold font-mono text-rose-600">-₹44,957</p>
          <p className="text-[11px] text-slate-400 mt-1">GSTIN: 33AAECX8821N1ZM</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Net Settled to Bank</p>
          <p className="text-2xl font-bold font-mono text-emerald-700">₹16,50,143</p>
          <p className="text-[11px] text-slate-400 mt-1">100% on-time clearance</p>
        </div>

      </div>

      {/* Payout History Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Settlement & Remittance History</h3>
            <p className="text-xs text-slate-500">Weekly bank transfer logs with downloadable tax invoices</p>
          </div>
          <button
            onClick={() => onShowToast('Exporting complete financial statement for FY 2026-27...')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors self-start sm:self-auto"
          >
            <Download size={13} />
            <span>Download Annual Report</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Cycle ID</th>
                <th className="py-3.5 px-4">Settlement Window</th>
                <th className="py-3.5 px-4">Gross Revenue</th>
                <th className="py-3.5 px-4">Platform Fee (8%)</th>
                <th className="py-3.5 px-4">GST (18%) & TDS (1%)</th>
                <th className="py-3.5 px-4">Net Settled</th>
                <th className="py-3.5 px-4">Status & UTR</th>
                <th className="py-3.5 px-4 text-right">Tax Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialPayoutRecords.map((item) => {
                const isScheduled = item.status === 'scheduled';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-mono font-bold text-slate-900">
                      {item.id}
                    </td>
                    <td className="py-4 px-4 text-slate-700">
                      <p className="font-medium">{item.cyclePeriod}</p>
                      <p className="text-[10px] text-slate-400 font-mono">Released: {item.payoutDate}</p>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-slate-900">
                      ₹{item.grossAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-600">
                      -₹{item.platformFee.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-600">
                      -₹{(item.gstOnFee + item.tds).toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-emerald-700 text-sm">
                      ₹{item.netSettled.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4">
                      {isScheduled ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                          <Clock size={12} />
                          <span>Friday Release</span>
                        </span>
                      ) : (
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 size={12} />
                            <span>Paid</span>
                          </span>
                          <p className="text-[10px] font-mono text-slate-400 mt-0.5">{item.utrNumber}</p>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => downloadGstSummary(item.id)}
                        className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg shadow-2xs transition-colors inline-flex items-center gap-1.5"
                      >
                        <FileText size={12} className="text-slate-500" />
                        <span>GST PDF</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
