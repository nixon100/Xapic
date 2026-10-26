import React, { useState, useEffect } from 'react';
import { 
  X, 
  Phone, 
  ShieldCheck, 
  ArrowRight, 
  KeyRound, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  User, 
  Crown,
  RotateCcw,
  Smartphone,
  ShoppingBag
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

    // Generate random 4-digit OTP or fixed 4821
    const newOtp = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(newOtp);
    setStep('otp');
    setResendTimer(30);
    setOtp('');

    onShowToast(`OTP sent to +91 ${cleanPhone}. (Code: ${newOtp})`);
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
        onShowToast('Invalid OTP. Use the demo code displayed above.', false);
        return;
      }

      const role: 'admin' | 'user' = isAdminNumber ? 'admin' : 'user';
      const user: AuthUser = {
        phoneNumber: cleanPhone,
        role,
        name: isAdminNumber ? 'Admin Director (Tiruppur Hub)' : 'XAPIC Customer',
        isLoggedIn: true
      };

      // Save user to localStorage
      try {
        localStorage.setItem('xapic_auth_user', JSON.stringify(user));
      } catch (err) {
        console.error(err);
      }

      onLoginSuccess(user, isAdminNumber);
      onClose();
    }, 600);
  };

  const handleQuickFill = (targetPhone: string) => {
    setPhone(targetPhone);
    const newOtp = '4821';
    setGeneratedOtp(newOtp);
    setStep('otp');
    setOtp(newOtp);
    onShowToast(`Quick demo OTP filled for +91 ${targetPhone}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-200 z-10 text-left animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D95338] to-[#B83E26] text-white flex items-center justify-center font-black text-xl shadow-md">
              X
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-2xl font-bold tracking-wider">XAPIC</span>
                <span className="text-[10px] bg-[#F4A261] text-stone-950 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Mobile Login
                </span>
              </div>
              <p className="text-xs text-stone-300 mt-0.5">
                Instant OTP Authentication &bull; No Passwords Needed
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          
          {step === 'phone' ? (
            /* STEP 1: ENTER PHONE NUMBER */
            <form onSubmit={handleSendOtp} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Mobile Phone Number
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center gap-1.5 text-xs font-bold text-stone-600 bg-stone-100 px-2 py-1 rounded-md border border-stone-200">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-22 pr-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-2xl text-sm font-mono font-bold text-stone-900 focus:outline-none focus:border-[#D95338] focus:bg-white transition-all tracking-wider"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-stone-500 mt-1.5 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-stone-400" />
                  <span>We will send a one-time SMS verification code (OTP).</span>
                </p>
              </div>

              {/* Dynamic Number Role Badge */}
              {cleanPhone.length >= 10 && (
                <div className={`p-3 rounded-2xl border text-xs flex items-center gap-2.5 ${
                  isAdminNumber 
                    ? 'bg-amber-50 border-amber-300 text-amber-950' 
                    : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                }`}>
                  {isAdminNumber ? (
                    <>
                      <Crown className="w-4 h-4 text-[#D97706] shrink-0 fill-current" />
                      <div>
                        <span className="font-extrabold block">Admin Phone Number Detected</span>
                        <span className="text-[11px] text-amber-800">
                          Logging in will automatically open the <strong>XAPIC Admin Portal</strong>.
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-extrabold block">Customer Phone Number</span>
                        <span className="text-[11px] text-emerald-800">
                          Logging in to Customer Storefront. Add delivery address during order checkout!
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
                className="w-full py-3.5 bg-[#D95338] hover:bg-[#C2442B] disabled:bg-stone-300 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Continue &bull; Get OTP</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Demo 1-Click Fill Chips */}
              <div className="pt-3 border-t border-stone-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                  🧪 Quick 1-Tap Demo Logins:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('9842188200')}
                    className="p-2.5 rounded-xl border border-amber-300 bg-amber-50/70 hover:bg-amber-100 text-left transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <Crown className="w-4 h-4 text-[#D97706] fill-current shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-black text-amber-900 block truncate">Admin Login</span>
                      <span className="text-[10px] text-amber-700 font-mono">98421 88200 &bull; Portal</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('9840123456')}
                    className="p-2.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-left transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-stone-600 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-black text-stone-900 block truncate">Customer Login</span>
                      <span className="text-[10px] text-stone-600 font-mono">98401 23456 &bull; Store</span>
                    </div>
                  </button>
                </div>
              </div>

            </form>
          ) : (
            /* STEP 2: VERIFY OTP */
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              
              {/* Simulated OTP Notification Banner */}
              <div className="p-3.5 bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <span className="text-[11px] text-amber-800 font-medium block">Simulated SMS Verification Code:</span>
                    <span className="font-mono font-black text-base text-stone-900 tracking-widest">{generatedOtp}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOtp(generatedOtp)}
                  className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-black text-[11px] rounded-xl cursor-pointer transition-colors shrink-0 shadow-2xs"
                >
                  Auto-Fill
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Enter 4-Digit OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-xs font-bold text-[#D95338] hover:underline cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>

                <div className="text-xs text-stone-500 mb-2">
                  Sent to <strong className="text-stone-900 font-mono">+91 {cleanPhone}</strong>
                </div>

                <input
                  type="text"
                  maxLength={4}
                  placeholder="Enter 4-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center py-3 bg-stone-50 border-2 border-stone-200 rounded-2xl text-2xl font-mono font-black text-stone-900 focus:outline-none focus:border-[#D95338] focus:bg-white tracking-[0.5em] transition-all"
                  autoFocus
                />
              </div>

              {/* Role Destination Preview */}
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs flex items-center gap-2">
                {isAdminNumber ? (
                  <>
                    <Crown className="w-4 h-4 text-[#D97706] fill-current shrink-0" />
                    <span>Destination: <strong className="text-amber-900 font-bold">XAPIC Admin Portal</strong></span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Destination: <strong className="text-emerald-900 font-bold">Customer Storefront</strong></span>
                  </>
                )}
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={otp.length < 4 || isVerifying}
                className="w-full py-3.5 bg-[#D95338] hover:bg-[#C2442B] disabled:bg-stone-300 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {isVerifying ? (
                  <span>Verifying...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify & Continue</span>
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
                    onShowToast(`New OTP sent: ${newOtp}`);
                  }}
                  className="hover:text-stone-900 disabled:opacity-50 font-semibold cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Resend OTP {resendTimer > 0 ? `(${resendTimer}s)` : ''}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="hover:underline text-stone-500"
                >
                  Edit Mobile Number
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
