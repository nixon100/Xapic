import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  Lock, 
  User, 
  Crown,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { AuthUser } from '../../types';

// Designated Admin Mobile Numbers for XAPIC Admin Portal
export const ADMIN_PHONE_NUMBERS = [
  '9842188200',
  '9876543210',
  '9999999999',
  '9443312345'
];

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: AuthUser, redirectAdmin: boolean) => void;
  initialAdminHint?: boolean;
  onShowToast: (msg: string, isSuccess?: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  initialAdminHint = false,
  onShowToast
}) => {
  const [phone, setPhone] = useState(initialAdminHint ? '9842188200' : '');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('4821');
  const [resendTimer, setResendTimer] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (initialAdminHint) {
      setPhone('9842188200');
    }
  }, [initialAdminHint]);

  // Resend timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  if (!isOpen) return null;

  const cleanPhone = phone.replace(/\D/g, '');
  const isAdminNumber = ADMIN_PHONE_NUMBERS.includes(cleanPhone);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanPhone.length < 10) {
      onShowToast('Please enter a valid 10-digit mobile number', false);
      return;
    }

    // Generate random 4-digit OTP
    const newOtp = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(newOtp);
    setStep('otp');
    setResendTimer(30);
    setOtp('');

    onShowToast(`Verification code sent to +91 ${cleanPhone}. (Code: ${newOtp})`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      onShowToast('Please enter 4-digit verification code', false);
      return;
    }

    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);

      if (otp !== generatedOtp && otp !== '1234' && otp !== '4821') {
        onShowToast('Incorrect verification code. Please check SMS.', false);
        return;
      }

      const role: 'admin' | 'user' = isAdminNumber ? 'admin' : 'user';

      const authenticatedUser: AuthUser = {
        phoneNumber: cleanPhone,
        role,
        isLoggedIn: true,
        loginTime: new Date().toLocaleTimeString(),
      };

      onLoginSuccess(authenticatedUser, role === 'admin');
    }, 600);
  };

  const handleQuickFill = (phoneNumber: string) => {
    setPhone(phoneNumber);
    const newOtp = '4821';
    setGeneratedOtp(newOtp);
    setStep('otp');
    setResendTimer(30);
    setOtp('4821');
    onShowToast(`Demo account set (+91 ${phoneNumber}). Code: 4821`);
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
        <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white text-rose-600 flex items-center justify-center font-serif text-2xl font-bold shadow-md">
              X
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-2xl font-extrabold tracking-tight">XAPIC</span>
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-950 bg-amber-300 px-2 py-0.5 rounded-full">
                  KIDS & BABY 🎈
                </span>
              </div>
              <p className="text-xs text-white/90 mt-0.5 font-sans font-medium">
                Instant Mobile OTP Verification &bull; Passwordless
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 font-sans">
          
          {step === 'phone' ? (
            /* STEP 1: ENTER PHONE NUMBER */
            <form onSubmit={handleSendOtp} className="space-y-4">
              
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.16em] text-stone-600 mb-1.5">
                  Mobile Number
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center gap-1 text-xs font-semibold text-stone-600 bg-stone-100 px-2 py-1 rounded-sm border border-stone-200">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-20 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm font-mono font-medium text-stone-900 focus:outline-none focus:border-[#181615] focus:bg-white transition-all tracking-wider"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-stone-500 mt-1.5 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-stone-400" />
                  <span>A 4-digit SMS verification code will be dispatched.</span>
                </p>
              </div>

              {/* Dynamic Number Role Badge */}
              {cleanPhone.length >= 10 && (
                <div className={`p-3 rounded-lg border text-xs flex items-center gap-2.5 ${
                  isAdminNumber 
                    ? 'bg-[#FAF5EA] border-[#E8DAC2] text-[#8C6D2B]' 
                    : 'bg-stone-50 border-stone-200 text-stone-800'
                }`}>
                  {isAdminNumber ? (
                    <>
                      <Crown className="w-4 h-4 text-[#C59E50] shrink-0 fill-current" />
                      <div>
                        <span className="font-semibold block">Admin Credential Identified</span>
                        <span className="text-[11px] text-stone-600">
                          Signing in will grant access to <strong>XAPIC Operations Hub</strong>.
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-[#3E5C48] shrink-0" />
                      <div>
                        <span className="font-semibold block">Customer Account</span>
                        <span className="text-[11px] text-stone-600">
                          Accessing Customer Storefront. Delivery details entered at order placement.
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={cleanPhone.length < 10}
                className="w-full py-3.5 bg-[#FF4769] hover:bg-[#E02E52] disabled:bg-stone-300 text-white font-bold text-sm rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transform active:scale-95"
              >
                <span>Continue &bull; Request OTP</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Demo 1-Click Fill Chips */}
              <div className="pt-3 border-t border-stone-100">
                <p className="text-[11px] font-bold text-stone-500 mb-2 flex items-center gap-1.5">
                  <span>⚡ Quick Demo One-Click Sign In:</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('9842188200')}
                    className="p-2.5 rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100/80 text-left transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <Crown className="w-4 h-4 text-amber-500 fill-current shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-stone-900 block truncate">Admin Account</span>
                      <span className="text-[10px] text-amber-700 font-medium">98421 88200 &bull; Portal</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('9840123456')}
                    className="p-2.5 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100/80 text-left transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-rose-500 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-stone-900 block truncate">Customer Account</span>
                      <span className="text-[10px] text-rose-700 font-medium">98401 23456 &bull; Store</span>
                    </div>
                  </button>
                </div>
              </div>

            </form>
          ) : (
            /* STEP 2: VERIFY OTP */
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              
              {/* Simulated OTP Notification Banner */}
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <span className="text-[11px] text-amber-800 font-medium block">Simulated SMS Code:</span>
                    <span className="font-mono font-bold text-base text-amber-900 tracking-widest">{generatedOtp}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOtp(generatedOtp)}
                  className="px-3.5 py-1.5 bg-[#FF4769] hover:bg-[#E02E52] text-white font-bold text-xs rounded-full cursor-pointer transition-colors shrink-0 shadow-sm"
                >
                  Auto-Fill ✨
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    Enter 4-Digit Code
                  </label>
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-xs font-bold text-[#FF4769] hover:underline cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>

                <div className="text-xs text-stone-500 mb-2">
                  Dispatched to <strong className="text-stone-900 font-mono">+91 {cleanPhone}</strong>
                </div>

                <input
                  type="text"
                  maxLength={4}
                  placeholder="----"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center py-3 bg-stone-50 border-2 border-amber-200 rounded-2xl text-2xl font-mono font-bold text-stone-900 focus:outline-none focus:border-[#FF4769] focus:bg-white tracking-[0.5em] transition-all"
                  autoFocus
                />
              </div>

              {/* Role Destination Preview */}
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl text-xs flex items-center gap-2">
                {isAdminNumber ? (
                  <>
                    <Crown className="w-4 h-4 text-amber-500 fill-current shrink-0" />
                    <span>Destination: <strong className="text-stone-900 font-bold">XAPIC Admin Portal 👑</strong></span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#FF4769] shrink-0" />
                    <span>Destination: <strong className="text-stone-900 font-bold">Kids Wear Storefront 🛍️</strong></span>
                  </>
                )}
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={otp.length < 4 || isVerifying}
                className="w-full py-3.5 bg-[#FF4769] hover:bg-[#E02E52] disabled:bg-stone-300 text-white font-bold text-sm rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transform active:scale-95"
              >
                {isVerifying ? (
                  <span>Verifying...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify & Continue 🎉</span>
                  </>
                )}
              </button>

              {/* Resend / Help */}
              <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={() => {
                    const newOtp = String(Math.floor(1000 + Math.random() * 9000));
                    setGeneratedOtp(newOtp);
                    setResendTimer(30);
                    onShowToast(`New code dispatched: ${newOtp}`);
                  }}
                  className="hover:text-stone-900 disabled:opacity-50 font-medium cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Resend Code {resendTimer > 0 ? `(${resendTimer}s)` : ''}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="hover:underline text-stone-500"
                >
                  Edit Number
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
