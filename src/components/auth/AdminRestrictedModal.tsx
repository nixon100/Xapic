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
        className="fixed inset-0 bg-[#04171C]/80 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative bg-[#082E37] text-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-white/15 z-10 text-left">
        
        {/* Header */}
        <div className="bg-[#052229]/95 p-6 border-b border-white/10 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center mx-auto shadow-md mb-3 border border-amber-400/40">
            <Crown className="w-6 h-6 fill-current" />
          </div>

          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-950 bg-gradient-to-r from-amber-400 to-amber-300 px-3 py-1 rounded-full shadow-xs">
            👑 ADMIN PRIVILEGE REQUIRED
          </span>

          <h2 className="font-display text-2xl font-black text-white mt-2.5">
            Administrator Access Only
          </h2>
          <p className="text-xs text-white/70 max-w-xs mx-auto mt-1 font-sans">
            {currentUser?.isLoggedIn ? (
              <>You are signed in as a customer (<strong className="font-mono text-amber-300">@{currentUser.username}</strong>). The Operations Hub is restricted to authenticated store administrators.</>
            ) : (
              <>Please sign in with authorized administrator credentials to manage inventory, catalog, and orders.</>
            )}
          </p>
        </div>

        {/* Action Content */}
        <div className="p-6 space-y-4 font-sans">
          <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl text-xs space-y-1.5 text-white/80">
            <div className="flex items-center gap-1.5 text-amber-300 font-bold">
              <span>Authorized Administrator Login:</span>
            </div>
            <p className="text-white/70 text-[11px] leading-relaxed">
              &bull; Username: <strong className="font-mono text-amber-300 font-bold">admin</strong><br />
              &bull; Password: <strong className="font-mono text-white font-bold">xapic@2025</strong><br />
              &bull; Access: Full catalog editing, price controls, and BlueDart fulfillment dispatch.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              onClick={() => {
                onClose();
                onOpenAdminLogin();
              }}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Crown className="w-4 h-4 text-amber-300 fill-current" />
              <span>Sign In with Admin Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 border border-white/15"
            >
              <ArrowLeft className="w-4 h-4 text-white/60" />
              <span>Return to Kids Storefront</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
