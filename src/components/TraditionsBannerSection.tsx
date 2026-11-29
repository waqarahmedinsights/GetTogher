import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe } from 'lucide-react';
import { TRADITIONS, TraditionKey } from '../data/celebrationData';
import { SUPPORTED_LANGUAGES } from '../data/languagesAndMedia';
import { EventLanguageCode } from '../types/appWorkspace';
import { BannerImage } from './BannerImage';

interface TraditionsBannerSectionProps {
  language?: EventLanguageCode;
  onChangeLanguage?: (lang: EventLanguageCode) => void;
}

export function TraditionsBannerSection({
  language,
  onChangeLanguage,
}: TraditionsBannerSectionProps) {
  const [activeId, setActiveId] = useState<TraditionKey>('muslim');
  const [localLang, setLocalLang] = useState<EventLanguageCode>('en');
  const previewLang = language ?? localLang;
  const setPreviewLang = onChangeLanguage ?? setLocalLang;
  const active = TRADITIONS.find((t) => t.id === activeId) ?? TRADITIONS[0];
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === previewLang) ?? SUPPORTED_LANGUAGES[0];

  return (
    <section id="traditions" className="py-14 md:py-20 bg-[#faf6f4] border-b border-[#e8dfe0]">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#6d1220] mb-2">
              Traditions &amp; Corporate Events
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1e1719] leading-tight">
              Muslim, Corporate, Hindu, Sikh, Christian &amp; milestone celebrations
            </h2>
            <p className="mt-3 text-base text-[#5c5054] leading-relaxed">
              Every wedding tradition, Eid gathering, and Corporate summit opens its own ceremony
              timeline in English, Urdu, Hindi, Arabic, Punjabi, French, or Spanish.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select celebration tradition"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-white border border-[#e8dfe0] rounded-2xl self-start lg:self-auto"
          >
            {TRADITIONS.map((tradition) => {
              const isSelected = tradition.id === activeId;
              return (
                <button
                  key={tradition.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(tradition.id)}
                  className={`min-h-[38px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-editorial whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#6d1220] text-white shadow-xs'
                      : 'text-[#5c5054] hover:text-[#1e1719] hover:bg-[#faf6f4]'
                  }`}
                >
                  {tradition.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-Language Preview Bar */}
        <div className="mb-7 p-3.5 sm:px-5 rounded-2xl bg-white border border-[#e8dfe0] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6d1220]">
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Global Invite Languages Included:</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:pb-0">
            {SUPPORTED_LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setPreviewLang(l.code)}
                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  previewLang === l.code
                    ? 'bg-[#6d1220] text-white'
                    : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0] hover:border-[#6d1220]'
                }`}
              >
                {l.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Feature Panoramic Tradition Banner */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              dir={langMeta.dir}
              className="relative rounded-3xl overflow-hidden border border-[#e8dfe0] bg-[#24060c] min-h-[280px] sm:min-h-[340px] flex items-end mb-6"
            >
              <div className="absolute inset-0">
                <BannerImage
                  src={active.bannerImage}
                  alt={active.bannerCaption}
                  fallbackTitle={active.bannerCaption}
                  scrimClassName="absolute inset-0 bg-gradient-to-r from-[#1d0409]/92 via-[#24060c]/68 to-[#24060c]/20"
                />
              </div>

              <div className="relative z-10 p-7 sm:p-10 md:p-12 max-w-2xl text-white">
                <div className="text-xs font-semibold text-[#dcba6d] mb-2">
                  {langMeta.copy.invitedEyebrow} &middot; {active.bannerCaption}
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                  {active.headline}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#f3e4e7] leading-relaxed">
                  {active.subline}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {active.events.map((item, idx) => (
                <div
                  key={item.name}
                  className="bg-white border border-[#e8dfe0] rounded-2xl p-6 flex flex-col justify-between transition-colors hover:border-[#c19a4b]/70"
                >
                  <div>
                    <div className="text-xs font-medium text-[#5c5054] mb-2 tabular-nums">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true" className="mx-1.5">
                        &middot;
                      </span>
                      <span>{item.timing}</span>
                    </div>
                    <h4 className="font-serif text-xl font-bold text-[#1e1719]">{item.name}</h4>
                    <p className="mt-2 text-sm text-[#5c5054] leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
