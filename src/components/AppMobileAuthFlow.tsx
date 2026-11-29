import { ClipboardEvent, FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarHeart,
  Crown,
  Download,
  Mail,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Store,
  User,
  WifiOff,
} from 'lucide-react';
import { GetTogetherLogo } from './GetTogetherLogo';
import { LoggedInUser } from './ShareLoginModal';

interface AppMobileAuthFlowProps {
  isOnline: boolean;
  isInstalled: boolean;
  onInstallClick: () => void;
  onLoginSuccess: (user: LoggedInUser) => void;
  onQuickDemoSignIn: (mode: 'host' | 'guest', name: string, label: string) => void;
  onOpenVendorPortal: () => void;
}

type AuthStep = 'onboarding' | 'auth' | 'otp';

interface OnboardingSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  highlights: { icon: typeof Sparkles; label: string }[];
}

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'invites',
    badge: 'Royal Invitations & Motion Reveal',
    title: 'Craft Heritage Cards in One Tap',
    description:
      'Choose Muslim Nikah, Mehndi, Walima, Hindu, Sikh, Christian or Corporate themes with 3D wax-seal reveal & songs.',
    image: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
    highlights: [
      { icon: Sparkles, label: '100+ Ready Themes' },
      { icon: CalendarHeart, label: '3D Envelope Reveal' },
    ],
  },
  {
    id: 'guests',
    badge: 'Smart Guest List & Check-In QR',
    title: 'Track RSVPs, Meals & Gate Passes',
    description:
      'Invite families by WhatsApp or QR pass, manage side-by-side seating, banquet menus, budgets and gate check-in.',
    image: '/src/assets/images/einvite_emerald_mehndi_1795762529749.jpg',
    highlights: [
      { icon: QrCode, label: 'Instant QR Check-In' },
      { icon: ShieldCheck, label: 'Zero Password Login' },
    ],
  },
  {
    id: 'vendors',
    badge: 'Verified Partners & Package Deals',
    title: 'Compare Venues, Decor & Catering',
    description:
      'Browse verified marquees, photographers and makeup studios with exclusive package discounts and live chat.',
    image: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
    highlights: [
      { icon: Store, label: 'Verified Studios' },
      { icon: Crown, label: 'Package Offers' },
    ],
  },
];

export function AppMobileAuthFlow({
  isOnline,
  isInstalled,
  onInstallClick,
  onLoginSuccess,
  onQuickDemoSignIn,
  onOpenVendorPortal,
}: AppMobileAuthFlowProps) {
  const [step, setStep] = useState<AuthStep>('onboarding');
  const [slideIdx, setSlideIdx] = useState(0);
  const [authIntent, setAuthIntent] = useState<'signup' | 'signin'>('signup');
  const [accountRoleHint, setAccountRoleHint] = useState<'host' | 'guest'>('host');
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [authName, setAuthName] = useState('Adina Abid');
  const [authEmail, setAuthEmail] = useState('adinaabidkz@gmail.com');
  const [countryCode, setCountryCode] = useState('+92');
  const [authPhone, setAuthPhone] = useState('300 4581920');

  // 6 individual OTP digit boxes
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [countdownSec, setCountdownSec] = useState(300);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const otpInputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step !== 'otp') return;
    if (countdownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, countdownSec]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const openAuthScreen = (intent: 'signup' | 'signin') => {
    setAuthIntent(intent);
    setAuthError(null);
    setStep('auth');
  };

  const handleGoogleOrEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail.trim(),
          name: authName.trim() || authEmail.split('@')[0],
        }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Please enter a valid email address.');
        return;
      }
      onLoginSuccess(json.user);
    } catch {
      onLoginSuccess({
        name: authName.trim() || authEmail.split('@')[0],
        method: `Google · ${authEmail.trim()}`,
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtpAndAdvance = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${authPhone.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const json = (await res.json()) as { sent?: boolean; previewOtp?: string; error?: string };
      if (!res.ok || !json.sent) {
        setAuthError(json.error || 'Enter a valid mobile number to receive a verification code.');
        return;
      }
      setOtpHint(json.previewOtp || null);
      if (json.previewOtp && json.previewOtp.length === 6) {
        setOtpDigits(json.previewOtp.split(''));
      } else {
        setOtpDigits(['', '', '', '', '', '']);
      }
      setCountdownSec(298);
      setStep('otp');
    } catch {
      setAuthError('Could not reach OTP service. Please retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOtpDigitChange = (idx: number, rawVal: string) => {
    const clean = rawVal.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpDigits];
      next[idx] = '';
      setOtpDigits(next);
      return;
    }
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, chars.length);
      otpInputsRef.current[focusIdx]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    if (idx < 5) {
      otpInputsRef.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpInputsRef.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      e.preventDefault();
      const next = ['', '', '', '', '', ''];
      pasted.split('').forEach((c, i) => {
        next[i] = c;
      });
      setOtpDigits(next);
      otpInputsRef.current[Math.min(5, pasted.length - 1)]?.focus();
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setAuthError('Please enter all 6 digits of your verification code.');
      return;
    }
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${authPhone.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: fullPhone,
          otp: code,
          name: authName.trim() || 'Celebration Guest',
        }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Invalid 6-digit verification code.');
        return;
      }
      onLoginSuccess(json.user);
    } catch {
      setAuthError('Verification failed. Please resend OTP.');
    } finally {
      setAuthBusy(false);
    }
  };

  const activeSlide = ONBOARDING_SLIDES[slideIdx] ?? ONBOARDING_SLIDES[0];
  const maskedPhone = `${countryCode} ··· ··· ${authPhone.trim().slice(-2) || '20'}`;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#faf6f4] py-4 sm:py-8 px-3 sm:px-4 flex items-center justify-center">
      <div className="w-full max-w-[420px] space-y-3">
        {!isOnline && (
          <div className="bg-[#fffbeb] border border-[#b45309]/40 text-[#b45309] rounded-2xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Offline Mode — cached invitations remain accessible.</span>
          </div>
        )}

        <AnimatePresence mode="wait">
        {/* ================================================================
            STEP 1: INTERACTIVE 3-SLIDE MOBILE ONBOARDING
           ================================================================ */}
        {step === 'onboarding' && (
          <motion.div
            key="step-onboarding"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#e8dfe0] rounded-[28px] overflow-hidden gt-shadow-royal flex flex-col"
          >
            {/* Top Bar inside Onboarding */}
            <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
              <div className="flex items-center min-w-0">
                <GetTogetherLogo variant="maroon" size="xs" />
              </div>
              <div className="flex items-center gap-2">
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={onInstallClick}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#faf6f4] border border-[#e8dfe0] text-[11px] font-semibold text-[#6d1220] hover:border-[#6d1220] cursor-pointer"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    <span>App</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openAuthScreen('signin')}
                  className="text-xs font-bold text-[#6d1220] px-2 py-1 rounded-lg hover:bg-[#fdf0f3] cursor-pointer"
                >
                  Skip
                </button>
              </div>
            </div>

            {/* Artwork Banner */}
            <div className="px-4 pt-1">
              <div className="relative h-44 sm:h-48 rounded-2xl overflow-hidden border border-[#e8dfe0] bg-[#4a0c16]">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#360710]/90 via-black/25 to-transparent flex flex-col justify-end p-4 text-white">
                  <span className="inline-flex w-fit items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#dcba6d]/20 border border-[#dcba6d]/50 text-[#dcba6d] text-[10px] font-bold mb-1.5">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>{activeSlide.badge}</span>
                  </span>
                  <h1 className="font-serif text-xl font-bold leading-snug text-white">
                    {activeSlide.title}
                  </h1>
                </div>
              </div>
            </div>

            {/* Body Content & Controls */}
            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm text-[#5c5054] leading-relaxed text-center">
                {activeSlide.description}
              </p>

              {/* Feature Chips with Crisp Icons */}
              <div className="grid grid-cols-2 gap-2">
                {activeSlide.highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="px-3 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center gap-2 text-[11px] font-semibold text-[#1e1719]"
                    >
                      <span className="w-6 h-6 rounded-lg bg-[#6d1220] text-[#dcba6d] flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Slide Dots + Next/Prev Row */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={slideIdx === 0}
                  onClick={() => setSlideIdx((prev) => Math.max(0, prev - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#5c5054] hover:text-[#6d1220] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <div className="flex items-center gap-1.5" role="tablist" aria-label="Onboarding slides">
                  {ONBOARDING_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}: ${s.title}`}
                      onClick={() => setSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        slideIdx === idx ? 'w-6 bg-[#6d1220]' : 'w-2 bg-[#d8ccce]'
                      }`}
                    />
                  ))}
                </div>

                {slideIdx < ONBOARDING_SLIDES.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => Math.min(ONBOARDING_SLIDES.length - 1, prev + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#0e7a5f] px-2">Ready</span>
                )}
              </div>

              {/* Primary CTAs */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => openAuthScreen('signup')}
                  className="w-full min-h-[46px] py-2.5 px-6 rounded-full bg-maroon-gradient text-white text-sm font-bold gt-shadow-card gt-shimmer-btn gt-tactile hover:brightness-110 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>Get Started &mdash; Create Account</span>
                  <ArrowRight className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthScreen('signin')}
                  className="w-full min-h-[44px] py-2.5 px-6 rounded-full bg-white border border-[#6d1220]/45 text-[#6d1220] text-xs sm:text-sm font-bold hover:bg-[#fdf0f3] cursor-pointer"
                >
                  I already have an account (Sign In)
                </button>
              </div>

              {/* Quick 1-Tap Entry Shortcuts */}
              <div className="pt-3 border-t border-[#e8dfe0] space-y-2">
                <div className="text-[11px] font-semibold text-[#5c5054] text-center">
                  Instant Preview Access
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onQuickDemoSignIn('host', 'Omer & Saira (Host)', 'Host Account')
                    }
                    className="min-h-[44px] px-3 py-2 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] flex items-center gap-2 text-left cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-xl bg-[#6d1220] text-[#dcba6d] flex items-center justify-center shrink-0">
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#6d1220] truncate">Host Mode</div>
                      <div className="text-[10px] text-[#5c5054] truncate">Manage Events</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onQuickDemoSignIn('guest', 'Adina Malik (Guest)', 'Guest Pass')
                    }
                    className="min-h-[44px] px-3 py-2 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#0e7a5f] flex items-center gap-2 text-left cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-xl bg-[#ecfdf5] text-[#0e7a5f] border border-[#0e7a5f]/25 flex items-center justify-center shrink-0">
                      <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0e7a5f] truncate">Guest Pass</div>
                      <div className="text-[10px] text-[#5c5054] truncate">Scan QR &amp; RSVP</div>
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenVendorPortal}
                  className="w-full py-2 px-3 rounded-xl bg-[#fdf8f5] border border-[#e8dfe0] hover:border-[#c19a4b] text-xs font-semibold text-[#4a0c16] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5 text-[#c19a4b]" aria-hidden="true" />
                  <span>Vendor Partner Portal &rarr;</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================================================================
            STEP 2: CLEAN SIGN IN / CREATE ACCOUNT UI
           ================================================================ */}
        {step === 'auth' && (
          <motion.div
            key="step-auth"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#e8dfe0] rounded-[28px] overflow-hidden gt-shadow-royal"
          >
            {/* Compact Hero Header */}
            <div className="relative h-28 bg-[#4a0c16]">
              <img
                src="/src/assets/images/vendor_marquee_hall_1795762602462.jpg"
                alt="Welcome to GetTogether"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#360710] via-[#360710]/45 to-transparent p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep('onboarding')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 border border-white/20 text-[11px] font-semibold text-white hover:bg-black/60 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                    <span>Onboarding</span>
                  </button>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#dcba6d]/20 border border-[#dcba6d]/50 text-[#dcba6d] text-[10px] font-bold">
                    Zero Password
                  </span>
                </div>

                <div>
                  <h1 className="font-serif text-xl font-bold text-white leading-tight">
                    {authIntent === 'signup' ? 'Create Your Account' : 'Welcome Back'}
                  </h1>
                  <p className="text-[11px] text-[#ecd9e0]">
                    {authIntent === 'signup'
                      ? 'Start crafting digital invitations & guest lists.'
                      : 'Sign in with your mobile OTP or Google email.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* Segmented Toggle: Sign Up vs Sign In */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthIntent('signup');
                    setAuthError(null);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    authIntent === 'signup'
                      ? 'bg-[#6d1220] text-white shadow-xs'
                      : 'text-[#5c5054] hover:text-[#1e1719]'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthIntent('signin');
                    setAuthError(null);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    authIntent === 'signin'
                      ? 'bg-[#6d1220] text-white shadow-xs'
                      : 'text-[#5c5054] hover:text-[#1e1719]'
                  }`}
                >
                  Sign In
                </button>
              </div>

              {/* Clean Method Selector: Phone OTP vs Email/Google */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('phone');
                    setAuthError(null);
                  }}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    authMethod === 'phone'
                      ? 'bg-[#fdf0f3] border-[#6d1220] text-[#6d1220]'
                      : 'bg-white border-[#e8dfe0] text-[#5c5054] hover:border-[#6d1220]/40'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Phone OTP</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('email');
                    setAuthError(null);
                  }}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    authMethod === 'email'
                      ? 'bg-[#fdf0f3] border-[#6d1220] text-[#6d1220]'
                      : 'bg-white border-[#e8dfe0] text-[#5c5054] hover:border-[#6d1220]/40'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Google / Email</span>
                </button>
              </div>

              {/* Role Intent Pill for New Signups */}
              {authIntent === 'signup' && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]">
                  <span className="text-[11px] font-semibold text-[#5c5054]">I am joining as:</span>
                  <div className="flex items-center gap-1.5">
                    {(['host', 'guest'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setAccountRoleHint(r)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                          accountRoleHint === r
                            ? 'bg-[#4a0c16] text-[#dcba6d]'
                            : 'bg-white text-[#5c5054] border border-[#e8dfe0]'
                        }`}
                      >
                        {r === 'host' ? 'Event Host' : 'Guest'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {authMethod === 'phone' ? (
                <form onSubmit={handleSendOtpAndAdvance} className="space-y-3">
                  {authIntent === 'signup' && (
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-[#5c5054] mb-1">
                        Full Name
                      </span>
                      <div className="relative">
                        <User
                          className="w-4 h-4 text-[#6d1220]/70 absolute left-3.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Adina Abid"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl text-[#1e1719] focus:outline-none focus:border-[#6d1220] focus:bg-white"
                        />
                      </div>
                    </label>
                  )}

                  <label className="block">
                    <span className="block text-[11px] font-semibold text-[#5c5054] mb-1">
                      Mobile Number
                    </span>
                    <div className="flex gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        aria-label="Country calling code"
                        className="px-2.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-semibold text-[#1e1719] focus:outline-none focus:border-[#6d1220]"
                      >
                        <option value="+92">PK +92</option>
                        <option value="+91">IN +91</option>
                        <option value="+971">AE +971</option>
                        <option value="+44">UK +44</option>
                        <option value="+1">US +1</option>
                      </select>
                      <div className="relative flex-1">
                        <Phone
                          className="w-4 h-4 text-[#6d1220]/70 absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="tel"
                          required
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          placeholder="300 4581920"
                          className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono text-[#1e1719] focus:outline-none focus:border-[#6d1220] focus:bg-white"
                        />
                      </div>
                    </div>
                  </label>

                  {authError && (
                    <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-3.5 py-2">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full min-h-[46px] py-2.5 px-6 rounded-full bg-maroon-gradient text-white text-sm font-bold gt-shadow-card gt-shimmer-btn gt-tactile cursor-pointer hover:brightness-110 disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                    <span>
                      {authBusy
                        ? 'Sending 6-Digit Code...'
                        : authIntent === 'signup'
                        ? 'Send Verification Code'
                        : 'Sign In with OTP'}
                    </span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleGoogleOrEmailSignIn} className="space-y-3">
                  {authIntent === 'signup' && (
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-[#5c5054] mb-1">
                        Full Name
                      </span>
                      <div className="relative">
                        <User
                          className="w-4 h-4 text-[#6d1220]/70 absolute left-3.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Adina Abid"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl text-[#1e1719] focus:outline-none focus:border-[#6d1220] focus:bg-white"
                        />
                      </div>
                    </label>
                  )}

                  <label className="block">
                    <span className="block text-[11px] font-semibold text-[#5c5054] mb-1">
                      Google / Email Address
                    </span>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-[#6d1220]/70 absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl text-[#1e1719] focus:outline-none focus:border-[#6d1220] focus:bg-white"
                      />
                    </div>
                  </label>

                  {authError && (
                    <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-3.5 py-2">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full min-h-[46px] py-2.5 px-6 rounded-full bg-maroon-gradient text-white text-sm font-bold gt-shadow-card gt-shimmer-btn gt-tactile cursor-pointer hover:brightness-110 disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                    <span>
                      {authBusy
                        ? 'Signing in...'
                        : authIntent === 'signup'
                        ? 'Create Account with Email'
                        : 'Continue with Google / Email'}
                    </span>
                  </button>
                </form>
              )}

              <div className="rounded-xl bg-[#fdf8f5] border border-[#e8dfe0] px-3.5 py-2.5 text-[11px] text-[#5c5054] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0e7a5f] shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#1e1719]">No password needed.</strong> Instant one-time
                  verification keeps your events safe.
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================================================================
            STEP 3: 6-BOX OTP VERIFICATION
           ================================================================ */}
        {step === 'otp' && (
          <motion.div
            key="step-otp"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#e8dfe0] rounded-[28px] overflow-hidden gt-shadow-royal"
          >
            <div className="relative h-28 bg-[#4a0c16]">
              <img
                src="/src/assets/images/vendor_bridal_makeup_1795762602725.jpg"
                alt="Verify verification code"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#360710] via-[#360710]/45 to-transparent p-4 flex flex-col justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setStep('auth');
                  }}
                  className="inline-flex w-fit items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 border border-white/20 text-[11px] font-semibold text-white hover:bg-black/60 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  <span>Edit number</span>
                </button>
                <div className="text-sm font-serif font-bold text-white">
                  One quick check, then you&rsquo;re in
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="text-center space-y-1">
                <h1 className="font-serif text-xl font-bold text-[#6d1220]">Enter 6-Digit Code</h1>
                <p className="text-xs text-[#5c5054]">
                  Sent to <strong className="text-[#1e1719]">{maskedPhone}</strong>
                </p>
              </div>

              {otpHint && (
                <div className="rounded-xl bg-[#fffbeb] border border-[#c19a4b]/60 px-3.5 py-2.5 text-xs text-[#6d1220] flex items-center justify-between gap-2">
                  <span>
                    <strong>Verification Preview:</strong>{' '}
                    <span className="font-mono font-bold text-sm">{otpHint}</span>
                  </span>
                  <Sparkles className="w-4 h-4 text-[#c19a4b] shrink-0" aria-hidden="true" />
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputsRef.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      aria-label={`OTP digit ${idx + 1}`}
                      className={`h-12 text-center font-mono text-lg font-bold rounded-xl border-2 focus:outline-none transition-colors ${
                        digit
                          ? 'border-[#6d1220] bg-[#faf6f4] text-[#1e1719]'
                          : 'border-[#e8dfe0] bg-white text-[#1e1719] focus:border-[#6d1220]'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-[#5c5054] tabular-nums">
                  <span>
                    Expires in{' '}
                    <strong className="font-mono text-[#1e1719]">
                      {formatTimer(countdownSec)}
                    </strong>
                  </span>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleSendOtpAndAdvance()}
                    className="font-bold text-[#6d1220] hover:underline cursor-pointer"
                  >
                    Resend code
                  </button>
                </div>

                {authError && (
                  <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-3.5 py-2">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] py-2.5 px-6 rounded-full bg-maroon-gradient text-white text-sm font-bold gt-shadow-card gt-shimmer-btn gt-tactile cursor-pointer hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                  <span>{authBusy ? 'Verifying...' : 'Verify & Continue'}</span>
                </button>
              </form>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}
