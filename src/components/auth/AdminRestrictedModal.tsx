import React from 'react';
import { X, ArrowRight, ArrowLeft } from 'lucide-react';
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
  onOpenAdminLogin,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-white text-black border border-[#E5E5E5] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        <div className="p-6 sm:p-7 border-b border-[#E5E5E5] bg-[#F4F4F4] relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-[#5A5A5A] hover:text-black cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <p className="text-[11px] uppercase tracking-[0.18em] text-[#FD4900] font-semibold">
            Studio Operations
          </p>
          <h2 className="editorial-display text-2xl sm:text-3xl text-black mt-1">
            Administrator Access
          </h2>
          <p className="text-sm text-[#5A5A5A] mt-2 leading-relaxed">
            {currentUser?.isLoggedIn ? (
              <>
                You are currently signed in as{' '}
                <strong className="font-semibold text-black">@{currentUser.username}</strong>.
                Sign in with administrator credentials to manage catalog items, stock, and orders.
              </>
            ) : (
              <>Please sign in with administrator credentials to open the studio operations hub.</>
            )}
          </p>
        </div>

        <div className="p-6 sm:p-7 space-y-3">
          <button
            onClick={() => {
              onClose();
              onOpenAdminLogin();
            }}
            className="w-full py-3.5 px-6 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer"
          >
            <span>Sign In as Admin</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="w-full py-3.5 px-6 border border-[#E5E5E5] hover:border-black text-black text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    </div>
  );
};
