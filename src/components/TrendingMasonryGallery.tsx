import { useMemo, useState } from 'react';
import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { CardDesign, CardTraditionCategory } from '../data/cardCatalog';
import { queryCardDatabase } from '../data/largeCatalogDb';
import { getLanguageMeta } from '../data/languagesAndMedia';
import { EventLanguageCode } from '../types/appWorkspace';
import { getCoupleMonogram } from '../types/cardStudio';
import { triggerHaptic } from '../utils/haptics';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';

interface TrendingMasonryGalleryProps {
  language?: EventLanguageCode;
  onSelectCardForStudio: (card: CardDesign) => void;
  onOpenEnvelopePreview: (card: CardDesign) => void;
}

const MASONRY_FILTERS: (CardTraditionCategory | 'All')[] = [
  'All',
  'Muslim',
  'Hindu',
  'Sikh',
  'Christian',
  'Corporate',
  'Birthday & More',
];

const ASPECT_CLASSES = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[2/3]',
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[3/4]',
  'aspect-[2/3]',
  'aspect-[4/5]',
];

export function TrendingMasonryGallery({
  language = 'en',
  onSelectCardForStudio,
  onOpenEnvelopePreview,
}: TrendingMasonryGalleryProps) {
  const [tradition, setTradition] = useState<CardTraditionCategory | 'All'>('All');
  const langMeta = getLanguageMeta(language);

  const masonryCards = useMemo(() => {
    const res = queryCardDatabase({
      category: tradition,
      offset: 0,
      limit: 12,
      showcase: tradition === 'All',
    });
    return res.cards.slice(0, 8);
  }, [tradition]);

  return (
    <section
      id="trending-cards"
      dir={langMeta.dir}
      className="py-12 md:py-18 bg-[#faf6f4] border-b border-[#e8dfe0]"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d1220] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c19a4b]" aria-hidden="true" />
              <span>Pinterest-Inspired Card Gallery</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1e1719] leading-tight">
              Trending heirloom &amp; foil invitation silhouettes
            </h2>
            <p className="mt-2 text-sm text-[#5c5054]">
              Tap any card to animate the wax-seal story or customize calligraphy and colors in the studio.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {MASONRY_FILTERS.map((f) => {
              const active = tradition === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setTradition(f);
                  }}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#6d1220] text-white gt-shadow-card'
                      : 'bg-white text-[#5c5054] border border-[#e8dfe0] hover:border-[#6d1220]'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-col Mobile / 3-col Tablet / 4-col Desktop Pinterest Columns */}
        <div className="columns-2 sm:columns-3 lg:columns-4 gap-3.5 sm:gap-4 space-y-3.5 sm:space-y-4">
          {masonryCards.map((card, idx) => {
            const accentInk = card.isDarkCanvas ? '#e5c67b' : card.accentColor || '#6d1220';
            const textInk = card.isDarkCanvas ? '#fdf8f5' : card.textColor || '#231a1c';
            const monogram = getCoupleMonogram(card.defaultCouple);
            const aspectCls = ASPECT_CLASSES[idx % ASPECT_CLASSES.length];
            const isArch = (card.designStyle || 'arch-foil') === 'arch-foil';

            return (
              <div
                key={card.id}
                className="break-inside-avoid rounded-2xl overflow-hidden bg-white border border-[#e8dfe0] gt-shadow-card gt-card-lift gt-foil-sweep flex flex-col"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    triggerHaptic('medium');
                    onSelectCardForStudio(card);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerHaptic('medium');
                      onSelectCardForStudio(card);
                    }
                  }}
                  className={`relative ${aspectCls} p-4 sm:p-5 flex flex-col justify-between text-center cursor-pointer`}
                  style={{ color: textInk }}
                >
                  <CoutureCardBackdrop
                    isDark={card.isDarkCanvas}
                    bgImageUrl={card.canvasImage}
                    accentColor={accentInk}
                    designStyle={card.designStyle}
                    tradition={card.tradition}
                    compact
                  />

                  <div className="relative z-10 pt-2">
                    <span
                      className="gt-font-heritage text-[9px] font-bold tracking-[0.22em]"
                      style={{ color: accentInk }}
                    >
                      {card.tradition}
                    </span>
                  </div>

                  <div className="relative z-10 my-auto space-y-2 px-1">
                    {/* Tactile Wax-Seal Crest Monogram */}
                    <div
                      className={`mx-auto w-10 h-10 ${
                        isArch ? 'rounded-t-full rounded-b-lg' : 'rounded-full'
                      } border flex items-center justify-center gt-font-cormorant text-xs font-bold shadow-xs`}
                      style={{
                        borderColor: `${accentInk}cc`,
                        color: accentInk,
                        backgroundColor: card.isDarkCanvas
                          ? 'rgba(18, 4, 8, 0.55)'
                          : 'rgba(255, 252, 247, 0.88)',
                      }}
                    >
                      {monogram}
                    </div>

                    <div className="text-[10px] uppercase tracking-[0.14em] opacity-80 line-clamp-1">
                      {card.eventTitle}
                    </div>

                    <div className="gt-font-calligraphic text-2xl sm:text-[26px] leading-tight line-clamp-2 px-1">
                      {card.defaultCouple}
                    </div>

                    <div className="flex items-center justify-center gap-1.5">
                      <span className="w-5 h-px opacity-75" style={{ backgroundColor: accentInk }} />
                      <span
                        className="w-1.5 h-1.5 rotate-45 inline-block"
                        style={{ backgroundColor: accentInk }}
                      />
                      <span className="w-5 h-px opacity-75" style={{ backgroundColor: accentInk }} />
                    </div>

                    <div className="text-[10px] font-medium opacity-85 line-clamp-1">
                      {card.defaultDate.split('·').slice(0, 2).join(' · ')}
                    </div>
                  </div>

                  <div className="relative z-10 pb-1 text-[10px] font-semibold tracking-wide truncate opacity-85">
                    {card.themeName}
                  </div>
                </div>

                <div className="p-2.5 bg-white border-t border-[#f1e9ea] grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      onOpenEnvelopePreview(card);
                    }}
                    className="min-h-[40px] px-2 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[11px] font-bold text-[#6d1220] inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="w-3 h-3" aria-hidden="true" />
                    <span>Reveal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      onSelectCardForStudio(card);
                    }}
                    className="min-h-[40px] px-2 py-1.5 rounded-xl bg-maroon-gradient text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer hover:brightness-110 whitespace-nowrap"
                  >
                    <span>Customize</span>
                    <ArrowRight className="w-3 h-3 text-[#dcba6d]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
