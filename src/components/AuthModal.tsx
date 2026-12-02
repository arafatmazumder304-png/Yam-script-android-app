import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  X,
  AlertCircle,
  Loader2,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

type AuthTab = 'login' | 'register';

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  barColor: string;
  textColor: string;
} {
  if (!password) {
    return { score: 0, label: '', barColor: 'bg-slate-800', textColor: 'text-slate-500' };
  }
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { score: 1, label: 'Weak', barColor: 'bg-rose-500', textColor: 'text-rose-400' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-400' };
  }
  if (score === 3) {
    return { score: 3, label: 'Good', barColor: 'bg-sky-500', textColor: 'text-sky-400' };
  }
  return { score: 4, label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-400' };
}

interface AuthPanelProps {
  onClose?: () => void;
  showCloseButton?: boolean;
  initialTab?: AuthTab;
}

export const AuthPanel: React.FC<AuthPanelProps> = ({
  onClose,
  showCloseButton = false,
  initialTab = 'login',
}) => {
  const {
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendPasswordReset,
    isFirebaseAuthLoading,
    isManualAuthLoading,
    authError,
    clearAuthError,
    settings,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const isBusy = isFirebaseAuthLoading || isManualAuthLoading;
  const visibleError = localError || authError;
  const passwordStrength = getPasswordStrength(regPassword);

  useEffect(() => {
    setLocalError(null);
    setLocalSuccess(null);
  }, [activeTab, isForgotPassword]);

  const handleTabChange = (tab: AuthTab) => {
    if (isBusy) return;
    clearAuthError();
    setLocalError(null);
    setLocalSuccess(null);
    setIsForgotPassword(false);
    setActiveTab(tab);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setLocalError(null);
    setLocalSuccess(null);
    clearAuthError();

    if (!loginEmail.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (!loginPassword) {
      setLocalError('Please enter your password.');
      return;
    }

    await loginWithEmail(loginEmail, loginPassword);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setLocalError(null);
    setLocalSuccess(null);
    clearAuthError();

    if (regName.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!regEmail.trim()) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setLocalError('Passwords do not match. Please re-enter them.');
      return;
    }

    await registerWithEmail({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
    });
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setLocalError(null);
    setLocalSuccess(null);
    clearAuthError();

    const targetEmail = resetEmail.trim() || loginEmail.trim();
    if (!targetEmail) {
      setLocalError('Please enter your registered email address.');
      return;
    }

    const result = await sendPasswordReset(targetEmail);
    if (result.success) {
      setLocalSuccess(result.message);
    } else {
      setLocalError(result.message);
    }
  };

  const handleGoogleClick = async () => {
    if (isBusy) return;
    setLocalError(null);
    setLocalSuccess(null);
    await loginWithGoogle();
  };

  const headingTitle = isForgotPassword
    ? 'Reset password'
    : activeTab === 'login'
      ? 'Welcome back'
      : 'Create your account';

  const headingSubtitle = isForgotPassword
    ? 'Enter your account email to recover access.'
    : activeTab === 'login'
      ? `Sign in to ${settings.websiteName} to track orders and vouchers.`
      : `Join ${settings.websiteName} for express checkout and order tracking.`;

  return (
    <div className="relative w-full max-w-md bg-slate-950 border border-slate-800/90 rounded-3xl shadow-2xl overflow-hidden">
      {/* Subtle top surface accent */}
      <div className="px-6 pt-6 pb-5 bg-gradient-to-b from-slate-900/80 to-slate-950 border-b border-slate-800/80">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={settings.logoUrl || '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png'}
              alt={settings.websiteName}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallbackApplied) {
                  img.dataset.fallbackApplied = '1';
                  img.src = '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png';
                }
              }}
              className="w-11 h-11 rounded-2xl object-cover border border-slate-700/80 shadow-md shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-indigo-400 uppercase truncate">
                {settings.websiteName}
              </p>
              <h3 className="text-xl font-extrabold text-white tracking-tight truncate">
                {headingTitle}
              </h3>
            </div>
          </div>

          {showCloseButton && onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              aria-label="Close sign-in dialog"
              className="w-10 h-10 -mr-1 -mt-1 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors disabled:opacity-50 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mt-2.5">
          {headingSubtitle}
        </p>

        {/* Segmented Mode Switcher */}
        {!isForgotPassword && (
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 mt-4 bg-slate-900 rounded-xl border border-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => handleTabChange('login')}
              disabled={isBusy}
              className={`min-h-[40px] px-3 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => handleTabChange('register')}
              disabled={isBusy}
              className={`min-h-[40px] px-3 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>
        )}
      </div>

      {/* Form Body */}
      <div className="p-6 space-y-5">
        {visibleError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{visibleError}</span>
          </div>
        )}

        {localSuccess && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{localSuccess}</span>
          </div>
        )}

        {/* Forgot Password Flow */}
        {isForgotPassword ? (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-reset-email" className="block text-xs font-semibold text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-reset-email"
                  type="email"
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full min-h-[48px] py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-70 cursor-pointer"
            >
              {isManualAuthLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsForgotPassword(false)}
              disabled={isBusy}
              className="w-full min-h-[40px] py-2 text-xs font-semibold text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          </form>
        ) : activeTab === 'login' ? (
          /* Manual Sign In Form */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-login-email" className="block text-xs font-semibold text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-login-email"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="you@example.com"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="auth-login-password" className="block text-xs font-semibold text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(loginEmail);
                    setIsForgotPassword(true);
                  }}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-login-password"
                  type={showLoginPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full min-h-[46px] pl-10 pr-11 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white absolute right-1 top-1/2 -translate-y-1/2 rounded-lg transition-colors cursor-pointer"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full min-h-[48px] py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isManualAuthLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* Manual Create Account Form */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <label htmlFor="auth-reg-name" className="block text-xs font-semibold text-slate-300">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-reg-name"
                  type="text"
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Your full name"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="auth-reg-email" className="block text-xs font-semibold text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-reg-email"
                    type="email"
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-reg-phone" className="block text-xs font-semibold text-slate-300">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-reg-phone"
                    type="tel"
                    autoComplete="tel"
                    value={regPhone}
                    onChange={(e) => {
                      setRegPhone(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder="01XXXXXXXXX"
                    className="w-full min-h-[44px] pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-reg-password" className="block text-xs font-semibold text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-reg-password"
                  type={showRegPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword((prev) => !prev)}
                  aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white absolute right-1 top-1/2 -translate-y-1/2 rounded-lg transition-colors cursor-pointer"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {regPassword && (
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex-1 grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 rounded-full transition-colors ${
                          step <= passwordStrength.score ? passwordStrength.barColor : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-[11px] font-semibold ${passwordStrength.textColor}`}>
                    {passwordStrength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-reg-confirm" className="block text-xs font-semibold text-slate-300">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-reg-confirm"
                  type={showRegConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={regConfirmPassword}
                  onChange={(e) => {
                    setRegConfirmPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Re-enter your password"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowRegConfirm((prev) => !prev)}
                  aria-label={showRegConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white absolute right-1 top-1/2 -translate-y-1/2 rounded-lg transition-colors cursor-pointer"
                >
                  {showRegConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {regConfirmPassword && regPassword !== regConfirmPassword && (
                <p className="text-[11px] text-rose-400">Passwords do not match.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full min-h-[48px] py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isManualAuthLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Divider + Continue with Google */}
        {!isForgotPassword && (
          <>
            <div className="relative flex items-center">
              <div className="flex-1 border-t border-slate-800" />
              <span className="px-3 text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Or continue with
              </span>
              <div className="flex-1 border-t border-slate-800" />
            </div>

            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={isBusy}
              className="w-full min-h-[48px] py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isFirebaseAuthLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                  <span>Connecting to Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span className="whitespace-nowrap">Continue with Google</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    isFirebaseAuthLoading,
    isManualAuthLoading,
    clearAuthError,
  } = useStore();

  if (!isAuthModalOpen) return null;

  const isBusy = isFirebaseAuthLoading || isManualAuthLoading;

  const handleClose = () => {
    if (isBusy) return;
    clearAuthError();
    setIsAuthModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or create account"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-xs"
      />
      <div className="relative w-full max-w-md my-auto z-10 max-h-[94vh] overflow-y-auto rounded-3xl">
        <AuthPanel showCloseButton onClose={handleClose} />
      </div>
    </div>
  );
};
