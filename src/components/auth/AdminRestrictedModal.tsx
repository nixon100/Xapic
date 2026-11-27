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

      <div className="relative bg-white text-[#0A0A0A] border border-[#0A0A0A] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        <div className="p-6 border-b border-[#E5E5E5] relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A80008] font-semibold">
            Restricted Studio Access
          </p>
          <h2 className="editorial-display text-3xl text-[#0A0A0A] mt-1">
            Administrator Only
          </h2>
          <p className="text-xs text-[#525252] mt-2 leading-relaxed">
            {currentUser?.isLoggedIn ? (
              <>
                Signed in as customer <strong className="font-mono text-[#0A0A0A]">@{currentUser.username}</strong>.
                Sign in with administrator credentials to manage catalog, stock, and orders.
              </>
            ) : (
              <>Please sign in with administrator credentials to open the operations portal.</>
            )}
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] text-xs space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373]">
              Authorized Credentials
            </p>
            <p className="font-mono text-xs text-[#0A0A0A]">
              Username: <strong>admin</strong> · Password: <strong>xapic@2025</strong>
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => {
                onClose();
                onOpenAdminLogin();
              }}
              className="w-full py-3 px-5 bg-[#0A0A0A] hover:bg-[#A80008] text-white font-mono text-xs uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Sign In as Admin</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 px-5 border border-[#E5E5E5] hover:border-[#0A0A0A] text-[#0A0A0A] font-mono text-xs uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
