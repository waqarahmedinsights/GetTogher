import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Building2,
  Check,
  Copy,
  Gift,
  MessageCircle,
  Send,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';

interface PartnerProfile {
  partnerCode: string;
  businessName: string;
  ownerName: string;
  category: string;
  city: string;
  phone: string;
  packageRate: string;
  referredByCode: string;
  tierName: string;
}

interface ReferralEntry {
  id: string;
  referredName: string;
  referralType: 'Vendor Partner' | 'Wedding Host Booking';
  city: string;
  phone: string;
  date: string;
  status: 'Onboarded' | 'Booking Confirmed' | 'Invite Sent';
  commissionPkr: number;
}

const INITIAL_REFERRALS: ReferralEntry[] = [
  {
    id: 'ref-1',
    referredName: 'Royal Courtyard Banquets',
    referralType: 'Vendor Partner',
    city: 'Lahore',
    phone: '+92 300 4128901',
    date: '18 Nov 2026',
    status: 'Onboarded',
    commissionPkr: 18500,
  },
  {
    id: 'ref-2',
    referredName: 'Zain & Mahnoor Nikah Booking',
    referralType: 'Wedding Host Booking',
    city: 'Karachi',
    phone: '+92 321 9823410',
    date: '21 Nov 2026',
    status: 'Booking Confirmed',
    commissionPkr: 12000,
  },
  {
    id: 'ref-3',
    referredName: 'Noor Bridal Salon & Studio',
    referralType: 'Vendor Partner',
    city: 'Islamabad',
    phone: '+92 333 7712490',
    date: '24 Nov 2026',
    status: 'Invite Sent',
    commissionPkr: 7500,
  },
  {
    id: 'ref-4',
    referredName: 'Aarav & Meera Sangeet Decor',
    referralType: 'Wedding Host Booking',
    city: 'Lahore',
    phone: '+92 345 5590123',
    date: '25 Nov 2026',
    status: 'Onboarded',
    commissionPkr: 15000,
  },
];

interface PartnerPortalSectionProps {
  isSignedUp: boolean;
  onRequireAppSignup: (reason: string, onUnlocked?: () => void) => void;
}

export function PartnerPortalSection({
  isSignedUp,
  onRequireAppSignup,
}: PartnerPortalSectionProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'referrals'>('register');

  // Partner Registration Form State
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [category, setCategory] = useState('Marquee & Banquet Hall');
  const [city, setCity] = useState('Karachi');
  const [phone, setPhone] = useState('');
  const [packageRate, setPackageRate] = useState('PKR 3,200 / head');
  const [referredByCode, setReferredByCode] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // Registered Partner Profile (default active demo or updated when user registers)
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(null);

  // Partner Referrals Ledger State
  const [referrals, setReferrals] = useState<ReferralEntry[]>(INITIAL_REFERRALS);
  const [refName, setRefName] = useState('');
  const [refType, setRefType] = useState<'Vendor Partner' | 'Wedding Host Booking'>('Vendor Partner');
  const [refCity, setRefCity] = useState('Karachi');
  const [refPhone, setRefPhone] = useState('');
  const [copiedKey, setCopiedKey] = useState<'code' | 'link' | 'whatsapp' | null>(null);

  const activeReferralCode = partnerProfile?.partnerCode ?? 'GT-PRN-7429';
  const referralUrl = `https://gettogether.appsnation.net/partner?ref=${activeReferralCode}`;

  const totalReferrals = referrals.length;
  const activeCount = referrals.filter(
    (r) => r.status === 'Onboarded' || r.status === 'Booking Confirmed'
  ).length;
  const totalCommissionPkr = referrals.reduce((sum, item) => sum + item.commissionPkr, 0);

  const handleRegisterPartner = (e: FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim() || !phone.trim()) {
      setFormNotice('Please complete Business Name, Contact Name, and WhatsApp/Phone number.');
      return;
    }

    onRequireAppSignup(
      `Sign up in the GetTogether App to activate ${businessName.trim()} and claim your Partner Referral Code`,
      () => {
        const numericSeed =
          ((businessName.trim().length * 317 + phone.trim().length * 913 + 4200) % 9000) + 1000;
        const generatedCode = `GT-PRN-${numericSeed}`;

        setPartnerProfile({
          partnerCode: generatedCode,
          businessName: businessName.trim(),
          ownerName: ownerName.trim(),
          category,
          city,
          phone: phone.trim(),
          packageRate: packageRate.trim() || 'Custom Package',
          referredByCode: referredByCode.trim(),
          tierName: 'Gold Partner · 15% Commission',
        });
        setFormNotice(null);
        setActiveTab('referrals');
      }
    );
  };

  const handleAddReferral = (e: FormEvent) => {
    e.preventDefault();
    if (!refName.trim() || !refPhone.trim()) return;

    onRequireAppSignup(
      `Sign up in the GetTogether App to submit your referral for ${refName.trim()}`,
      () => {
        const newEntry: ReferralEntry = {
          id: `ref-${Date.now()}`,
          referredName: refName.trim(),
          referralType: refType,
          city: refCity,
          phone: refPhone.trim(),
          date: '26 Nov 2026',
          status: 'Invite Sent',
          commissionPkr: refType === 'Vendor Partner' ? 15000 : 8000,
        };
        setReferrals((prev) => [newEntry, ...prev]);
        setRefName('');
        setRefPhone('');
      }
    );
  };

  const handleCycleStatus = (id: string) => {
    onRequireAppSignup(
      'Sign up in the GetTogether App to update partner referral milestones',
      () => {
        setReferrals((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            const nextStatus: ReferralEntry['status'] =
              item.status === 'Invite Sent'
                ? 'Onboarded'
                : item.status === 'Onboarded'
                ? 'Booking Confirmed'
                : 'Invite Sent';
            return { ...item, status: nextStatus };
          })
        );
      }
    );
  };

  const handleCopy = async (key: 'code' | 'link' | 'whatsapp', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Visual confirmation fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  const whatsappInviteText = `Join GetTogether Partner Network using my Referral Code ${activeReferralCode}. Earn verified wedding & event bookings plus 15% partner referral rewards: ${referralUrl}`;

  return (
    <section id="partners" className="py-16 md:py-24 bg-[#fdf8f5] border-b border-[#e9e1e2] scroll-mt-20">
      <div className="max-w-[1200px] mx-auto px-5 md:px-6">
        {/* Header + Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
              Partner Registration &amp; Referral Portal
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#211a1c] leading-tight">
              Register as a celebration partner &amp; earn referral rewards
            </h2>
            <p className="mt-3 text-base text-[#5e5257] leading-relaxed">
              Venues, makeup studios, photographers, caterers, and planners can register online,
              generate their Partner Referral Code, and refer vendors or wedding hosts for recurring
              commissions.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Partner portal workspace tabs"
            className="inline-flex items-center gap-1 p-1.5 bg-white border border-[#e9e1e2] rounded-xl shadow-sm self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => setActiveTab('register')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                activeTab === 'register'
                  ? 'bg-[#6d1220] text-white shadow-sm'
                  : 'text-[#5e5257] hover:text-[#211a1c]'
              }`}
            >
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Partner Registration</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'referrals'}
              onClick={() => setActiveTab('referrals')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                activeTab === 'referrals'
                  ? 'bg-[#6d1220] text-white shadow-sm'
                  : 'text-[#5e5257] hover:text-[#211a1c]'
              }`}
            >
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Partner Referrals &middot; {totalReferrals}</span>
            </button>
          </div>
        </div>

        {/* Active Registered Partner Summary Banner (when submitted) */}
        {partnerProfile && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-[#0e7a5f] text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-6 h-6 text-[#fde68a] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold text-[#fde68a] uppercase tracking-wider">
                  Partner Portal Activated &middot; {partnerProfile.tierName}
                </div>
                <div className="font-serif text-xl font-bold text-white mt-0.5">
                  {partnerProfile.businessName} ({partnerProfile.category} &middot; {partnerProfile.city})
                </div>
                <div className="text-xs text-white/90 mt-1">
                  Owner: {partnerProfile.ownerName} &middot; Contact: {partnerProfile.phone}
                  {partnerProfile.referredByCode
                    ? ` · Joined via Referral ${partnerProfile.referredByCode}`
                    : ''}
                </div>
              </div>
            </div>

            <div className="bg-black/20 border border-white/20 rounded-xl px-4 py-2.5 text-left md:text-right shrink-0">
              <div className="text-[11px] text-[#fde68a]">Your Partner Referral Code</div>
              <div className="font-mono text-lg font-bold tracking-wider tabular-nums">
                {partnerProfile.partnerCode}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'register' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Partner Registration Form */}
            <div className="lg:col-span-7 bg-white border border-[#e9e1e2] rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="mb-6">
                <h3 className="font-serif text-2xl font-bold text-[#211a1c]">
                  Register Your Service or Venue
                </h3>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Get verified in the marketplace and unlock your dedicated referral link right away.
                </p>
              </div>

              <form onSubmit={handleRegisterPartner} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Business / Studio / Marquee Name
                    </span>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Pearl Continental Grand Marquee"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Owner / Manager Name
                    </span>
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Salman Siddiqui"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Service Category
                    </span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    >
                      <option value="Marquee & Banquet Hall">Marquee &amp; Banquet Hall</option>
                      <option value="Bridal Makeup & Hair">Bridal Makeup &amp; Hair</option>
                      <option value="Photography & Cinema">Photography &amp; Cinema</option>
                      <option value="Decor & Floral Artistry">Decor &amp; Floral Artistry</option>
                      <option value="Catering & Live Kitchen">Catering &amp; Live Kitchen</option>
                      <option value="Wedding Planner & Host Team">Wedding Planner &amp; Host Team</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Primary City
                    </span>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    >
                      <option value="Karachi">Karachi</option>
                      <option value="Lahore">Lahore</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Dubai">Dubai</option>
                      <option value="London">London</option>
                      <option value="Toronto">Toronto</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      WhatsApp / Contact Phone
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 4581920"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] font-mono tabular-nums focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Starting Rate
                    </span>
                    <input
                      type="text"
                      value={packageRate}
                      onChange={(e) => setPackageRate(e.target.value)}
                      placeholder="PKR 3,200 / head"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Referred By Code (Optional)
                    </span>
                    <input
                      type="text"
                      value={referredByCode}
                      onChange={(e) => setReferredByCode(e.target.value)}
                      placeholder="GT-PRN-7429"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] font-mono uppercase focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>
                </div>

                {formNotice && (
                  <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-lg px-3.5 py-2.5">
                    {formNotice}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl text-sm font-semibold text-white bg-maroon-gradient hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Complete Partner Registration &amp; Get Referral Code</span>
                </button>
              </form>
            </div>

            {/* Right: Partner Tiers & Referral Program Overview */}
            <div className="lg:col-span-5 bg-[#4a0c16] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-[#6d1220] shadow-lg">
              <div>
                <div className="text-xs font-semibold text-[#dcba6d] uppercase tracking-wider mb-2">
                  Partner &amp; Affiliate Rewards
                </div>
                <h3 className="font-serif text-2xl font-bold text-white leading-snug">
                  Earn on every vendor &amp; family you bring to GetTogether
                </h3>
                <p className="mt-2.5 text-sm text-[#f3e4e7] leading-relaxed">
                  Share your partner referral link with colleague vendors, bridal studios, and
                  wedding families across all 4 celebration categories.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="bg-black/25 border border-white/15 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-base font-bold text-[#dcba6d]">
                        Vendor Onboarding Bonus
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-white">
                        15% Commission
                      </span>
                    </div>
                    <p className="text-xs text-[#ecd9e0] mt-1">
                      Paid on every subscription and promoted listing booked through your code.
                    </p>
                  </div>

                  <div className="bg-black/25 border border-white/15 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-base font-bold text-[#dcba6d]">
                        Host Event Referral
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-white">
                        PKR 8,000 / Event
                      </span>
                    </div>
                    <p className="text-xs text-[#ecd9e0] mt-1">
                      Credited when a referred couple books a venue or full card bundle.
                    </p>
                  </div>

                  <div className="bg-black/25 border border-white/15 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-base font-bold text-[#dcba6d]">
                        Verified Partner Badge
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#fde68a]">
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Priority Ranking</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#ecd9e0] mt-1">
                      Appears across Muslim, Hindu, Christian &amp; Birthday search filters.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('referrals')}
                className="mt-6 w-full py-3 px-4 rounded-xl text-sm font-semibold text-[#2d1a04] bg-gold-gradient hover:brightness-105 cursor-pointer"
              >
                Open Partner Referral Dashboard &rarr;
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Referral KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#e9e1e2] rounded-xl p-5 shadow-sm">
                <div className="text-xs font-medium text-[#5e5257]">Partner Referral Code</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#6d1220] tabular-nums">
                  {activeReferralCode}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('code', activeReferralCode)}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer"
                >
                  {copiedKey === 'code' ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied Code</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Referral Code</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-white border border-[#e9e1e2] rounded-xl p-5 shadow-sm">
                <div className="text-xs font-medium text-[#5e5257]">Total Referrals Sent</div>
                <div className="mt-1 font-serif text-2xl font-bold text-[#211a1c] tabular-nums">
                  {totalReferrals}
                </div>
                <div className="mt-1 text-xs text-[#5e5257]">Vendors &amp; host bookings</div>
              </div>

              <div className="bg-white border border-[#e9e1e2] rounded-xl p-5 shadow-sm">
                <div className="text-xs font-medium text-[#5e5257]">Converted / Active</div>
                <div className="mt-1 font-serif text-2xl font-bold text-[#0e7a5f] tabular-nums">
                  {activeCount}
                </div>
                <div className="mt-1 text-xs text-[#5e5257]">Qualified for payout</div>
              </div>

              <div className="bg-[#4a0c16] text-white border border-[#6d1220] rounded-xl p-5 shadow-sm">
                <div className="text-xs font-medium text-[#dcba6d]">Earned Commission</div>
                <div className="mt-1 font-serif text-2xl font-bold text-white tabular-nums">
                  PKR {totalCommissionPkr.toLocaleString()}
                </div>
                <div className="mt-1 text-xs text-[#ecd9e0]">Monthly partner settlement</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Submit New Referral + Share Link Tools */}
              <div className="lg:col-span-5 bg-white border border-[#e9e1e2] rounded-2xl p-6 shadow-sm space-y-5">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#211a1c]">
                    Refer a Vendor or Couple
                  </h3>
                  <p className="text-xs text-[#5e5257] mt-1">
                    Log a direct referral or copy your partner link to send via WhatsApp.
                  </p>
                </div>

                <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-3.5 space-y-2.5">
                  <div className="text-[11px] font-semibold text-[#5e5257]">
                    Your Shareable Partner Link
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={referralUrl}
                      className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-white border border-[#e9e1e2] rounded-lg text-[#211a1c]"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy('link', referralUrl)}
                      className="px-3 py-1.5 rounded-lg bg-[#6d1220] text-white text-xs font-semibold hover:brightness-110 cursor-pointer shrink-0"
                    >
                      {copiedKey === 'link' ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('whatsapp', whatsappInviteText)}
                    className="w-full py-2 px-3 rounded-lg bg-[#0e7a5f] text-white text-xs font-semibold hover:brightness-110 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {copiedKey === 'whatsapp'
                        ? 'WhatsApp Referral Pitch Copied ✓'
                        : 'Copy WhatsApp Referral Message'}
                    </span>
                  </button>
                </div>

                <form onSubmit={handleAddReferral} className="space-y-3 pt-2 border-t border-[#e9e1e2]">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Referred Vendor or Family Name
                    </span>
                    <input
                      type="text"
                      required
                      value={refName}
                      onChange={(e) => setRefName(e.target.value)}
                      placeholder="e.g. Mehfil Caterers or Bilal Family"
                      className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                        Referral Type
                      </span>
                      <select
                        value={refType}
                        onChange={(e) =>
                          setRefType(e.target.value as 'Vendor Partner' | 'Wedding Host Booking')
                        }
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      >
                        <option value="Vendor Partner">Vendor Partner</option>
                        <option value="Wedding Host Booking">Wedding Host Booking</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                        City
                      </span>
                      <select
                        value={refCity}
                        onChange={(e) => setRefCity(e.target.value)}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      >
                        <option value="Karachi">Karachi</option>
                        <option value="Lahore">Lahore</option>
                        <option value="Islamabad">Islamabad</option>
                        <option value="Dubai">Dubai</option>
                        <option value="London">London</option>
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Contact WhatsApp / Phone
                    </span>
                    <input
                      type="tel"
                      required
                      value={refPhone}
                      onChange={(e) => setRefPhone(e.target.value)}
                      placeholder="+92 300 9876543"
                      className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] font-mono tabular-nums focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-[#2d1a04] bg-gold-gradient hover:brightness-105 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Submit Partner Referral</span>
                  </button>
                </form>
              </div>

              {/* Right: Referrals Tracking Table */}
              <div className="lg:col-span-7 bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-[#e9e1e2] flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#211a1c]">
                      Partner Referral Ledger
                    </h3>
                    <p className="text-xs text-[#5e5257]">
                      Click any status button to update referral progress
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#6d1220] tabular-nums">
                    {totalReferrals} entries
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#fdf8f5] border-b border-[#e9e1e2] text-[11px] font-semibold text-[#5e5257] uppercase tracking-wider">
                        <th className="py-3 px-4">Referred Partner / Host</th>
                        <th className="py-3 px-3">Type</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-4 text-right">Reward</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e9e1e2] text-xs sm:text-sm">
                      {referrals.map((row) => (
                        <tr key={row.id} className="hover:bg-[#fdf8f5]/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#211a1c]">{row.referredName}</div>
                            <div className="text-[11px] text-[#5e5257] font-mono tabular-nums">
                              {row.city} &middot; {row.phone}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-xs text-[#5e5257]">
                            {row.referralType}
                          </td>
                          <td className="py-3.5 px-3">
                            <button
                              type="button"
                              onClick={() => handleCycleStatus(row.id)}
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                row.status === 'Booking Confirmed' || row.status === 'Onboarded'
                                  ? 'bg-[#ecfdf5] text-[#0e7a5f]'
                                  : 'bg-[#fdf0f3] text-[#6d1220]'
                              }`}
                            >
                              {row.status}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#211a1c] tabular-nums whitespace-nowrap">
                            PKR {row.commissionPkr.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
