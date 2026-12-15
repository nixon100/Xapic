import React, { useState, useEffect } from 'react';
import { X, ArrowRight, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { AuthUser } from '../../types';
import {
  claimAdminAccount,
  getAdminStatus,
  loginUser,
  registerUser,
} from '../../services/api';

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
  const [tab, setTab] = useState<'signin' | 'register' | 'admin-setup'>('signin');
  const [username, setUsername] = useState(initialAdminHint ? 'admin' : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    getAdminStatus().then(({ adminConfigured: configured }) => {
      if (cancelled) return;
      setAdminConfigured(configured);
      if (initialAdminHint) {
        setUsername('admin');
        setPassword('');
        setConfirmPassword('');
        setTab(configured ? 'signin' : 'admin-setup');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, initialAdminHint]);

  useEffect(() => {
    setErrorMessage(null);
  }, [username, password, confirmPassword, tab]);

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
        role: result.user.role === 'admin' ? 'admin' : 'user',
        email: result.user.email,
        phoneNumber: result.user.phoneNumber,
        isLoggedIn: true,
        loginTime: result.user.loginTime || new Date().toLocaleTimeString(),
      };
      setPassword('');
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
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters');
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
        role: 'user',
        email: result.user.email,
        isLoggedIn: true,
        loginTime: result.user.loginTime || new Date().toLocaleTimeString(),
      };
      setPassword('');
      onShowToast(`Welcome to XAPIC, ${authUser.name}. Account created.`);
      onLoginSuccess(authUser, false);
    } else {
      setErrorMessage(result.message || 'Could not register account. Try another username.');
    }
  };

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 6) {
      setErrorMessage('Admin password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const result = await claimAdminAccount(password);
    setIsLoading(false);

    if (result.success && result.user) {
      setAdminConfigured(true);
      setPassword('');
      setConfirmPassword('');
      const authUser: AuthUser = {
        username: result.user.username,
        name: result.user.name || 'Tiruppur Mill Administrator',
        role: 'admin',
        email: result.user.email,
        isLoggedIn: true,
        loginTime: result.user.loginTime || new Date().toLocaleTimeString(),
      };
      onShowToast('Admin password configured. Welcome to XAPIC Operations Hub.');
      onLoginSuccess(authUser, true);
    } else {
      setErrorMessage(result.message || 'Could not set up admin password');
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

          {tab === 'admin-setup' ? (
            <form onSubmit={handleAdminSetup} className="space-y-4">
              <div className="p-3.5 bg-[#F5F7FA] border border-[#D4D4D4] text-xs text-[#262626] flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0A0A0A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0A0A0A]">First-Time Admin Setup</p>
                  <p className="text-[#525252] mt-0.5">
                    Set a password for the <span className="font-mono font-semibold">admin</span> account to unlock the Operations Hub.
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Admin Password (min 6 chars)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong admin password"
                    autoFocus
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

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter admin password"
                  required
                  className="w-full px-3.5 py-2.5 border border-[#D4D4D4] text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-5 bg-[#0A0A0A] hover:bg-[#1D4ED8] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Configuring...' : 'Set Admin Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : tab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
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
                className="w-full py-3 px-5 bg-[#0A0A0A] hover:bg-[#1D4ED8] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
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
                    placeholder="Minimum 6 characters"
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
                className="w-full py-3 px-5 bg-[#0A0A0A] hover:bg-[#1D4ED8] text-white font-mono text-xs uppercase tracking-[0.16em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Creating...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* First-time Admin Claim Option (only shown before admin is configured) */}
          {!adminConfigured && tab !== 'admin-setup' && (
            <div className="pt-4 border-t border-[#E5E5E5]">
              <button
                type="button"
                onClick={() => {
                  setTab('admin-setup');
                  setPassword('');
                  setConfirmPassword('');
                  setErrorMessage(null);
                }}
                className="w-full p-3 border border-[#0A0A0A] hover:bg-[#F5F5F5] text-left transition-colors cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="block text-xs font-semibold text-[#0A0A0A]">
                    First-Time Admin Setup
                  </span>
                  <span className="block font-mono text-[10px] text-[#525252] mt-0.5">
                    Create your admin password to unlock Operations Hub
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0A0A0A]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
