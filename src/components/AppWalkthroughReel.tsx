import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Gift,
  Lock,
  MapPin,
  Pause,
  Play,
  QrCode,
  Send,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';
import { BANNER_IMAGES } from '../data/celebrationData';
import { BannerImage } from './BannerImage';
import { GetTogetherAppIcon } from './GetTogetherLogo';

export type WalkthroughTargetRole = 'host' | 'guest' | 'provider';

interface AppWalkthroughReelProps {
  isSignedUp: boolean;
  onOpenRoleInApp: (role: WalkthroughTargetRole) => void;
  onRequireAppSignup: (reason: string, onUnlocked?: () => void) => void;
}

interface ReelSlide {
  id: string;
  role: WalkthroughTargetRole;
  stepLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  highlights: string[];
}

const REEL_SLIDES: ReelSlide[] = [
  {
    id: 'process-rsvp',
    role: 'host',
    stepLabel: '01 · Host Event & RSVP Ledger',
    title: 'Send invites, collect live RSVPs & track special dietary plates',
    subtitle:
      'Once you sign in inside the GetTogether App, manage confirmed seats, pending families, vegetarian/halal preferences, and digital Salami gifts in one live ledger.',
    ctaLabel: 'Open Host RSVP Dashboard in App',
    highlights: [
      'One-tap WhatsApp & QR wedding pass sharing',
      'Confirmed, Pending & Declined headcounts synced live',
      'Verified Salami & cash gift receipt proof',
    ],
  },
  {
    id: 'process-guest',
    role: 'guest',
    stepLabel: '02 · Guest Story Pass & Envelope Reveal',
    title: 'Guests open their wax-seal reveal, ceremony windows & live venue map',
    subtitle:
      'No cluttered long pages — every ceremony, dress code note, and check-in map opens in its own swipeable mobile window.',
    ctaLabel: 'Preview Guest Pass Mode in App',
    highlights: [
      'Animated 3D Burgundy Envelope Reveal',
      'Separate swipe window for every wedding ceremony',
      'Direct Google Maps directions & personal QR pass',
    ],
  },
  {
    id: 'process-vendor',
    role: 'provider',
    stepLabel: '03 · Partner Referrals & Provider Info',
    title: 'Referrals & service provider tools — preview info here, manage inside Portal',
    subtitle:
      'Learn how venues, salons, photographers & caterers earn 15% referral commission. All referral codes, payouts, ad boosts, and booking approvals activate inside your signed-in Portal.',
    ctaLabel: 'Open Partner & Referral Portal',
    highlights: [
      'Informational referral overview (live tracking after sign-in)',
      'Accept or decline client celebration bookings in one tap',
      'Referral link generation & commission ledger inside Portal',
    ],
  },
];

export function AppWalkthroughReel({
  isSignedUp,
  onOpenRoleInApp,
  onRequireAppSignup,
}: AppWalkthroughReelProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % REEL_SLIDES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = REEL_SLIDES[activeIdx];

  const handleAction = (role: WalkthroughTargetRole, label: string) => {
    if (isSignedUp) {
      onOpenRoleInApp(role);
      return;
    }
    onRequireAppSignup(`Sign up or log in to launch ${label}`, () => onOpenRoleInApp(role));
  };

  return (
    <section
      id="vendors"
      className="py-16 md:py-24 bg-[#fdf8f5] border-b border-[#e9e1e2] scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
              Inside The GetTogether App &middot; Live Preview Reel
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#211a1c] leading-tight">
              Watch the full app workflow — sign in to manage RSVPs, bookings &amp; partners
            </h2>
            <p className="mt-3 text-base text-[#5e5257] leading-relaxed">
              Explore every card design freely on this page. As soon as you want to send invitations,
              track guest headcounts, accept vendor orders, or earn referral rewards, step straight into
              the GetTogether App.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#e9e1e2] text-xs font-semibold text-[#211a1c] hover:border-[#6d1220] cursor-pointer shadow-xs"
            >
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                  <span>Pause Walkthrough</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                  <span>Play Walkthrough</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleAction(current.role, current.ctaLabel)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs sm:text-sm font-semibold hover:brightness-110 cursor-pointer gt-shadow-card gt-shimmer-btn gt-tactile"
            >
              <span>{isSignedUp ? 'Open App Workspace' : 'Sign Up & Open App'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* GIF-Style Animated Reel Viewport + Interactive Stepper */}
        <div
          id="partners"
          className="bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden gt-shadow-royal grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          {/* Left: Step List + Key Capabilities + Login CTA */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#e9e1e2] space-y-6">
            <div className="space-y-3">
              {REEL_SLIDES.map((slide, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveIdx(idx);
                    }}
                    className={`w-full text-left rounded-xl p-4 border transition-all cursor-pointer gt-card-lift gt-tactile ${
                      active
                        ? 'bg-[#4a0c16] text-white border-[#dcba6d] gt-shadow-card'
                        : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2] hover:border-[#6d1220]/40'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-semibold uppercase tracking-wider ${
                        active ? 'text-[#dcba6d]' : 'text-[#6d1220]'
                      }`}
                    >
                      {slide.stepLabel}
                    </div>
                    <div className="font-serif text-base font-bold mt-1 leading-snug">
                      {slide.title}
                    </div>
                    {active && (
                      <div className="mt-2 h-1 w-full bg-white/15 rounded-full overflow-hidden">
                        <motion.div
                          key={`progress-${activeIdx}-${playing}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: playing ? 1 : 0.45 }}
                          transition={{ duration: playing ? 4.2 : 0.3, ease: 'linear' }}
                          style={{ transformOrigin: 'left' }}
                          className="h-full bg-[#dcba6d]"
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#e9e1e2]">
              <div className="text-xs font-semibold text-[#5e5257] uppercase tracking-wider">
                Included After Sign-In
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#211a1c]">
                {current.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-[#0e7a5f] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleAction(current.role, current.ctaLabel)}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gold-gradient text-[#2d1a04] text-xs sm:text-sm font-bold hover:brightness-105 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                {!isSignedUp && <Lock className="w-4 h-4" aria-hidden="true" />}
                <span>{current.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right: Animated App Walkthrough Reel Canvas ("Live App Recording" Aesthetic) */}
          <div className="lg:col-span-7 bg-[#24060c] p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            {/* Subtle Gold Architectural Halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#dcba6d]/15 blur-3xl"
            />

            <div className="relative z-10 flex items-center justify-between gap-3 text-xs text-[#f8efdb] mb-5">
              <div className="inline-flex items-center gap-2 font-semibold">
                <GetTogetherAppIcon size="xs" />
                <span>App Walkthrough Preview</span>
              </div>
              <span className="font-mono text-[11px] text-[#dcba6d] tabular-nums">
                Screen {activeIdx + 1} / {REEL_SLIDES.length}
              </span>
            </div>

            <div className="relative z-10 flex-1 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {current.role === 'host' && (
                  <motion.div
                    key="reel-host"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#dcba6d]/40"
                  >
                    <div className="bg-[#4a0c16] text-white px-5 py-4 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-[#dcba6d] font-semibold">
                          Host Dashboard &middot; Saira &amp; Zain Wedding
                        </div>
                        <div className="font-serif text-lg font-bold">
                          Guest RSVP &amp; Catering Headcount
                        </div>
                      </div>
                      <span className="font-mono text-xs bg-white/15 px-2.5 py-1 rounded text-[#fde68a]">
                        GT-849210
                      </span>
                    </div>

                    <div className="p-5 space-y-4">
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="bg-[#ecfdf5] border border-[#0e7a5f]/25 rounded-xl p-3">
                          <div className="font-serif text-xl font-bold text-[#0e7a5f] tabular-nums">
                            248
                          </div>
                          <div className="text-[11px] text-[#5e5257]">Confirmed</div>
                        </div>
                        <div className="bg-[#fffbeb] border border-[#b45309]/25 rounded-xl p-3">
                          <div className="font-serif text-xl font-bold text-[#b45309] tabular-nums">
                            34
                          </div>
                          <div className="text-[11px] text-[#5e5257]">Pending</div>
                        </div>
                        <div className="bg-[#fdf0f3] border border-[#6d1220]/20 rounded-xl p-3">
                          <div className="font-serif text-xl font-bold text-[#6d1220] tabular-nums">
                            42
                          </div>
                          <div className="text-[11px] text-[#5e5257]">Special Plates</div>
                        </div>
                      </div>

                      <div className="divide-y divide-[#e9e1e2] border border-[#e9e1e2] rounded-xl text-xs">
                        {[
                          { name: 'Tariq & Uzma Mahmood', meta: '4 Seats · Standard Halal · Table T-02', status: 'Confirmed' },
                          { name: 'Dr. Priya & Rohan Sharma', meta: '2 Seats · Vegetarian · Table T-05', status: 'Confirmed' },
                          { name: 'Hannah & Daniel George', meta: '2 Seats · Gluten-Free · Invited', status: 'Pending' },
                        ].map((row) => (
                          <div key={row.name} className="px-4 py-2.5 flex items-center justify-between gap-2">
                            <div>
                              <div className="font-semibold text-[#211a1c]">{row.name}</div>
                              <div className="text-[11px] text-[#5e5257]">{row.meta}</div>
                            </div>
                            <span
                              className={`font-semibold ${
                                row.status === 'Confirmed' ? 'text-[#0e7a5f]' : 'text-[#b45309]'
                              }`}
                            >
                              {row.status}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#5e5257] bg-[#fdf8f5] rounded-xl px-4 py-2.5 border border-[#e9e1e2]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#211a1c]">
                          <Send className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                          <span>Send WhatsApp Invite &amp; Manage Seats in App</span>
                        </span>
                        <span className="font-semibold text-[#6d1220]">Host Mode &rarr;</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {current.role === 'guest' && (
                  <motion.div
                    key="reel-guest"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#dcba6d]/40"
                  >
                    <div className="h-36 relative">
                      <BannerImage
                        src={BANNER_IMAGES.muslim}
                        alt="Guest Celebration Pass Walkthrough"
                        fallbackTitle="Saira & Zain — Guest Pass"
                        scrimClassName="absolute inset-0 bg-gradient-to-t from-[#2b0910]/92 via-[#2b0910]/45 to-transparent"
                      />
                      <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between text-white">
                        <div>
                          <div className="text-[11px] text-[#dcba6d] font-semibold">
                            Guest Celebration Pass &middot; Code GT-849210
                          </div>
                          <div className="font-serif text-xl font-bold">
                            Saira &amp; Zain — Sacred Nikah
                          </div>
                        </div>
                        <QrCode className="w-7 h-7 text-[#dcba6d]" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-3">
                          <div className="text-[#5e5257] flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                            <span>Ceremony Date</span>
                          </div>
                          <div className="font-semibold text-[#211a1c] mt-1">
                            Sat, 20 Dec &middot; 7:30 PM
                          </div>
                        </div>
                        <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-3">
                          <div className="text-[#5e5257] flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                            <span>Location Pin</span>
                          </div>
                          <div className="font-semibold text-[#211a1c] mt-1">
                            Royal Haveli, Lahore
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#ecfdf5] border border-[#0e7a5f]/30 rounded-xl p-3.5 flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0e7a5f] inline-flex items-center gap-1.5">
                          <Gift className="w-4 h-4" aria-hidden="true" />
                          <span>Each ceremony opens in its own window + Salami gift &amp; RSVP</span>
                        </span>
                        <span className="font-mono font-bold text-[#0e7a5f]">2 Seats</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {current.role === 'provider' && (
                  <motion.div
                    key="reel-provider"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#dcba6d]/40"
                  >
                    <div className="bg-[#4a0c16] text-white px-5 py-4 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-[#dcba6d] font-semibold">
                          Service Provider &amp; Partner Portal
                        </div>
                        <div className="font-serif text-lg font-bold">
                          Orders, Local Ads &amp; Referral Commissions
                        </div>
                      </div>
                      <Store className="w-6 h-6 text-[#dcba6d]" aria-hidden="true" />
                    </div>

                    <div className="p-5 space-y-3 text-xs">
                      <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-3.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-[#211a1c]">
                            Walima Stage &amp; Candlelit Decor (250 Guests)
                          </div>
                          <div className="text-[#5e5257] mt-0.5">
                            Zain &amp; Saira &middot; Lahore &middot; PKR 185,000
                          </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-lg bg-[#0e7a5f] text-white font-semibold shrink-0">
                          Accept Booking
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-3">
                          <div className="text-[#5e5257] flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                            <span>Daily Ad Reach</span>
                          </div>
                          <div className="font-serif text-lg font-bold text-[#6d1220] mt-1 tabular-nums">
                            ~9,000 families/day
                          </div>
                        </div>
                        <div className="bg-[#4a0c16] text-white rounded-xl p-3">
                          <div className="text-[#dcba6d] flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Partner Reward</span>
                          </div>
                          <div className="font-serif text-lg font-bold mt-1 tabular-nums">
                            15% Commission
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between text-xs text-[#ecd9e0]">
              <span>Available on Web, iPhone PWA &amp; Android APK</span>
              <button
                type="button"
                onClick={() => handleAction(current.role, current.ctaLabel)}
                className="text-[#dcba6d] font-semibold underline cursor-pointer"
              >
                {isSignedUp ? 'Go to App Workspace →' : 'Sign Up Now →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
