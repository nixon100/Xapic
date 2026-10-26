import React from 'react';
import { X, Crown, ArrowRight, ArrowLeft } from 'lucide-react';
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
        <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-orange-50 p-6 border-b border-amber-100 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-700 flex items-center justify-center shadow-xs cursor-pointer border border-stone-200 transition-transform active:scale-90"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto shadow-md mb-3 border-2 border-white">
            <Crown className="w-6 h-6 fill-current" />
          </div>

          <span className="text-[11px] font-bold text-amber-800 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-300">
            👑 ADMIN PRIVILEGE REQUIRED
          </span>

          <h2 className="font-serif text-2xl font-bold text-stone-900 mt-2">
            Administrator Access Only
          </h2>
          <p className="text-xs text-stone-600 max-w-xs mx-auto mt-1 font-sans">
            {currentUser?.isLoggedIn ? (
              <>You are signed in as a customer (<strong className="font-mono text-stone-900">+91 {currentUser.phoneNumber}</strong>). The Operations Hub is restricted to authenticated store managers.</>
            ) : (
              <>Please verify with an authorized administrator phone number to manage inventory, catalog, and orders.</>
            )}
          </p>
        </div>

        {/* Action Content */}
        <div className="p-6 space-y-4 font-sans">
          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 text-stone-900 font-bold">
              <span>Authorized Administrator Contacts:</span>
            </div>
            <p className="text-stone-700 text-[11px] leading-relaxed">
              &bull; <strong className="font-mono text-stone-950 font-bold">98421 88200</strong> (Mill Operations Director)<br />
              &bull; <strong className="font-mono text-stone-950 font-bold">98765 43210</strong> (Dispatch Supervisor)<br />
              &bull; <strong className="font-mono text-stone-950 font-bold">99999 99999</strong> (Master Admin)
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => {
                onClose();
                onOpenAdminLogin();
              }}
              className="w-full py-3.5 bg-[#FF4769] hover:bg-[#E02E52] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Crown className="w-4 h-4 text-amber-300 fill-current" />
              <span>Sign In with Admin Mobile</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Kids Storefront</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
