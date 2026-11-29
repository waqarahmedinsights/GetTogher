import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BANNER_IMAGES } from '../data/celebrationData';
import { getLanguageMeta } from '../data/languagesAndMedia';
import { EventLanguageCode } from '../types/appWorkspace';
import { BannerImage } from './BannerImage';
import { GetTogetherLogo } from './GetTogetherLogo';
import { StoreButtons, StorePlatform } from './StoreButtons';

interface HeroBannerSectionProps {
  language?: EventLanguageCode;
  onOpenInstall: (platform?: StorePlatform) => void;
  onOpenLogin: () => void;
}

const HERO_METRICS = [
  {
    value: '3,000+ Cards',
    label: 'Pure Foil Card Studio',
    detail: '500+ designs per tradition · Editable stories',
  },
  {
    value: 'All Traditions',
    label: 'Muslim · Hindu · Sikh · Christian',
    detail: 'Plus Corporate & Milestones',
  },
  {
    value: 'QR · Link · Code',
    label: 'Zero-Friction Guest Entry',
    detail: 'No app needed to RSVP',
  },
  {
    value: 'PKR 0',
    label: 'Free to Start Hosting',
    detail: 'iPhone · Android · Web',
  },
];

export function HeroBannerSection({
  language = 'en',
  onOpenInstall,
  onOpenLogin,
}: HeroBannerSectionProps) {
  const langMeta = getLanguageMeta(language);

  return (
    <section id="top" dir={langMeta.dir} className="bg-white border-b border-[#e8dfe0]">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-5 pb-10 md:pt-7 md:pb-12">
        {/* Main Full-Bleed Architectural Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-[#e8dfe0] min-h-[440px] md:min-h-[520px] flex items-end gt-shadow-royal">
          <div className="absolute inset-0">
            <BannerImage
              src={BANNER_IMAGES.hero}
              alt="Grand evening wedding courtyard marquee with maroon drapery, antique gold chandeliers, and floral aisle"
              fallbackTitle="Every Celebration, Together"
              priority
              scrimClassName="absolute inset-0 bg-gradient-to-t from-[#1c0409]/95 via-[#380812]/72 to-[#1c0409]/25"
            />
          </div>

          <div className="relative z-10 w-full p-6 sm:p-10 md:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <GetTogetherLogo variant="light" size="md" />
                {language !== 'en' && (
                  <span className="text-xs font-semibold text-[#dcba6d]">
                    &middot; {langMeta.copy.invitedEyebrow}
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl md:text-[3.5rem] font-bold text-white leading-[1.08] tracking-tight">
                Every celebration, planned in one place
              </h1>

              <p className="mt-4 text-base sm:text-lg text-[#f5e7ea] leading-relaxed max-w-xl">
                Browse 3,000+ architectural foil digital invitations here, then sign in with Google
                or mobile OTP to launch your complete Host, Guest, Partner &amp; Admin Suite.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3.5 text-sm sm:text-base font-bold text-[#2b1904] bg-gold-gradient rounded-xl hover:brightness-105 transition-editorial whitespace-nowrap shrink-0 cursor-pointer gt-shadow-card gt-shimmer-btn gt-tactile focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dcba6d]"
                >
                  <span>Log In / Sign Up</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href="#studio"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 py-3.5 text-sm sm:text-base font-semibold text-white border border-white/30 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-editorial whitespace-nowrap shrink-0 gt-tactile"
                >
                  Explore Card Designs
                </a>
              </div>

              <div className="mt-7 pt-5 border-t border-white/15">
                <div className="text-xs font-medium text-[#f8efdb]/90 mb-3">
                  Available free on iOS, Android &amp; Desktop Web
                </div>
                <StoreButtons
                  onSelectPlatform={(platform) => onOpenInstall(platform)}
                  tone="dark"
                  showWeb
                />
              </div>
            </motion.div>

            {/* Clean Editorial Invite Code Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block w-72 bg-[#1a0509]/85 backdrop-blur-md border border-[#dcba6d]/45 rounded-2xl p-5 text-white shrink-0 gt-shadow-royal gt-foil-sweep"
            >
              <div className="text-xs font-medium text-[#dcba6d]">Live Event Invite Code</div>
              <div className="mt-1.5 font-mono text-2xl font-bold tracking-wider tabular-nums text-white">
                GT-849210
              </div>
              <p className="mt-2 text-xs text-[#ebd8de] leading-relaxed">
                Guests scan a QR pass, tap a WhatsApp link, or type the short code to open the
                animated invitation story instantly.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {HERO_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl px-5 py-4 transition-all hover:border-[#c19a4b]/60 gt-shadow-card gt-card-lift"
            >
              <div className="font-serif text-xl sm:text-2xl font-bold text-[#6d1220] tabular-nums">
                {metric.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#1e1719]">{metric.label}</div>
              <div className="mt-0.5 text-xs text-[#5c5054]">{metric.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

