import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Gift,
  LogOut,
  Mail,
  MessageSquare,
  Monitor,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { AppStatePayload, AppVendorModeration } from '../types/appWorkspace';
import { triggerHaptic } from '../utils/haptics';
import { LoggedInUser } from './ShareLoginModal';
import { VendorBudgetChartCard } from './VendorBudgetChartCard';

type VendorTab = 'bookings' | 'services' | 'ads' | 'referrals' | 'storefront';

const VENDOR_SERVICE_CATEGORIES = [
  'Venue',
  'Decor',
  'Catering',
  'Makeup',
  'Photographers',
  'Henna Artist',
  'Music',
];

const VENDOR_PICTURE_PRESETS = [
  { label: 'Grand Marquee', url: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg' },
  { label: 'Floral Stage', url: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg' },
  { label: 'Bridal Studio', url: '/src/assets/images/vendor_bridal_makeup_1795762602725.jpg' },
  { label: 'Cinema & Drone', url: '/src/assets/images/vendor_wedding_photography_1795762604810.jpg' },
  { label: 'Royal Catering', url: '/src/assets/images/vendor_floral_catering_1795762603241.jpg' },
];

interface VendorPortalViewProps {
  vendorUser: LoggedInUser | null;
  onVendorLogin: (user: LoggedInUser) => void;
  onVendorLogout: () => void;
  onSwitchToHostApp: () => void;
  onOpenInstallInstructions: () => void;
}

export function VendorPortalView({
  vendorUser,
  onVendorLogin,
  onVendorLogout,
  onSwitchToHostApp,
  onOpenInstallInstructions,
}: VendorPortalViewProps) {
  const [activeTab, setActiveTab] = useState<VendorTab>('bookings');
  const [layoutMode, setLayoutMode] = useState<'desktop' | 'mobile'>('desktop');
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'accepted'>('all');
  const [appState, setAppState] = useState<AppStatePayload | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Vendor Auth State (Completely separate from Host/Guest & Super Admin)
  const [authTab, setAuthTab] = useState<'google' | 'phone'>('google');
  const [businessNameAuth, setBusinessNameAuth] = useState('Clifton Grand Marquee');
  const [authEmail, setAuthEmail] = useState('partner@cliftonmarquee.pk');
  const [countryCode, setCountryCode] = useState('+92');
  const [authPhone, setAuthPhone] = useState('321 8840192');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVal, setOtpVal] = useState('');
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Local Search Boost Ads
  const [adBudget, setAdBudget] = useState(1500);

  // Referral Submission Form
  const [refName, setRefName] = useState('');
  const [refPhone, setRefPhone] = useState('');
  const [refCity, setRefCity] = useState('Lahore');

  // Register / Update Storefront Profile
  const [regBizName, setRegBizName] = useState('');
  const [regOwner, setRegOwner] = useState('');
  const [regCategory, setRegCategory] = useState('Marquee & Banquet Hall');
  const [regCity, setRegCity] = useState('Karachi');
  const [regPhone, setRegPhone] = useState('');

  // Vendor Service & Discount Package Builder
  const [pkgName, setPkgName] = useState('');
  const [pkgCategory, setPkgCategory] = useState('Venue');
  const [pkgTier, setPkgTier] = useState<'Bronze' | 'Silver' | 'Gold' | 'Signature'>('Gold');
  const [pkgOrigPrice, setPkgOrigPrice] = useState(150000);
  const [pkgDiscPrice, setPkgDiscPrice] = useState(125000);
  const [pkgDiscBadge, setPkgDiscBadge] = useState('17% OFF');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgImageUrl, setPkgImageUrl] = useState(VENDOR_PICTURE_PRESETS[0].url);
  const [pkgError, setPkgError] = useState<string | null>(null);
  const [pkgBusy, setPkgBusy] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>({
    year: 2026,
    month: 11, // December 2026 (0-indexed)
  });
  const [togglingDateIso, setTogglingDateIso] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const loadState = useCallback(async () => {
    try {
      const res = await fetch('/api/app/state');
      if (res.ok) {
        const json = (await res.json()) as AppStatePayload;
        setAppState(json);
      }
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  const toast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      onOpenInstallInstructions();
    }
  };

  const handleGoogleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail.trim(), name: businessNameAuth.trim() }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Please enter a valid partner email.');
        return;
      }
      onVendorLogin({
        name: json.user.name,
        method: `Vendor Google · ${authEmail.trim()}`,
      });
    } catch {
      onVendorLogin({
        name: businessNameAuth.trim() || 'Partner Vendor',
        method: `Vendor Google · ${authEmail.trim()}`,
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtp = async () => {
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
        setAuthError(json.error || 'Enter a valid business mobile number.');
        return;
      }
      setOtpSent(true);
      setOtpHint(json.previewOtp || null);
      if (json.previewOtp) setOtpVal(json.previewOtp);
    } catch {
      setAuthError('Could not reach OTP service.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${authPhone.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: fullPhone,
          otp: otpVal.trim(),
          name: businessNameAuth.trim(),
        }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Invalid 6-digit OTP.');
        return;
      }
      onVendorLogin({
        name: json.user.name,
        method: `Vendor OTP · ${fullPhone}`,
      });
    } catch {
      setAuthError('Verification failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleBookingDecision = async (id: string, status: 'accepted' | 'declined') => {
    const res = await fetch(`/api/app/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadState();
      toast(status === 'accepted' ? 'Booking request confirmed!' : 'Booking request declined.');
    }
  };

  const handleAddReferral = async (e: FormEvent) => {
    e.preventDefault();
    if (!refName.trim() || !refPhone.trim()) return;
    const res = await fetch('/api/app/referrals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referredName: refName.trim(),
        referralType: 'Vendor Partner',
        city: refCity,
        phone: refPhone.trim(),
      }),
    });
    if (res.ok) {
      setRefName('');
      setRefPhone('');
      await loadState();
      toast('Partner referral logged for 15% commission payout.');
    }
  };

  const handleRegisterVendor = async (e: FormEvent) => {
    e.preventDefault();
    if (!regBizName.trim() || !regOwner.trim()) return;
    const res = await fetch('/api/app/partners/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessName: regBizName.trim(),
        ownerName: regOwner.trim(),
        category: regCategory,
        city: regCity,
        phone: regPhone.trim() || '+92 300 0000000',
      }),
    });
    if (res.ok) {
      setRegBizName('');
      setRegOwner('');
      setRegPhone('');
      await loadState();
      toast('Storefront profile submitted for verified directory listing!');
    }
  };

  const activeVendorProfile: AppVendorModeration | undefined =
    appState?.vendors.find((v) =>
      vendorUser?.name ? v.name.toLowerCase().includes(vendorUser.name.toLowerCase()) : false
    ) ?? appState?.vendors[0];

  const handlePlanChange = async (plan: string, concurrentLimit: number) => {
    if (!activeVendorProfile) return;
    const res = await fetch(`/api/app/vendors/${activeVendorProfile.id}/plan`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, concurrentLimit }),
    });
    if (res.ok) {
      setPkgError(null);
      await loadState();
      toast(`Switched to ${plan} (${concurrentLimit} concurrent service categories).`);
    }
  };

  const handleToggleDateAvailability = async (dateIso: string, currentlyBooked: boolean) => {
    if (!activeVendorProfile) return;
    setTogglingDateIso(dateIso);
    triggerHaptic('medium');
    try {
      const res = await fetch(`/api/app/vendors/${activeVendorProfile.id}/availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dateIso, booked: !currentlyBooked }),
      });
      if (res.ok) {
        await loadState();
        toast(
          !currentlyBooked
            ? `${dateIso} marked as Fully Booked.`
            : `${dateIso} reopened as Available.`
        );
      }
    } finally {
      setTogglingDateIso(null);
    }
  };

  const handlePkgPictureUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPkgImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddPackage = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeVendorProfile || !pkgName.trim() || pkgBusy) return;
    setPkgError(null);
    setPkgBusy(true);
    try {
      const res = await fetch(`/api/app/vendors/${activeVendorProfile.id}/packages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: pkgName.trim(),
          category: pkgCategory,
          tier: pkgTier,
          originalPricePkr: pkgOrigPrice,
          discountedPricePkr: pkgDiscPrice,
          discountBadge: pkgDiscBadge.trim(),
          description: pkgDesc.trim(),
          imageUrl: pkgImageUrl,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPkgError(json.error || 'Could not add package under current plan.');
        return;
      }
      setPkgName('');
      setPkgDesc('');
      await loadState();
      toast('Service package with discount pricing published to Storefront!');
    } finally {
      setPkgBusy(false);
    }
  };

  const handleDeletePackage = async (pkgId: string) => {
    if (!activeVendorProfile) return;
    const res = await fetch(`/api/app/vendors/${activeVendorProfile.id}/packages/${pkgId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setPkgError(null);
      await loadState();
      toast('Service package removed.');
    }
  };

  // =========================================================================
  // DEDICATED SERVICE PROVIDER / VENDOR SIGN-IN SCREEN
  // =========================================================================
  if (!vendorUser) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#faf6f4] py-8 md:py-14 px-4 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-white border border-[#e8dfe0] rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
          {/* Left Feature Column */}
          <div className="lg:col-span-5 bg-[#2d1a04] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#dcba6d]/15 border border-[#dcba6d]/40 flex items-center justify-center text-[#dcba6d]">
                <Store className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#dcba6d] mb-1">
                  GetTogether Partner Network
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                  Vendor &amp; Partner Flow
                </h1>
                <p className="mt-2.5 text-xs sm:text-sm text-[#f3e7d1] leading-relaxed">
                  Dedicated portal for Marquees, Catering, Decorators, Photographers &amp; Salons —
                  separated cleanly from family Host &amp; Guest event workspaces.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-[#f3e7d1] pt-4 border-t border-white/15">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#dcba6d] shrink-0" />
                <span>Accept or decline celebration bookings in 1 tap</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#dcba6d] shrink-0" />
                <span>Run self-serve local city ad boosts</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#dcba6d] shrink-0" />
                <span>Track 15% Partner Referral commissions live</span>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-6 sm:p-9 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#1e1719]">
                  Partner Sign In
                </h2>
                <p className="text-xs sm:text-sm text-[#5c5054] mt-0.5">
                  Sign in with your business Google email or mobile number OTP
                </p>
              </div>

              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-semibold text-[#1e1719] hover:border-[#6d1220] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#6d1220]" />
                  <span>App</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('google');
                  setAuthError(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  authTab === 'google' ? 'bg-[#6d1220] text-white shadow-xs' : 'text-[#5c5054]'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>Business Google</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('phone');
                  setAuthError(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  authTab === 'phone' ? 'bg-[#6d1220] text-white shadow-xs' : 'text-[#5c5054]'
                }`}
              >
                <Phone className="w-4 h-4" />
                <span>Number + OTP</span>
              </button>
            </div>

            {authTab === 'google' ? (
              <form onSubmit={handleGoogleSignIn} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                      Business / Vendor Name
                    </span>
                    <input
                      type="text"
                      value={businessNameAuth}
                      onChange={(e) => setBusinessNameAuth(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                      Partner Email
                    </span>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>
                </div>

                {authError && (
                  <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-xl px-3.5 py-2">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-maroon-gradient text-white text-sm font-bold hover:brightness-110 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{authBusy ? 'Entering Vendor Portal...' : 'Sign In as Vendor Partner'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                      Business Name
                    </span>
                    <input
                      type="text"
                      value={businessNameAuth}
                      onChange={(e) => setBusinessNameAuth(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>
                  <div>
                    <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                      Business Mobile
                    </span>
                    <div className="flex gap-1.5">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        aria-label="Country code"
                        className="px-2.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                      >
                        <option value="+92">+92</option>
                        <option value="+91">+91</option>
                        <option value="+971">+971</option>
                        <option value="+44">+44</option>
                        <option value="+1">+1</option>
                      </select>
                      <input
                        type="tel"
                        value={authPhone}
                        onChange={(e) => {
                          setAuthPhone(e.target.value);
                          setOtpSent(false);
                        }}
                        className="flex-1 px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono focus:outline-none focus:border-[#6d1220]"
                      />
                    </div>
                  </div>
                </div>

                {!otpSent ? (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleSendOtp}
                    className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-gold-gradient text-[#2d1a04] text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    {authBusy ? 'Sending OTP...' : 'Send 6-Digit Partner OTP'}
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs bg-[#ecfdf5] border border-[#0e7a5f]/30 text-[#0e7a5f] rounded-xl px-3.5 py-2 font-medium">
                      <span>
                        OTP sent to {countryCode} {authPhone}
                        {otpHint ? ` · Code: ${otpHint}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="font-bold underline cursor-pointer"
                      >
                        Resend
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpVal}
                        onChange={(e) => setOtpVal(e.target.value.replace(/\D/g, ''))}
                        placeholder="6-digit OTP"
                        className="w-36 px-3 py-2.5 text-center font-mono text-base tracking-[0.2em] bg-[#faf6f4] border border-[#6d1220] rounded-xl"
                      />
                      <button
                        type="submit"
                        disabled={authBusy}
                        className="flex-1 min-h-[46px] py-2.5 px-5 rounded-xl bg-maroon-gradient text-white text-sm font-bold cursor-pointer"
                      >
                        {authBusy ? 'Verifying...' : 'Verify & Open Vendor Hub'}
                      </button>
                    </div>
                  </div>
                )}

                {authError && (
                  <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-xl px-3.5 py-2">
                    {authError}
                  </div>
                )}
              </form>
            )}

            <div className="pt-4 border-t border-[#e8dfe0] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  onVendorLogin({
                    name: 'Clifton Grand Marquee',
                    method: 'Demo Partner Account',
                  })
                }
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-bold text-[#6d1220] cursor-pointer"
              >
                1-Tap Demo Partner Entry &rarr;
              </button>

              <button
                type="button"
                onClick={onSwitchToHostApp}
                className="text-xs font-semibold text-[#5c5054] hover:text-[#6d1220] hover:underline cursor-pointer"
              >
                Planning an event? Switch to Host / Guest App &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const bookings = appState?.bookings ?? [];
  const filteredBookings = bookings.filter((b) =>
    bookingFilter === 'all' ? true : b.status === bookingFilter
  );
  const acceptedCount = bookings.filter((b) => b.status === 'accepted').length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const totalCommission = (appState?.referrals ?? []).reduce((s, r) => s + r.commissionPkr, 0);

  const isMobilePreview = layoutMode === 'mobile';

  const VENDOR_TABS: { id: VendorTab; label: string; short: string; icon: typeof Building2 }[] = [
    { id: 'bookings', label: 'Bookings & Orders', short: 'Bookings', icon: BarChart3 },
    { id: 'services', label: 'Services & Packages', short: 'Services', icon: Tag },
    { id: 'ads', label: 'Local Search Ads', short: 'Ads', icon: TrendingUp },
    { id: 'referrals', label: 'Referrals (15%)', short: 'Referrals', icon: Gift },
    { id: 'storefront', label: 'Storefront Profile', short: 'Profile', icon: Store },
  ];

  const currentTabLabel = VENDOR_TABS.find((t) => t.id === activeTab)?.label || 'Vendor Hub';
  const myPackages = activeVendorProfile?.servicePackages ?? [];
  const activeServiceCategoriesCount = new Set(
    myPackages.filter((p) => p.active).map((p) => p.category.toLowerCase())
  ).size;
  const planLimit = activeVendorProfile?.concurrentLimit ?? 2;

  return (
    <div className={`min-h-screen bg-[#f4eded] ${isMobilePreview ? 'py-5 px-2' : ''}`}>
      <div
        className={
          isMobilePreview
            ? 'max-w-[410px] mx-auto bg-[#faf6f4] rounded-[34px] border-[6px] border-[#1e1719] shadow-2xl overflow-hidden flex flex-col min-h-[800px] relative'
            : 'min-h-[calc(100vh-64px)] bg-[#faf6f4] pb-20 md:pb-10'
        }
      >
        {!isOnline && (
          <div className="bg-[#fffbeb] border-b border-[#b45309]/30 px-4 py-2 text-center text-xs font-semibold text-[#b45309] flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Offline Mode · Vendor bookings cached</span>
          </div>
        )}

        {/* Vendor App Top Bar — Aligned with GetTogether Maroon & Gold */}
        <header className="bg-[#4a0c16] text-white border-b border-[#dcba6d]/40 sticky top-0 z-30">
          <div
            className={`px-4 ${
              isMobilePreview ? 'h-14' : 'h-14 md:h-auto md:py-3.5 md:px-6'
            } flex items-center justify-between gap-3`}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#dcba6d] truncate">
                {isMobilePreview ? 'Partner Mobile' : vendorUser.method}
              </div>
              <div className="font-serif text-base md:text-lg font-bold text-white truncate">
                {isMobilePreview ? currentTabLabel : `Vendor Workspace · ${vendorUser.name}`}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/15">
                <button
                  type="button"
                  onClick={() => setLayoutMode('desktop')}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    layoutMode === 'desktop'
                      ? 'bg-[#dcba6d] text-[#2b1904]'
                      : 'text-[#f3e7d1] hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Web View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('mobile')}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    layoutMode === 'mobile'
                      ? 'bg-[#dcba6d] text-[#2b1904]'
                      : 'text-[#f3e7d1] hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile App</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Scrollable Tab Strip */}
        <div
          className={`${
            isMobilePreview ? 'block' : 'md:hidden'
          } bg-white border-b border-[#e8dfe0] px-3 py-2.5`}
        >
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {VENDOR_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#6d1220] text-white'
                      : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Shell */}
        <div
          className={`flex-1 flex ${
            isMobilePreview ? 'flex-col pb-20' : 'max-w-[1440px] mx-auto w-full'
          }`}
        >
          {/* Left Sidebar Menu (Desktop Only) */}
          {!isMobilePreview && (
            <aside
              aria-label="Vendor sidebar"
              className="hidden md:flex flex-col w-64 shrink-0 bg-white border-r border-[#e8dfe0] p-4 space-y-5"
            >
              <div className="p-4 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] space-y-1">
                <div className="text-[11px] font-semibold text-[#5c5054]">Partner Account</div>
                <div className="font-serif text-base font-bold text-[#1e1719] truncate">
                  {vendorUser.name}
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0e7a5f]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Partner Portal</span>
                </div>
              </div>

              <div className="space-y-1">
                {VENDOR_TABS.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#6d1220] text-white shadow-xs'
                          : 'text-[#1e1719] hover:bg-[#faf6f4]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#dcba6d]' : 'text-[#6d1220]'}`} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto pt-4 border-t border-[#e8dfe0] space-y-2">
                <button
                  type="button"
                  onClick={onSwitchToHostApp}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-semibold text-[#6d1220] cursor-pointer"
                >
                  Open Host / Guest App &rarr;
                </button>
              </div>
            </aside>
          )}

          {/* Main Vendor Content */}
          <div className={`flex-1 min-w-0 ${isMobilePreview ? 'p-3.5 space-y-4' : 'p-4 md:p-7 space-y-6'}`}>
            {notice && (
              <div className="bg-[#ecfdf5] border border-[#0e7a5f]/35 text-[#0e7a5f] rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {/* Top Vendor KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4">
                <div className="text-xs text-[#5c5054]">Pending Requests</div>
                <div className="font-serif text-2xl font-bold text-[#b45309] mt-1 tabular-nums">
                  {pendingCount}
                </div>
              </div>
              <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4">
                <div className="text-xs text-[#5c5054]">Confirmed Bookings</div>
                <div className="font-serif text-2xl font-bold text-[#0e7a5f] mt-1 tabular-nums">
                  {acceptedCount}
                </div>
              </div>
              <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4">
                <div className="text-xs text-[#5c5054]">Referral Earnings</div>
                <div className="font-serif text-xl sm:text-2xl font-bold text-[#6d1220] mt-1 tabular-nums">
                  PKR {totalCommission.toLocaleString()}
                </div>
              </div>
              <div className="bg-[#4a0c16] text-white rounded-2xl p-4">
                <div className="text-xs text-[#dcba6d]">Active Services Limit</div>
                <div className="font-serif text-xl sm:text-2xl font-bold mt-1 tabular-nums">
                  {activeServiceCategoriesCount} / {planLimit} Slots
                </div>
              </div>
            </div>

            {/* TAB 1: BOOKINGS & ORDERS */}
            {activeTab === 'bookings' && (
              <div className="space-y-5">
                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-[#1e1719]">
                        Incoming Client Celebration Requests
                      </h2>
                      <p className="text-xs text-[#5c5054] mt-0.5">
                        Accept or decline client inquiries in real time
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 bg-[#faf6f4] border border-[#e8dfe0] rounded-xl">
                      {(['all', 'pending', 'accepted'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setBookingFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                            bookingFilter === st
                              ? 'bg-[#2d1a04] text-[#dcba6d]'
                              : 'text-[#5c5054] hover:text-[#1e1719]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {filteredBookings.map((order) => (
                      <div
                        key={order.id}
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          order.status === 'accepted'
                            ? 'bg-[#ecfdf5]/70 border-[#0e7a5f]/30'
                            : order.status === 'declined'
                            ? 'bg-[#fdf0f3] border-[#6d1220]/25'
                            : 'bg-[#faf6f4] border-[#e8dfe0]'
                        }`}
                      >
                        <div>
                          <div className="font-serif text-base font-bold text-[#1e1719]">
                            {order.title}
                          </div>
                          <div className="text-xs text-[#5c5054] mt-0.5">
                            {order.client} &middot; {order.city} &middot; {order.date}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <span className="font-serif text-base font-bold text-[#6d1220] tabular-nums mr-1">
                            {order.amount}
                          </span>
                          {order.status === 'pending' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleBookingDecision(order.id, 'declined')}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-[#e8dfe0] text-xs font-semibold text-[#6d1220] cursor-pointer"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleBookingDecision(order.id, 'accepted')}
                                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept</span>
                              </button>
                            </>
                          ) : (
                            <span className="text-xs font-bold capitalize text-[#0e7a5f]">
                              {order.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Vendor Calendar Availability Grid */}
                {(() => {
                  const bookedSet = new Set(activeVendorProfile?.bookedDates ?? []);
                  const firstDay = new Date(calendarMonth.year, calendarMonth.month, 1);
                  const daysInMonth = new Date(
                    calendarMonth.year,
                    calendarMonth.month + 1,
                    0
                  ).getDate();
                  const startOffset = firstDay.getDay();
                  const monthLabel = firstDay.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  });

                  const shiftMonth = (delta: number) => {
                    const next = new Date(calendarMonth.year, calendarMonth.month + delta, 1);
                    setCalendarMonth({ year: next.getFullYear(), month: next.getMonth() });
                  };

                  return (
                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                            <CalendarDays className="w-4 h-4 text-[#c19a4b]" />
                            <span>Vendor Calendar Availability</span>
                          </div>
                          <h3 className="font-serif text-xl font-bold text-[#1e1719] mt-0.5">
                            Tap any date to toggle Fully Booked vs. Available
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => shiftMonth(-1)}
                            aria-label="Previous month"
                            className="w-9 h-9 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] flex items-center justify-center hover:border-[#6d1220] cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-xs font-bold text-[#1e1719] min-w-[120px] text-center">
                            {monthLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => shiftMonth(1)}
                            aria-label="Next month"
                            className="w-9 h-9 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] flex items-center justify-center hover:border-[#6d1220] cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5 text-[#0e7a5f]">
                          <span className="w-3 h-3 rounded bg-[#ecfdf5] border border-[#0e7a5f]/40" />
                          Available ({daysInMonth - Array.from(bookedSet).filter((d) => d.startsWith(`${calendarMonth.year}-${String(calendarMonth.month + 1).padStart(2, '0')}`)).length})
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#6d1220]">
                          <span className="w-3 h-3 rounded bg-[#6d1220]" />
                          Fully Booked ({Array.from(bookedSet).filter((d) => d.startsWith(`${calendarMonth.year}-${String(calendarMonth.month + 1).padStart(2, '0')}`)).length})
                        </span>
                      </div>

                      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-[#5c5054]">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                          <div key={d} className="py-1">
                            {d}
                          </div>
                        ))}
                        {Array.from({ length: startOffset }).map((_, emptyIdx) => (
                          <div key={`empty-${emptyIdx}`} />
                        ))}
                        {Array.from({ length: daysInMonth }).map((_, idx) => {
                          const day = idx + 1;
                          const dateIso = `${calendarMonth.year}-${String(
                            calendarMonth.month + 1
                          ).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                          const isBooked = bookedSet.has(dateIso);
                          const isSaving = togglingDateIso === dateIso;
                          return (
                            <button
                              key={dateIso}
                              type="button"
                              disabled={isSaving}
                              onClick={() => void handleToggleDateAvailability(dateIso, isBooked)}
                              title={
                                isBooked
                                  ? `${dateIso}: Fully Booked (click to mark Available)`
                                  : `${dateIso}: Available (click to mark Fully Booked)`
                              }
                              className={`min-h-[44px] rounded-xl border text-xs font-bold transition-colors flex flex-col items-center justify-center cursor-pointer ${
                                isBooked
                                  ? 'bg-[#6d1220] text-white border-[#6d1220] shadow-xs'
                                  : 'bg-[#ecfdf5]/70 text-[#0e7a5f] border-[#0e7a5f]/25 hover:border-[#6d1220]'
                              } ${isSaving ? 'opacity-60' : ''}`}
                            >
                              <span className="tabular-nums">{day}</span>
                              <span className="text-[8px] uppercase tracking-tight leading-none mt-0.5">
                                {isBooked ? 'Booked' : 'Open'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <VendorBudgetChartCard
                  budgets={appState?.budgets ?? []}
                  isMobilePreview={isMobilePreview}
                />
              </div>
            )}

            {/* TAB 2: MY SERVICES, PACKAGES & DISCOUNT OFFERS */}
            {(activeTab === 'services' || activeTab === 'storefront') && (
              <div className="space-y-5">
                {/* Concurrent Services Package Tier Selector */}
                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#6d1220] uppercase tracking-wider">
                        Partner Service Quota
                      </div>
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1e1719]">
                        {activeVendorProfile?.plan || 'Free Starter (2 Services)'}
                      </h2>
                      <p className="text-xs text-[#5c5054]">
                        Offer up to <strong>2 service categories</strong> concurrently on Starter, or upgrade package plan for multi-category storefronts.
                      </p>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-[#fdf0f3] text-[#6d1220] font-mono text-xs font-bold tabular-nums">
                      {activeServiceCategoriesCount} / {planLimit} Categories Active
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { plan: 'Free Starter (2 Services)', limit: 2, price: 'Free · 2 services at once' },
                      { plan: 'Growth Plan (5 Services)', limit: 5, price: 'PKR 4,500/mo · 5 services' },
                      { plan: 'Royal Unlimited', limit: 12, price: 'PKR 9,900/mo · Unlimited' },
                    ].map((tier) => {
                      const active = planLimit === tier.limit;
                      return (
                        <button
                          key={tier.plan}
                          type="button"
                          onClick={() => void handlePlanChange(tier.plan, tier.limit)}
                          className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#6d1220] text-white border-[#6d1220]'
                              : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0] hover:border-[#6d1220]'
                          }`}
                        >
                          <div className="text-xs font-bold">{tier.plan}</div>
                          <div className={`text-[11px] mt-0.5 ${active ? 'text-[#dcba6d]' : 'text-[#5c5054]'}`}>
                            {tier.price}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Add Service / Discount Package Builder */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <form
                    onSubmit={handleAddPackage}
                    className="lg:col-span-5 bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <h3 className="font-serif text-lg font-bold text-[#1e1719]">
                      Add Service, Package &amp; Discount Offer
                    </h3>

                    <input
                      type="text"
                      required
                      value={pkgName}
                      onChange={(e) => setPkgName(e.target.value)}
                      placeholder="Package Title (e.g. Walima Floral Stage + Hall)"
                      className="w-full px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={pkgCategory}
                        onChange={(e) => setPkgCategory(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                      >
                        {VENDOR_SERVICE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>

                      <select
                        value={pkgTier}
                        onChange={(e) =>
                          setPkgTier(e.target.value as 'Bronze' | 'Silver' | 'Gold' | 'Signature')
                        }
                        className="px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                      >
                        <option value="Bronze">Bronze Tier</option>
                        <option value="Silver">Silver Tier</option>
                        <option value="Gold">Gold Tier</option>
                        <option value="Signature">Signature Tier</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <label className="block">
                        <span className="block text-[10px] font-semibold text-[#5c5054] mb-1">
                          Original PKR
                        </span>
                        <input
                          type="number"
                          value={pkgOrigPrice}
                          onChange={(e) => setPkgOrigPrice(Number(e.target.value))}
                          className="w-full px-2.5 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-[10px] font-semibold text-[#5c5054] mb-1">
                          Offer Price PKR
                        </span>
                        <input
                          type="number"
                          value={pkgDiscPrice}
                          onChange={(e) => setPkgDiscPrice(Number(e.target.value))}
                          className="w-full px-2.5 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono font-bold text-[#0e7a5f]"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-[10px] font-semibold text-[#5c5054] mb-1">
                          Discount Tag
                        </span>
                        <input
                          type="text"
                          value={pkgDiscBadge}
                          onChange={(e) => setPkgDiscBadge(e.target.value)}
                          placeholder="15% OFF"
                          className="w-full px-2.5 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                        />
                      </label>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold text-[#5c5054]">
                          Service Picture
                        </span>
                        <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6d1220] cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={handlePkgPictureUpload}
                          />
                        </label>
                      </div>
                      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                        {VENDOR_PICTURE_PRESETS.map((p) => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => setPkgImageUrl(p.url)}
                            className={`shrink-0 rounded-xl overflow-hidden border-2 cursor-pointer ${
                              pkgImageUrl === p.url ? 'border-[#6d1220]' : 'border-[#e8dfe0]'
                            }`}
                          >
                            <img src={p.url} alt={p.label} className="w-14 h-10 object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={pkgDesc}
                      onChange={(e) => setPkgDesc(e.target.value)}
                      placeholder="What is included in this service package..."
                      className="w-full px-3.5 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />

                    {pkgError && (
                      <div className="p-2.5 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 text-xs font-medium text-[#6d1220]">
                        {pkgError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={pkgBusy}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110"
                    >
                      <Plus className="w-4 h-4 text-[#dcba6d]" />
                      <span>{pkgBusy ? 'Publishing...' : 'Publish Service Package'}</span>
                    </button>
                  </form>

                  {/* Live Storefront Published Packages */}
                  <div className="lg:col-span-7 bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg font-bold text-[#1e1719]">
                        Published Storefront Services &amp; Offers ({myPackages.length})
                      </h3>
                    </div>

                    {myPackages.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#5c5054] bg-[#faf6f4] rounded-2xl">
                        No services added yet — add your first package with price &amp; discount.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {myPackages.map((pkg) => (
                          <div
                            key={pkg.id}
                            className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex gap-3 items-start"
                          >
                            <img
                              src={pkg.imageUrl}
                              alt={pkg.name}
                              className="w-20 h-20 rounded-xl object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[#6d1220]">
                                  {pkg.category} &middot; {pkg.tier}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#0e7a5f] text-[10px] font-bold">
                                  {pkg.discountBadge}
                                </span>
                              </div>
                              <div className="font-serif text-base font-bold text-[#1e1719] truncate">
                                {pkg.name}
                              </div>
                              <p className="text-xs text-[#5c5054] line-clamp-2 mt-0.5">
                                {pkg.description}
                              </p>
                              <div className="mt-1.5 flex items-center justify-between">
                                <div className="flex items-baseline gap-2 tabular-nums">
                                  <strong className="font-serif text-base text-[#6d1220]">
                                    PKR {pkg.discountedPricePkr.toLocaleString()}
                                  </strong>
                                  {pkg.originalPricePkr > pkg.discountedPricePkr && (
                                    <span className="text-xs text-[#8a7c80] line-through">
                                      PKR {pkg.originalPricePkr.toLocaleString()}
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleDeletePackage(pkg.id)}
                                  aria-label={`Remove ${pkg.name}`}
                                  className="p-1.5 rounded-lg text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LOCAL SEARCH BOOST ADS */}
            {activeTab === 'ads' && (
              <div className="bg-[#4a0c16] text-white rounded-3xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#dcba6d]">
                      Self-Serve Venue &amp; Partner Ads
                    </div>
                    <h2 className="font-serif text-2xl font-bold mt-1">
                      Boost Your Local Directory Ranking
                    </h2>
                  </div>
                  <div className="font-mono text-xl font-bold text-[#fde68a] tabular-nums">
                    PKR {adBudget.toLocaleString()} / day
                  </div>
                </div>

                <input
                  type="range"
                  min={300}
                  max={5000}
                  step={100}
                  value={adBudget}
                  onChange={(e) => setAdBudget(Number(e.target.value))}
                  aria-label="Daily ad budget PKR"
                  className="w-full accent-[#dcba6d]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-white/8 border border-white/15">
                    <div className="text-[#f3e7d1]">Estimated Reach</div>
                    <div className="font-serif text-xl font-bold mt-1 tabular-nums">
                      {Math.round(adBudget * 2.8).toLocaleString()} hosts / wk
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/8 border border-white/15">
                    <div className="text-[#f3e7d1]">Projected Leads</div>
                    <div className="font-serif text-xl font-bold text-[#dcba6d] mt-1 tabular-nums">
                      {Math.max(4, Math.round(adBudget / 120))} inquiries / wk
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toast(`Local Search Boost activated at PKR ${adBudget.toLocaleString()}/day!`)
                    }
                    className="p-4 rounded-2xl bg-gold-gradient text-[#2d1a04] font-bold text-sm hover:brightness-105 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Launch Ad Boost</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: PARTNER REFERRALS & PAYOUTS */}
            {activeTab === 'referrals' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <form
                  onSubmit={handleAddReferral}
                  className="lg:col-span-5 bg-white border border-[#e8dfe0] rounded-2xl p-6 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-[#6d1220]" />
                    <h2 className="font-serif text-xl font-bold text-[#1e1719]">
                      Refer a Vendor or Host (15%)
                    </h2>
                  </div>
                  <p className="text-xs text-[#5c5054]">
                    Submit partner contacts here — track verified commission payouts live.
                  </p>
                  <input
                    type="text"
                    required
                    value={refName}
                    onChange={(e) => setRefName(e.target.value)}
                    placeholder="Business or Family Name"
                    className="w-full px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      required
                      value={refPhone}
                      onChange={(e) => setRefPhone(e.target.value)}
                      placeholder="+92 300 ..."
                      className="px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                    />
                    <input
                      type="text"
                      value={refCity}
                      onChange={(e) => setRefCity(e.target.value)}
                      placeholder="City"
                      className="px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Partner Referral</span>
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-[#e8dfe0] rounded-2xl p-6 space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#1e1719]">
                    Referral &amp; Commission Ledger
                  </h3>
                  <div className="divide-y divide-[#e8dfe0]">
                    {(appState?.referrals ?? []).map((r) => (
                      <div key={r.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-semibold text-sm text-[#1e1719]">{r.referredName}</div>
                          <div className="text-[#5c5054]">
                            {r.referralType} &middot; {r.city} &middot; {r.status}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-[#0e7a5f] tabular-nums">
                          +PKR {r.commissionPkr.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: STOREFRONT PROFILE & CLIENT MESSAGES */}
            {activeTab === 'storefront' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <form
                  onSubmit={handleRegisterVendor}
                  className="lg:col-span-6 bg-white border border-[#e8dfe0] rounded-2xl p-6 space-y-3.5"
                >
                  <h2 className="font-serif text-xl font-bold text-[#1e1719]">
                    Update / Register Vendor Storefront
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={regBizName}
                      onChange={(e) => setRegBizName(e.target.value)}
                      placeholder="Business Name (e.g. Pearl Decorators)"
                      className="px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      value={regOwner}
                      onChange={(e) => setRegOwner(e.target.value)}
                      placeholder="Lead Contact Name"
                      className="px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />
                    <select
                      value={regCategory}
                      onChange={(e) => setRegCategory(e.target.value)}
                      className="px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    >
                      <option>Marquee &amp; Banquet Hall</option>
                      <option>Gourmet Catering</option>
                      <option>Stage &amp; Floral Decor</option>
                      <option>Bridal Salon &amp; Photography</option>
                    </select>
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="City"
                      className="px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />
                  </div>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+92 300 ..."
                    className="w-full px-3.5 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#dcba6d]" />
                    <span>Save Vendor Storefront</span>
                  </button>
                </form>

                <div className="lg:col-span-6 space-y-5">
                  <div className="bg-white border border-[#e8dfe0] rounded-2xl p-6 space-y-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#6d1220]" />
                      <h3 className="font-serif text-lg font-bold text-[#1e1719]">
                        Recent Client Chat Inquiries
                      </h3>
                    </div>
                    <div className="divide-y divide-[#e8dfe0]">
                      {(appState?.chats ?? []).slice(-4).map((c) => (
                        <div key={c.id} className="py-2.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#6d1220] capitalize">{c.sender}</span>
                            <span className="text-[#5c5054]">{c.sentAt}</span>
                          </div>
                          <p className="text-[#1e1719] mt-0.5">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Account Session & Sign Out inside Profile */}
                  <div className="bg-white border border-[#e8dfe0] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#6d1220]">Partner Account Session</div>
                      <div className="text-xs text-[#5c5054] mt-0.5">
                        Signed in as <strong>{vendorUser.name}</strong> ({vendorUser.method})
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onVendorLogout}
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-[#6d1220]/35 bg-[#fdf0f3] hover:bg-[#6d1220] hover:text-white text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out Partner Account</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Vendor Native Mobile App Bottom Dock */}
        <nav
          aria-label="Vendor mobile dock"
          className={`${
            isMobilePreview ? 'sticky bottom-0' : 'md:hidden fixed bottom-0 inset-x-0'
          } z-40 bg-white/95 backdrop-blur-md border-t border-[#e8dfe0] shadow-lg grid grid-cols-5 h-16`}
        >
          {VENDOR_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                  active ? 'text-[#6d1220]' : 'text-[#5c5054]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{t.short}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
