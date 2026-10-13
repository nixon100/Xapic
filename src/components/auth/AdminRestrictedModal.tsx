import React from 'react';
import { ShieldAlert, X, Crown, ArrowRight, ArrowLeft } from 'lucide-react';
import { AuthUser } from '../../types';

interface AdminRestrictedModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  onOpenAdminLogin: () => void;
}

export const AdminRestrictedModal: React.FC<AdminRestrictedModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenAdminLogin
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
      <div className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-200 z-10 text-left">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 border-b border-amber-200 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-700 flex items-center justify-center shadow-xs cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-[#D97706] text-white flex items-center justify-center mx-auto shadow-md mb-3">
            <Crown className="w-7 h-7 fill-current" />
          </div>

          <span className="text-[11px] font-black uppercase tracking-widest text-amber-900 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
            ADMIN ACCESS RESTRICTED
          </span>

          <h2 className="text-xl font-black text-stone-900 mt-2">
            Administrator Phone Number Required
          </h2>
          <p className="text-xs text-stone-600 max-w-xs mx-auto mt-1">
            {currentUser?.isLoggedIn ? (
              <>You are signed in as a customer (<strong className="font-mono text-stone-900">+91 {currentUser.phoneNumber}</strong>). The Admin & Mill Operations Portal is reserved for authorized managers.</>
            ) : (
              <>Please sign in with an authorized Administrator mobile number to access the Admin & Mill Operations Portal.</>
            )}
          </p>
        </div>

        {/* Action Content */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 text-stone-900 font-bold">
              <span>Authorized Admin Numbers:</span>
            </div>
            <p className="text-stone-600 text-[11px]">
              &bull; <strong>98421 88200</strong> (Mill Operations Director)<br />
              &bull; <strong>98765 43210</strong> (Dispatch Supervisor)<br />
              &bull; <strong>99999 99999</strong> (Master Admin)
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => {
                onClose();
                onOpenAdminLogin();
              }}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <Crown className="w-4 h-4 text-[#FFD200] fill-current" />
              <span>Sign In with Admin Mobile Number</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Continue Shopping in Storefront</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
