import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  Lock, 
  User, 
  Crown, 
  Sparkles, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ShoppingBag,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { AuthUser } from '../../types';
import { loginUser, registerUser } from '../../services/api';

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
  const [tab, setTab] = useState<'signin' | 'register'>('signin');
  const [username, setUsername] = useState(initialAdminHint ? 'admin' : '');
  const [password, setPassword] = useState(initialAdminHint ? 'xapic@2025' : '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialAdminHint) {
      setUsername('admin');
      setPassword('xapic@2025');
      setTab('signin');
    }
  }, [initialAdminHint]);

  // Clear errors when inputs change
  useEffect(() => {
    setErrorMessage(null);
  }, [username, password, tab]);

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setErrorMessage('Please enter your username');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const result = await loginUser({ username: username.trim(), password });
    setIsLoading(false);

    if (result.success && result.user) {
      const authUser: AuthUser = {
        username: result.user.username,
        name: result.user.name || result.user.username,
        role: result.user.role || (result.user.username.toLowerCase() === 'admin' ? 'admin' : 'user'),
        email: result.user.email,
        phoneNumber: result.user.phoneNumber,
        isLoggedIn: true,
        loginTime: result.user.loginTime || new Date().toLocaleTimeString(),
      };
      onLoginSuccess(authUser, authUser.role === 'admin');
    } else {
      setErrorMessage(result.message || 'Invalid username or password');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || username.trim().length < 3) {
      setErrorMessage('Username must be at least 3 characters');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMessage('Password must be at least 4 characters');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const result = await registerUser({
      username: username.trim(),
      password,
      name: name.trim() || undefined,
      email: email.trim() || undefined,
    });
    setIsLoading(false);

    if (result.success && result.user) {
      const authUser: AuthUser = {
        username: result.user.username,
        name: result.user.name || result.user.username,
        role: result.user.role || 'user',
        email: result.user.email,
        isLoggedIn: true,
        loginTime: result.user.loginTime || new Date().toLocaleTimeString(),
      };
      onShowToast(`🎉 Welcome to XAPIC, ${authUser.name}! Account created.`);
      onLoginSuccess(authUser, false);
    } else {
      setErrorMessage(result.message || 'Could not register account. Try another username.');
    }
  };

  const selectDemoAccount = (demoUser: 'admin' | 'customer') => {
    setTab('signin');
    setErrorMessage(null);
    if (demoUser === 'admin') {
      setUsername('admin');
      setPassword('xapic@2025');
      onShowToast('Filled Admin credentials: admin / xapic@2025');
    } else {
      setUsername('customer');
      setPassword('xapic123');
      onShowToast('Filled Customer credentials: customer / xapic123');
    }
  };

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
        <div className="bg-[#052229]/95 border-b border-white/10 p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl font-black tracking-tight text-white">XAPIC</span>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-stone-950 bg-gradient-to-r from-amber-400 to-orange-400 px-2 py-0.5 rounded-full shadow-xs">
                KIDS
              </span>
            </div>
            <p className="text-xs text-white/70 mt-1 font-sans">
              Sign In with Username &bull; Direct Tiruppur Quality
            </p>
          </div>

          {/* Tab Selector */}
          <div className="grid grid-cols-2 p-1 bg-black/30 rounded-2xl mt-4 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                tab === 'signin'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                tab === 'register'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 font-sans">
          
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {tab === 'signin' ? (
            /* Sign In Form */
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/50">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin or customer"
                    autoFocus
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-cyan-200">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/50">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter account password"
                    required
                    className="w-full pl-10 pr-11 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/50 hover:text-white cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-stone-950 font-display font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <span>Verifying credentials...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/50">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Arun Kumar"
                    className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                  Choose Username *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/50">
                    <span className="font-mono text-xs text-amber-300 font-bold">@</span>
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    placeholder="e.g. arunkumar"
                    required
                    className="w-full pl-9 pr-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                  Email (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/50">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                  Create Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/50">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    required
                    className="w-full pl-10 pr-11 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/50 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-stone-950 font-display font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50 mt-1"
              >
                {isLoading ? (
                  <span>Creating account...</span>
                ) : (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Demo One-Click Fill Card */}
          <div className="pt-2 border-t border-white/10">
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>One-Click Test Accounts:</span>
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => selectDemoAccount('admin')}
                className="p-2.5 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 rounded-xl text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs">
                  <Crown className="w-3.5 h-3.5 fill-current" />
                  <span>Admin Hub</span>
                </div>
                <p className="text-[10px] text-white/70 font-mono mt-0.5">
                  admin / xapic@2025
                </p>
              </button>

              <button
                type="button"
                onClick={() => selectDemoAccount('customer')}
                className="p-2.5 bg-cyan-400/10 hover:bg-cyan-400/20 border border-cyan-400/30 rounded-xl text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-xs">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Customer</span>
                </div>
                <p className="text-[10px] text-white/70 font-mono mt-0.5">
                  customer / xapic123
                </p>
              </button>
            </div>
          </div>

          <div className="pt-1 text-center">
            <p className="text-[11px] text-white/60">
              {tab === 'signin' ? (
                <>New shopper? <button type="button" onClick={() => setTab('register')} className="text-amber-300 font-bold hover:underline cursor-pointer">Create Account</button></>
              ) : (
                <>Already registered? <button type="button" onClick={() => setTab('signin')} className="text-amber-300 font-bold hover:underline cursor-pointer">Sign In here</button></>
              )}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
