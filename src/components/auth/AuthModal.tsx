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

      <div className="relative bg-white text-black border border-[#E5E5E5] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Header */}
        <div className="p-6 sm:p-7 border-b border-[#E5E5E5] bg-[#F4F4F4] relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-[#5A5A5A] hover:text-black cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <p className="text-[11px] uppercase tracking-[0.18em] text-[#FD4900] font-semibold">
            Client &amp; Studio Access
          </p>
          <h2 className="editorial-display text-2xl sm:text-3xl text-black mt-1">
            XAPIC Account
          </h2>

          {/* Segmented Tab Switcher */}
          <div className="grid grid-cols-2 mt-5 p-1 bg-[#E5E5E5]">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                tab === 'signin'
                  ? 'bg-black text-white'
                  : 'text-[#5A5A5A] hover:text-black'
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
              className={`py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                tab === 'register'
                  ? 'bg-black text-white'
                  : 'text-[#5A5A5A] hover:text-black'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {errorMessage && (
            <div className="p-3.5 bg-[#FFF5F2] border border-[#FD4900] text-xs text-[#FD4900] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {tab === 'admin-setup' ? (
            <form onSubmit={handleAdminSetup} className="space-y-4">
              <div className="p-4 bg-[#F4F4F4] border border-[#E5E5E5] text-xs text-[#5A5A5A] flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#FD4900] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-black">First-Time Admin Setup</p>
                  <p className="mt-0.5 leading-relaxed">
                    Set a password for the <strong className="text-black">admin</strong>{' '}
                    account to unlock your studio catalog and order hub.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1.5">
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
                    className="w-full px-4 pr-10 py-3 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black placeholder:text-[#8E8E8E] focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5A5A5A] hover:text-black cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter admin password"
                  required
                  className="w-full px-4 py-3 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black placeholder:text-[#8E8E8E] focus:outline-none focus:border-black"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Configuring...' : 'Set Admin Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : tab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  autoFocus
                  required
                  className="w-full px-4 py-3 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black placeholder:text-[#8E8E8E] focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full px-4 pr-10 py-3 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black placeholder:text-[#8E8E8E] focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5A5A5A] hover:text-black cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Verifying...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arun Kumar"
                  className="w-full px-4 py-2.5 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  placeholder="arunkumar"
                  required
                  className="w-full px-4 py-2.5 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-2.5 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A5A] mb-1">
                  Password (min 6 chars)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    className="w-full px-4 pr-10 py-2.5 bg-[#F4F4F4] border border-[#E5E5E5] text-sm text-black focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5A5A5A] hover:text-black cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 bg-black hover:bg-[#FD4900] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Creating...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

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
                className="w-full p-3.5 border border-[#E5E5E5] hover:border-black text-left transition-colors cursor-pointer flex items-center justify-between bg-[#F4F4F4]"
              >
                <div>
                  <span className="block text-xs font-semibold text-black">
                    First-Time Admin Setup
                  </span>
                  <span className="block text-[11px] text-[#5A5A5A] mt-0.5">
                    Create your admin password to unlock Operations Hub
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#FD4900]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
