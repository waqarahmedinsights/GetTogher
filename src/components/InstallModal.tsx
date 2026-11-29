import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Globe,
  Lock,
  Mail,
  Phone,
  QrCode,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { GetTogetherLogo } from './GetTogetherLogo';
import { LoggedInUser } from './ShareLoginModal';
import { AppleIcon, GooglePlayIcon, StorePlatform } from './StoreButtons';

export type InstallModalTab = StorePlatform | 'signup';

interface InstallModalProps {
  open: boolean;
  initialPlatform: InstallModalTab;
  signupReason?: string | null;
  signedUpUser?: LoggedInUser | null;
  onSignupSuccess?: (user: LoggedInUser) => void;
  onLogout?: () => void;
  onClose: () => void;
}

export function InstallModal({
  open,
  initialPlatform,
  signupReason = null,
  signedUpUser = null,
  onSignupSuccess,
  onLogout,
  onClose,
}: InstallModalProps) {
  const [platform, setPlatform] = useState<InstallModalTab>(initialPlatform);
  const [copiedLink, setCopiedLink] = useState(false);

  // App Sign-Up Flow State (Google & Phone + 6-Digit OTP)
  const [authMethod, setAuthMethod] = useState<'google' | 'phone'>('google');
  const [fullName, setFullName] = useState('Adina Abid');
  const [email, setEmail] = useState('adinaabidkz@gmail.com');
  const [countryCode, setCountryCode] = useState('+92');
  const [phoneNumber, setPhoneNumber] = useState('300 4581920');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpPreviewHint, setOtpPreviewHint] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setPlatform(initialPlatform);
    setCopiedLink(false);
    setAuthError(null);
  }, [initialPlatform, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleCopyUrl = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('https://gettogether.appsnation.net/').catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleGoogleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: fullName.trim() }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Please enter a valid Google email.');
        return;
      }
      onSignupSuccess?.(json.user);
    } catch {
      onSignupSuccess?.({
        name: fullName.trim() || email.split('@')[0],
        method: `Google · ${email.trim()}`,
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtp = async () => {
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${phoneNumber.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const json = (await res.json()) as { sent?: boolean; previewOtp?: string; error?: string };
      if (!res.ok || !json.sent) {
        setAuthError(json.error || 'Enter a valid mobile number to receive OTP.');
        return;
      }
      setOtpSent(true);
      setOtpPreviewHint(json.previewOtp || null);
      if (json.previewOtp) setOtpCode(json.previewOtp);
    } catch {
      setAuthError('Could not reach OTP service. Please retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${phoneNumber.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, otp: otpCode.trim(), name: fullName.trim() }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Invalid 6-digit verification code.');
        return;
      }
      onSignupSuccess?.(json.user);
    } catch {
      setAuthError('Verification failed. Please resend OTP.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#4a0c16] text-white px-6 py-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <GetTogetherLogo variant="light" size="sm" showText={false} />
                <div>
                  <h2 id="install-dialog-title" className="font-serif text-xl font-bold">
                    {platform === 'signup'
                      ? 'Sign Up in GetTogether App'
                      : 'Get GetTogether on Your Device'}
                  </h2>
                  <p className="text-xs text-[#ecd9e0]">
                    {platform === 'signup'
                      ? 'Design freely on landing page · Sign up in app to invite & manage RSVPs'
                      : 'App Store (iOS) · Google Play (Android) · Direct Web App'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform Switcher Tabs */}
            <div className="px-6 pt-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl">
                <button
                  type="button"
                  onClick={() => setPlatform('signup')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-editorial cursor-pointer whitespace-nowrap ${
                    platform === 'signup'
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5 shrink-0" />
                  <span>App Sign Up</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlatform('ios')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-editorial cursor-pointer whitespace-nowrap ${
                    platform === 'ios'
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  <AppleIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>iOS App</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlatform('android')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-editorial cursor-pointer whitespace-nowrap ${
                    platform === 'android'
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  <GooglePlayIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Android</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlatform('web')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-editorial cursor-pointer whitespace-nowrap ${
                    platform === 'web'
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>Web App</span>
                </button>
              </div>
            </div>

            {/* Panel Body */}
            <div className="p-6">
              <AnimatePresence mode="wait">
                {platform === 'signup' && (
                  <motion.div
                    key="modal-signup"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {signedUpUser ? (
                      <div className="bg-[#ecfdf5] border border-[#0e7a5f]/30 rounded-xl p-5 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <ShieldCheck className="w-5 h-5 text-[#0e7a5f] shrink-0" aria-hidden="true" />
                            <div>
                              <div className="text-sm font-bold text-[#211a1c]">
                                Signed In to GetTogether App ({signedUpUser.name})
                              </div>
                              <div className="text-xs text-[#5e5257]">{signedUpUser.method}</div>
                            </div>
                          </div>
                          {onLogout && (
                            <button
                              type="button"
                              onClick={onLogout}
                              className="text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer"
                            >
                              Sign Out
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-[#5e5257]">
                          Your GetTogether App account is active — you can now send invitations,
                          collect live RSVPs, book vendors, and share guest webviews.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="bg-[#fdf8f5] border border-[#dcba6d]/60 rounded-xl p-4 flex items-start gap-3">
                          <Lock className="w-5 h-5 text-[#6d1220] shrink-0 mt-0.5" aria-hidden="true" />
                          <div className="text-xs sm:text-sm text-[#5e5257] leading-relaxed">
                            <strong className="text-[#211a1c] block mb-0.5">
                              {signupReason || 'Sign up in the GetTogether App to continue'}
                            </strong>
                            Landing page features and card studio let you design &amp; preview freely.
                            Create your GetTogether App account below (or download on iOS/Android) to
                            send invites, publish guest links, and confirm RSVPs.
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl">
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMethod('google');
                              setAuthError(null);
                            }}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                              authMethod === 'google'
                                ? 'bg-[#6d1220] text-white shadow-sm'
                                : 'text-[#5e5257] hover:text-[#211a1c]'
                            }`}
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Sign Up with Google</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMethod('phone');
                              setAuthError(null);
                            }}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                              authMethod === 'phone'
                                ? 'bg-[#6d1220] text-white shadow-sm'
                                : 'text-[#5e5257] hover:text-[#211a1c]'
                            }`}
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Phone + 6-Digit OTP</span>
                          </button>
                        </div>

                        {authMethod === 'google' ? (
                          <form onSubmit={handleGoogleSignup} className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                                  Host / Family Name
                                </span>
                                <input
                                  type="text"
                                  value={fullName}
                                  onChange={(e) => setFullName(e.target.value)}
                                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-xl text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                                />
                              </label>
                              <label className="block">
                                <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                                  Google Email Address
                                </span>
                                <input
                                  type="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-xl text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                                />
                              </label>
                            </div>

                            {authError && (
                              <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-lg px-3 py-2">
                                {authError}
                              </div>
                            )}

                            <button
                              type="submit"
                              disabled={authBusy}
                              className="w-full min-h-[46px] py-3 px-5 rounded-xl text-sm font-semibold text-[#211a1c] bg-white border border-[#d6ccce] hover:border-[#6d1220] hover:bg-[#fdf8f5] transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2.5 disabled:opacity-60"
                            >
                              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                                <path
                                  fill="#EA4335"
                                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                                />
                                <path
                                  fill="#4285F4"
                                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                                />
                                <path
                                  fill="#FBBC05"
                                  d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.1-1.7.4-2.5L1.6 7C.6 8.8 0 10.8 0 13s.6 4.2 1.6 6l3.7-2.8z"
                                />
                                <path
                                  fill="#34A853"
                                  d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
                                />
                              </svg>
                              <span>
                                {authBusy
                                  ? 'Signing in with Google...'
                                  : 'Continue with Google & Open App'}
                              </span>
                            </button>
                          </form>
                        ) : (
                          <form onSubmit={handleVerifyOtp} className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                                  Host / Family Name
                                </span>
                                <input
                                  type="text"
                                  value={fullName}
                                  onChange={(e) => setFullName(e.target.value)}
                                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-xl text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                                />
                              </label>
                              <div>
                                <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                                  Mobile Number
                                </span>
                                <div className="flex gap-1.5">
                                  <select
                                    value={countryCode}
                                    onChange={(e) => setCountryCode(e.target.value)}
                                    aria-label="Country calling code"
                                    className="px-2 py-2 text-xs bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl text-[#211a1c] font-mono tabular-nums focus:outline-none focus:border-[#6d1220]"
                                  >
                                    <option value="+92">+92</option>
                                    <option value="+91">+91</option>
                                    <option value="+971">+971</option>
                                    <option value="+44">+44</option>
                                    <option value="+1">+1</option>
                                  </select>
                                  <input
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => {
                                      setPhoneNumber(e.target.value);
                                      setOtpSent(false);
                                    }}
                                    className="flex-1 px-3 py-2 text-sm bg-white border border-[#e9e1e2] rounded-xl text-[#211a1c] font-mono tabular-nums focus:outline-none focus:border-[#6d1220]"
                                  />
                                </div>
                              </div>
                            </div>

                            {!otpSent ? (
                              <button
                                type="button"
                                disabled={authBusy}
                                onClick={handleSendOtp}
                                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-sm font-semibold text-[#2d1a04] bg-gold-gradient hover:brightness-105 cursor-pointer disabled:opacity-60"
                              >
                                {authBusy ? 'Sending 6-Digit OTP...' : 'Send 6-Digit App OTP'}
                              </button>
                            ) : (
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between text-xs bg-[#ecfdf5] border border-[#0e7a5f]/30 text-[#0e7a5f] rounded-lg px-3 py-2 font-medium">
                                  <span>
                                    OTP sent to {countryCode} {phoneNumber}
                                    {otpPreviewHint ? ` · Code: ${otpPreviewHint}` : ''}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleSendOtp}
                                    className="font-bold underline cursor-pointer shrink-0 ml-2"
                                  >
                                    Resend
                                  </button>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2">
                                  <input
                                    type="text"
                                    maxLength={6}
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                                    placeholder="6-digit OTP"
                                    className="sm:w-44 px-3.5 py-2.5 text-center font-mono text-base tracking-[0.25em] bg-[#fdf8f5] border border-[#6d1220] rounded-xl text-[#211a1c] tabular-nums focus:outline-none"
                                  />
                                  <button
                                    type="submit"
                                    disabled={authBusy}
                                    className="flex-1 min-h-[44px] py-2.5 px-5 rounded-xl text-sm font-semibold text-white bg-maroon-gradient hover:brightness-110 cursor-pointer disabled:opacity-60"
                                  >
                                    {authBusy ? 'Verifying...' : 'Verify OTP & Continue'}
                                  </button>
                                </div>
                              </div>
                            )}

                            {authError && (
                              <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-lg px-3 py-2">
                                {authError}
                              </div>
                            )}
                          </form>
                        )}
                      </>
                    )}
                  </motion.div>
                )}

                {platform === 'ios' && (
                  <motion.div
                    key="modal-ios"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#211a1c] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <AppleIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-serif text-lg font-bold text-[#211a1c]">
                          GetTogether for iPhone &amp; iPad
                        </div>
                        <div className="text-xs text-[#5e5257]">
                          Requires iOS 15 or later &middot; Full-screen animated cards &amp; live alerts
                        </div>
                      </div>
                    </div>

                    <ol className="text-xs sm:text-sm text-[#5e5257] space-y-2 list-decimal pl-5">
                      <li>
                        Open{' '}
                        <span className="font-semibold text-[#211a1c]">
                          gettogether.appsnation.net
                        </span>{' '}
                        in Safari on your iPhone or iPad, or search{' '}
                        <strong className="text-[#211a1c]">GetTogether</strong> on the App Store.
                      </li>
                      <li>
                        Tap the Share button at the bottom of Safari and choose &ldquo;Add to Home
                        Screen&rdquo;.
                      </li>
                      <li>Sign up seamlessly with Apple, Google, or your 6-digit phone OTP.</li>
                    </ol>
                  </motion.div>
                )}

                {platform === 'android' && (
                  <motion.div
                    key="modal-android"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white border border-[#e9e1e2] flex items-center justify-center shrink-0 shadow-sm">
                        <GooglePlayIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-serif text-lg font-bold text-[#211a1c]">
                          GetTogether for Android
                        </div>
                        <div className="text-xs text-[#5e5257]">
                          Requires Android 9 or later &middot; Google Play &amp; Direct Chrome Web App
                        </div>
                      </div>
                    </div>

                    <ol className="text-xs sm:text-sm text-[#5e5257] space-y-2 list-decimal pl-5">
                      <li>
                        Find <strong className="text-[#211a1c]">GetTogether by AppsNation</strong>{' '}
                        on Google Play or open{' '}
                        <span className="font-semibold text-[#211a1c]">
                          gettogether.appsnation.net
                        </span>{' '}
                        in Chrome.
                      </li>
                      <li>
                        Tap the Chrome menu in the top-right corner and choose &ldquo;Install
                        app&rdquo;.
                      </li>
                      <li>
                        Sign up in the app to send invites, track vendor map pins, and manage RSVPs.
                      </li>
                    </ol>
                  </motion.div>
                )}

                {platform === 'web' && (
                  <motion.div
                    key="modal-web"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#6d1220] text-[#dcba6d] flex items-center justify-center shrink-0 shadow-sm">
                        <QrCode className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-serif text-lg font-bold text-[#211a1c]">
                          Desktop &amp; Web App Portal
                        </div>
                        <div className="text-xs text-[#5e5257]">
                          Sign up once &middot; Sync invitations across iPhone, Android, and Web
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#5e5257] leading-relaxed">
                      Guests can open any invitation link or scan your card QR code directly once
                      you sign up in the GetTogether App and publish your event.
                    </p>

                    <div className="flex items-center justify-between gap-3 bg-white border border-[#e9e1e2] rounded-lg px-4 py-2.5">
                      <span className="font-mono text-xs text-[#211a1c] truncate">
                        https://gettogether.appsnation.net/
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer shrink-0"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#0e7a5f]" />
                            <span className="text-[#0e7a5f]">Copied</span>
                          </>
                        ) : (
                          <span>Copy App Link</span>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="px-6 py-4 bg-[#fdf8f5] border-t border-[#e9e1e2] flex items-center justify-between gap-4">
              <span className="text-xs text-[#5e5257]">
                All cards &amp; events sync across iPhone, Android, and Web after sign-up.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6d1220] rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
