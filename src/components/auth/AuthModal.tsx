import React, { useState, useEffect } from 'react';
import { X, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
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
  onShowToast,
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
        role:
          result.user.role ||
          (result.user.username.toLowerCase() === 'admin' ? 'admin' : 'user'),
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
      onShowToast(`Welcome to XAPIC, ${authUser.name}. Account created.`);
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
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-white text-[#0A0A0A] border border-[#0A0A0A] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Header */}
        <div className="p-6 border-b border-[#E5E5E5] relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
            Client &amp; Studio Access
          </p>
          <h2 className="editorial-display text-3xl sm:text-4xl text-[#0A0A0A] mt-1">
            XAPIC ACCOUNT
          </h2>

          {/* Tab Switcher */}
          <div className="grid grid-cols-2 mt-5 border border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrorMessage(null);
              }}
              className={`py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                tab === 'signin'
                  ? 'bg-[#0A0A0A] text-white font-semibold'
                  : 'bg-white text-[#525252] hover:text-[#0A0A0A]'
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
              className={`py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                tab === 'register'
                  ? 'bg-[#0A0A0A] text-white font-semibold'
                  : 'bg-white text-[#525252] hover:text-[#0A0A0A]'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5">
          {errorMessage && (
            <div className="p-3 bg-[#FFF5F5] border border-[#A80008] text-xs text-[#A80008] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {tab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or customer"
                  autoFocus
                  required
                  className="w-full px-3.5 py-2.5 border border-[#D4D4D4] text-sm font-mono text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full px-3.5 pr-10 py-2.5 border border-[#D4D4D4] text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#737373] hover:text-[#0A0A0A] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-5 bg-[#0A0A0A] hover:bg-[#A80008] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Verifying...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arun Kumar"
                  className="w-full px-3.5 py-2.5 border border-[#D4D4D4] text-sm text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  placeholder="arunkumar"
                  required
                  className="w-full px-3.5 py-2.5 border border-[#D4D4D4] text-sm font-mono text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 border border-[#D4D4D4] text-sm text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    required
                    className="w-full px-3.5 pr-10 py-2.5 border border-[#D4D4D4] text-sm text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#737373] hover:text-[#0A0A0A] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-5 bg-[#0A0A0A] hover:bg-[#A80008] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Creating...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Fill Test Credentials */}
          <div className="pt-4 border-t border-[#E5E5E5]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-2.5">
              Quick Access Accounts
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => selectDemoAccount('admin')}
                className="p-3 border border-[#E5E5E5] hover:border-[#0A0A0A] text-left transition-colors cursor-pointer"
              >
                <span className="block text-xs font-semibold text-[#0A0A0A]">Admin Hub</span>
                <span className="block font-mono text-[10px] text-[#737373] mt-0.5">
                  admin / xapic@2025
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectDemoAccount('customer')}
                className="p-3 border border-[#E5E5E5] hover:border-[#0A0A0A] text-left transition-colors cursor-pointer"
              >
                <span className="block text-xs font-semibold text-[#0A0A0A]">Customer</span>
                <span className="block font-mono text-[10px] text-[#737373] mt-0.5">
                  customer / xapic123
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
