import { FormEvent, MouseEvent, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Copy,
  Edit3,
  Gift,
  Globe,
  Heart,
  Link2,
  Music,
  Palette,
  Pause,
  Play,
  QrCode,
  Send,
  Sparkles,
  Type,
  Users,
  Wallet,
} from 'lucide-react';
import { queryCardDatabase } from '../data/largeCatalogDb';
import {
  COLOR_THEME_PRESETS,
  FONT_PRESETS,
  getColorTheme,
  getFontClass,
} from '../data/languagesAndMedia';
import { AppEventRecord } from '../types/appWorkspace';
import { celebrationAudio } from '../utils/celebrationAudio';
import { computeAdaptiveCardTheme } from '../utils/contrastTheme';
import { useGoogleFont } from '../utils/webDesignLibrary';
import { DesignExplorerModal, DesignExplorerSection } from './DesignExplorerModal';
import { EnvelopeVideoModal } from './EnvelopeVideoModal';
import { EventQrMatrix } from './EventQrMatrix';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { ShareViaQrModal } from './ShareViaQrModal';

type StudioSubTab = 'details' | 'themes' | 'photos' | 'story' | 'share' | 'gifts' | 'wishes';

interface MobileCardStudioViewProps {
  event: AppEventRecord;
  onToggleActive: (ev: AppEventRecord) => Promise<void>;
  onToggleFunction: (ev: AppEventRecord, fnId: string) => Promise<void>;
  onPatchEvent: (ev: AppEventRecord, patch: Partial<AppEventRecord>, msg: string) => Promise<void>;
  onToggleOptionalModule: (
    ev: AppEventRecord,
    key: 'dressCode' | 'mealPreference' | 'salami' | 'giftRegistry'
  ) => Promise<void>;
  onOpenGuestsTab: () => void;
  onOpenCheckInQr: () => void;
  onEditEvent?: () => void;
  onToast: (msg: string) => void;
}

interface WishEntry {
  id: string;
  author: string;
  text: string;
  sentAt: string;
}

function getInitials(couple: string): string {
  const parts = couple
    .split(/[\s&·]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return 'GT';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}`.toUpperCase();
}

export function MobileCardStudioView({
  event,
  onToggleActive,
  onToggleFunction,
  onPatchEvent,
  onToggleOptionalModule,
  onOpenGuestsTab,
  onOpenCheckInQr,
  onEditEvent,
  onToast,
}: MobileCardStudioViewProps) {
  const [subTab, setSubTab] = useState<StudioSubTab>('details');
  const [storyPlaying, setStoryPlaying] = useState(false);
  const [revealModalOpen, setRevealModalOpen] = useState(false);
  const [qrShareOpen, setQrShareOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [explorerSection, setExplorerSection] = useState<DesignExplorerSection>('fonts');
  useGoogleFont(event.customFontName);

  const openExplorer = (sec: DesignExplorerSection) => {
    setExplorerSection(sec);
    setExplorerOpen(true);
  };
  const [cardTilt, setCardTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
  });
  const [wishName, setWishName] = useState('');
  const [wishText, setWishText] = useState('');

  const handleCardPointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const yPct = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setCardTilt({
      rx: (0.5 - yPct) * 6,
      ry: (xPct - 0.5) * 8,
      gx: Math.round(xPct * 100),
      gy: Math.round(yPct * 100),
    });
  };
  const [wishes, setWishes] = useState<WishEntry[]>([
    {
      id: 'w-1',
      author: 'Tariq & Uzma Mahmood',
      text: 'Wishing you both endless blessings, joy, and warm memories together!',
      sentAt: 'Today · 11:10 AM',
    },
    {
      id: 'w-2',
      author: 'Dr. Priya & Rohan',
      text: 'Counting down the days to celebrate with your family!',
      sentAt: 'Yesterday',
    },
  ]);

  const opts = event.enabledOptions ?? {
    dressCode: false,
    mealPreference: false,
    salami: false,
    giftRegistry: false,
  };

  const totalGuestsDisplay = Math.max(event.confirmedGuests + event.pendingGuests, 120);
  const monogram = getInitials(event.couple);
  const dateParts = event.date.split('·').map((s) => s.trim());
  const dateDisplay = dateParts[1] || dateParts[0] || event.date;
  const dayDisplay = dateParts[0] || 'Celebration';
  const timeDisplay = dateParts[2] || event.functions[0]?.time || '7:30 PM';

  const baseThemeMeta = getColorTheme(event.colorTheme);
  const adaptiveTheme = computeAdaptiveCardTheme({
    bgHex: event.customBgHex || baseThemeMeta.bgHex,
    accentHex: event.customAccentHex || baseThemeMeta.accentHex,
    preferredIsDark: baseThemeMeta.isDark,
    hasPhotoBg: Boolean(event.bgImageUrl),
  });
  const themeMeta = {
    ...baseThemeMeta,
    bgHex: adaptiveTheme.bgHex,
    accentHex: adaptiveTheme.readableAccentHex,
    isDark: adaptiveTheme.isDark,
    textHex: !event.customBgHex ? baseThemeMeta.textHex : adaptiveTheme.textHex,
    mutedTextHex: adaptiveTheme.mutedTextHex,
    panelBg: adaptiveTheme.panelBg,
    panelBorder: adaptiveTheme.panelBorder,
    crestBg: adaptiveTheme.crestBg,
    textShadow: adaptiveTheme.textShadow,
  };
  const coupleFontClass = getFontClass(event.fontFamily);
  const catalogCards = queryCardDatabase({ category: event.tradition, offset: 0, limit: 12 }).cards;
  const activeCatalogCard =
    catalogCards.find((c) => c.id === event.cardTemplateId) || catalogCards[0];

  const handleToggleStory = () => {
    if (storyPlaying) {
      celebrationAudio.stop();
      setStoryPlaying(false);
      setRevealModalOpen(false);
    } else {
      celebrationAudio.start();
      setStoryPlaying(true);
      setRevealModalOpen(true);
      onToast(`Playing royal animated invitation reveal for ${event.couple}.`);
    }
  };

  const handleMoveFunction = async (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= event.functions.length) return;
    const copy = [...event.functions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    await onPatchEvent(event, { functions: copy }, 'Card ceremony order updated.');
  };

  const handleAddWish = (e: FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    setWishes((prev) => [
      {
        id: `w-${Date.now()}`,
        author: wishName.trim() || 'Invited Family Guest',
        text: wishText.trim(),
        sentAt: 'Just now',
      },
      ...prev,
    ]);
    setWishText('');
    onToast('Blessing & wish posted to the card!');
  };

  const SUB_TABS: { id: StudioSubTab; label: string }[] = [
    { id: 'details', label: 'Details' },
    { id: 'themes', label: 'Themes & Cards' },
    { id: 'photos', label: 'Paper Finish' },
    { id: 'story', label: 'Story' },
    { id: 'share', label: 'Share' },
    { id: 'gifts', label: 'Gifts' },
    { id: 'wishes', label: 'Wishes' },
  ];

  return (
    <div className="space-y-4">
      {/* Event Top Summary Box */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#6d1220] truncate">
              {event.couple}
            </h2>
            <div className="text-xs text-[#5c5054]">
              {event.tradition} &middot; {event.city}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onEditEvent && (
              <button
                type="button"
                onClick={onEditEvent}
                className="px-3 py-1.5 rounded-full bg-[#fdf0f3] border border-[#6d1220]/30 text-xs font-bold text-[#6d1220] inline-flex items-center gap-1 cursor-pointer hover:bg-[#6d1220] hover:text-white transition-colors"
              >
                <Edit3 className="w-3 h-3" aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void onToggleActive(event)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                event.isSample
                  ? 'bg-[#fffbeb] text-[#b45309] border border-[#b45309]/40'
                  : event.isActive
                  ? 'bg-[#6d1220] text-white'
                  : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
              }`}
            >
              {event.isSample
                ? 'Sample · Add Info'
                : event.isActive
                ? 'Live · On'
                : 'Paused · Off'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEditEvent?.()}
          className="w-full rounded-2xl bg-[#fdf7f3] border border-[#efe2dc] hover:border-[#6d1220] p-4 text-center space-y-1 cursor-pointer transition-colors"
        >
          <div className="font-bold text-base text-[#1e1719]">{event.title}</div>
          <div className="text-xs text-[#5c5054] tabular-nums">
            {event.eventTypeLabel} &mdash; {event.date}
          </div>
          <div className="text-[11px] text-[#8a7c80]">{event.venue}</div>
        </button>

        <div className="grid grid-cols-2 divide-x divide-[#e8dfe0] text-xs py-1">
          <div className="pr-3 flex items-center justify-between">
            <span className="text-[#5c5054]">Guests</span>
            <strong className="font-mono text-[#1e1719] tabular-nums">{totalGuestsDisplay}</strong>
          </div>
          <div className="pl-3 flex items-center justify-between">
            <span className="text-[#5c5054]">Invite Code</span>
            <strong className="font-mono text-[#6d1220]">{event.eventCode}</strong>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleStory}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-gold-gradient text-[#2d1a04] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 shadow-xs"
        >
          {storyPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{storyPlaying ? 'Pause Animated Story' : 'Play the animated story'}</span>
        </button>
      </div>

      {/* Luxury Framed Monogram Card Preview with Interactive 3D Foil Tilt */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#5c5054]">
            Card preview &mdash; live interactive foil
          </span>
          <button
            type="button"
            onClick={() => setQrShareOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white transition-colors cursor-pointer"
          >
            <QrCode className="w-3 h-3" aria-hidden="true" />
            <span>Share via QR</span>
          </button>
        </div>

        <motion.div
          onClick={() => onEditEvent?.()}
          onMouseMove={handleCardPointerMove}
          onMouseLeave={() => setCardTilt({ rx: 0, ry: 0, gx: 50, gy: 35 })}
          animate={{ rotateX: cardTilt.rx, rotateY: cardTilt.ry }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          style={{
            transformPerspective: 950,
            borderColor: `${themeMeta.accentHex}99`,
            backgroundColor: themeMeta.bgHex,
          }}
          title={onEditEvent ? 'Click card to edit details' : undefined}
          className={`relative rounded-2xl border-2 p-3 sm:p-4 gt-shadow-royal overflow-hidden gt-foil-sweep ${
            onEditEvent ? 'cursor-pointer' : ''
          }`}
        >
          <CoutureCardBackdrop
            isDark={themeMeta.isDark}
            bgHex={themeMeta.bgHex}
            bgImageUrl={event.bgImageUrl || activeCatalogCard?.canvasImage}
            accentColor={themeMeta.accentHex}
            designStyle={activeCatalogCard?.designStyle || 'arch-foil'}
            tradition={event.tradition}
            compact
          />
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-200"
            style={{
              background: `radial-gradient(circle at ${cardTilt.gx}% ${cardTilt.gy}%, rgba(220,186,109,0.25), transparent 55%)`,
            }}
          />
          <div
            className="relative z-10 border rounded-xl p-5 sm:p-6 text-center space-y-3.5 shadow-sm backdrop-blur-[2px]"
            style={{
              backgroundColor: themeMeta.panelBg,
              borderColor: themeMeta.panelBorder,
              color: themeMeta.textHex,
              textShadow: themeMeta.textShadow,
            }}
          >
            {/* Top Flourish */}
            <div className="flex items-center justify-center gap-3">
              <span className="w-10 h-px opacity-45" style={{ backgroundColor: themeMeta.accentHex }} />
              <Sparkles className="w-3.5 h-3.5" style={{ color: themeMeta.accentHex }} aria-hidden="true" />
              <span className="w-10 h-px opacity-45" style={{ backgroundColor: themeMeta.accentHex }} />
            </div>

            {/* Monogram Crest */}
            <div
              className="w-14 h-14 rounded-full border-2 mx-auto flex items-center justify-center shadow-xs"
              style={{
                borderColor: themeMeta.accentHex,
                backgroundColor: themeMeta.crestBg,
              }}
            >
              <span className="font-serif text-xl font-bold" style={{ color: themeMeta.accentHex }}>
                {monogram}
              </span>
            </div>

            <div
              className="text-[11px] font-bold uppercase tracking-[0.22em]"
              style={{ color: themeMeta.accentHex }}
            >
              {event.tradition} &middot; {event.eventTypeLabel}
            </div>

            <p
              className="font-serif italic text-xs sm:text-sm max-w-sm mx-auto leading-relaxed"
              style={{ color: themeMeta.mutedTextHex }}
            >
              {event.wording}
            </p>

            <h3
              className={`${coupleFontClass} text-2xl sm:text-3xl font-bold`}
              style={{
                color: themeMeta.textHex,
                ...(event.customFontName
                  ? { fontFamily: `"${event.customFontName}", serif` }
                  : {}),
              }}
            >
              {event.couple}
            </h3>

            {/* Decorative Separator */}
            <div className="flex items-center justify-center gap-2">
              <span className="w-12 h-px opacity-45" style={{ backgroundColor: themeMeta.accentHex }} />
              <span className="w-2 h-2 rotate-45" style={{ backgroundColor: themeMeta.accentHex }} />
              <span className="w-12 h-px opacity-45" style={{ backgroundColor: themeMeta.accentHex }} />
            </div>

            {/* 3-Column Date | Time | Venue Architectural Grid */}
            <div
              className="grid grid-cols-3 divide-x border rounded-xl py-3 px-2 text-center"
              style={{
                backgroundColor: adaptiveTheme.pillBg,
                borderColor: themeMeta.panelBorder,
              }}
            >
              <div className="px-1.5" style={{ borderColor: themeMeta.panelBorder }}>
                <div
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: themeMeta.accentHex }}
                >
                  Date
                </div>
                <div
                  className="font-serif text-xs sm:text-sm font-bold mt-0.5 leading-snug"
                  style={{ color: themeMeta.textHex }}
                >
                  {dateDisplay}
                </div>
                <div className="text-[10px] truncate" style={{ color: themeMeta.mutedTextHex }}>
                  {dayDisplay}
                </div>
              </div>

              <div className="px-1.5" style={{ borderColor: themeMeta.panelBorder }}>
                <div
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: themeMeta.accentHex }}
                >
                  Time
                </div>
                <div
                  className="font-serif text-xs sm:text-sm font-bold mt-0.5 tabular-nums"
                  style={{ color: themeMeta.textHex }}
                >
                  {timeDisplay}
                </div>
                <div className="text-[10px]" style={{ color: themeMeta.mutedTextHex }}>
                  Onwards
                </div>
              </div>

              <div className="px-1.5" style={{ borderColor: themeMeta.panelBorder }}>
                <div
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: themeMeta.accentHex }}
                >
                  Venue
                </div>
                <div
                  className="font-serif text-xs sm:text-sm font-bold mt-0.5 leading-snug truncate"
                  style={{ color: themeMeta.textHex }}
                >
                  {event.venue}
                </div>
                <div className="text-[10px] truncate" style={{ color: themeMeta.mutedTextHex }}>
                  {event.city}
                </div>
              </div>
            </div>

            <div className="text-[11px] font-semibold" style={{ color: themeMeta.accentHex }}>
              {event.eventTypeLabel} &middot; {event.city}
            </div>
          </div>
        </motion.div>

        {/* Action Row: Story | Guests | Share via QR */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleToggleStory}
            className="min-h-[42px] px-2.5 py-2 rounded-full bg-gold-gradient text-[#2d1a04] text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            {storyPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="truncate">Animated story</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuestsTab}
            className="min-h-[42px] px-2.5 py-2 rounded-full bg-white border border-[#6d1220] text-[#6d1220] text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-[#fdf0f3]"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Guests</span>
          </button>

          <button
            type="button"
            onClick={() => setQrShareOpen(true)}
            className="min-h-[42px] px-2.5 py-2 rounded-full bg-[#6d1220] text-white text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer hover:brightness-110 gt-shadow-card"
          >
            <QrCode className="w-3.5 h-3.5 text-[#dcba6d]" />
            <span className="truncate">Share QR</span>
          </button>
        </div>

        {/* 7 Card Sub-Tabs with sliding layoutId indicator */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {SUB_TABS.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`relative min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                  active ? 'text-white' : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0] hover:text-[#1e1719]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobileCardSubTabBg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#6d1220] -z-0"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-Tab Panel Content with smooth transitions */}
        <AnimatePresence mode="wait">
          <motion.div
            key={subTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
        {subTab === 'details' && (
          <div className="pt-2 space-y-3">
            <div>
              <h4 className="font-serif text-base font-bold text-[#1e1719]">
                Rearrange your card
              </h4>
              <p className="text-xs text-[#5c5054]">
                Reorder functions or switch ceremonies ON / OFF on your live invitation card.
              </p>
            </div>

            <div className="space-y-2">
              {event.functions.map((fn, idx) => (
                <div
                  key={fn.id}
                  className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#1e1719] truncate">{fn.title}</div>
                    <div className="text-[#5c5054] truncate">
                      {fn.time} &middot; {fn.gate}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => void handleMoveFunction(idx, -1)}
                      aria-label={`Move ${fn.title} up`}
                      className="p-1.5 rounded-lg bg-white border border-[#e8dfe0] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === event.functions.length - 1}
                      onClick={() => void handleMoveFunction(idx, 1)}
                      aria-label={`Move ${fn.title} down`}
                      className="p-1.5 rounded-lg bg-white border border-[#e8dfe0] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onToggleFunction(event, fn.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        fn.enabled ? 'bg-[#0e7a5f] text-white' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {fn.enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === 'themes' && (
          <div className="pt-2 space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                  <Palette className="w-4 h-4" />
                  <span>Ready-Made Card Designs ({event.tradition})</span>
                </div>
                <button
                  type="button"
                  onClick={() => openExplorer('designs')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white transition-colors cursor-pointer"
                >
                  <Globe className="w-3 h-3" />
                  <span>More &amp; Search Net</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {catalogCards.map((c) => {
                  const active = event.cardTemplateId === c.id;
                  const accentInk = c.isDarkCanvas ? '#dcba6d' : c.accentColor || '#6d1220';
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        void onPatchEvent(
                          event,
                          {
                            cardTemplateId: c.id,
                            bgImageUrl: c.canvasImage,
                            dressCode: c.dressCode,
                            wording: c.invitationWording,
                          },
                          `Applied "${c.themeName}" theme!`
                        )
                      }
                      className={`rounded-2xl overflow-hidden border-2 text-left cursor-pointer relative h-24 gt-card-lift gt-foil-sweep ${
                        active
                          ? 'border-[#6d1220] ring-2 ring-[#dcba6d] gt-shadow-card'
                          : 'border-[#e8dfe0]'
                      }`}
                    >
                      <CoutureCardBackdrop
                        isDark={c.isDarkCanvas}
                        bgImageUrl={c.canvasImage}
                        accentColor={accentInk}
                        designStyle={c.designStyle}
                        tradition={c.tradition}
                        compact
                      />
                      <div
                        className="relative z-10 h-full p-2.5 flex flex-col justify-between text-center"
                        style={{ color: c.isDarkCanvas ? '#fdf8f5' : '#1e1719' }}
                      >
                        <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: accentInk }}>
                          {c.tradition}
                        </div>
                        <div className="font-serif text-[11px] font-bold leading-tight line-clamp-2">
                          {c.themeName}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                  <Type className="w-4 h-4" />
                  <span>Calligraphy &amp; Font Library</span>
                </div>
                <button
                  type="button"
                  onClick={() => openExplorer('fonts')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white transition-colors cursor-pointer"
                >
                  <Globe className="w-3 h-3" />
                  <span>More &amp; Search Net</span>
                </button>
              </div>
              {event.customFontName && (
                <div className="mb-2 px-3 py-1.5 rounded-xl bg-[#fdf0f3] border border-[#c19a4b]/60 text-[11px] font-semibold text-[#6d1220] flex items-center justify-between">
                  <span>
                    Online Font:{' '}
                    <strong style={{ fontFamily: `"${event.customFontName}", serif` }}>
                      {event.customFontName}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => openExplorer('fonts')}
                    className="underline font-bold cursor-pointer"
                  >
                    Search Another
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FONT_PRESETS.map((fp) => {
                  const activeFont = !event.customFontName && event.fontFamily === fp.id;
                  return (
                    <button
                      key={fp.id}
                      type="button"
                      onClick={() =>
                        void onPatchEvent(
                          event,
                          { fontFamily: fp.id, customFontName: '' },
                          `Font switched to ${fp.label}.`
                        )
                      }
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                        activeFont
                          ? 'bg-[#fdf0f3] border-[#6d1220] ring-1 ring-[#dcba6d]'
                          : 'bg-[#faf6f4] border-[#e8dfe0] hover:border-[#6d1220]'
                      }`}
                    >
                      <div className="text-[10px] font-semibold text-[#5c5054] truncate">
                        {fp.label}
                      </div>
                      <div className={`${fp.cssClass} text-base text-[#1e1719] truncate mt-0.5`}>
                        {event.couple || fp.previewText}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-[#1e1719]">Palette Accents</span>
                <button
                  type="button"
                  onClick={() => openExplorer('colors')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white transition-colors cursor-pointer"
                >
                  <Palette className="w-3 h-3" />
                  <span>More Themes &amp; Colors</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {COLOR_THEME_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      void onPatchEvent(
                        event,
                        { colorTheme: p.id, customBgHex: '', customAccentHex: '' },
                        `Color theme switched to ${p.label}.`
                      )
                    }
                    className={`p-2 rounded-xl border text-left cursor-pointer gt-card-lift ${
                      !event.customBgHex && event.colorTheme === p.id
                        ? 'ring-2 ring-[#dcba6d] border-[#6d1220]'
                        : 'border-[#e8dfe0]'
                    }`}
                    style={{ backgroundColor: p.bgHex, color: p.textHex }}
                  >
                    <div
                      className="w-4 h-4 rounded-full mb-1 border border-white/30"
                      style={{ backgroundColor: p.accentHex }}
                    />
                    <div className="text-[10px] font-bold leading-tight truncate">{p.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {subTab === 'photos' && (
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1e1719]">
              <Camera className="w-4 h-4 text-[#6d1220]" />
              <span>Couture Paper &amp; Velvet Finishes (Pure Typography)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {COLOR_THEME_PRESETS.map((preset) => {
                const selected = event.colorTheme === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      void onPatchEvent(
                        event,
                        { colorTheme: preset.id },
                        `Stationery finish switched to ${preset.label}.`
                      )
                    }
                    className={`rounded-2xl overflow-hidden border-2 text-left cursor-pointer p-3 gt-card-lift ${
                      selected ? 'border-[#6d1220] ring-2 ring-[#dcba6d]' : 'border-[#e8dfe0]'
                    }`}
                    style={{ backgroundColor: preset.bgHex, color: preset.textHex }}
                  >
                    <div
                      className="w-5 h-5 rounded-full border border-white/40 mb-1.5"
                      style={{ backgroundColor: preset.accentHex }}
                    />
                    <div className="font-serif text-xs font-bold truncate">{preset.label}</div>
                    <div className="text-[10px] opacity-80">Foil Letterpress</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {subTab === 'story' && (
          <div className="pt-2 space-y-3">
            <div
              className="rounded-2xl p-5 text-center space-y-3 border"
              style={{
                backgroundColor: themeMeta.bgHex,
                borderColor: themeMeta.panelBorder,
                color: themeMeta.textHex,
              }}
            >
              <div
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: themeMeta.accentHex }}
              >
                <Music className="w-4 h-4" />
                <span>{event.songTitle}</span>
              </div>
              <h4
                className={`${coupleFontClass} text-xl font-bold`}
                style={
                  event.customFontName
                    ? { fontFamily: `"${event.customFontName}", serif` }
                    : undefined
                }
              >
                {event.couple}
              </h4>
              <p className="text-xs leading-relaxed" style={{ color: themeMeta.mutedTextHex }}>
                {event.wording}
              </p>
              <button
                type="button"
                onClick={handleToggleStory}
                className="min-h-[40px] px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: themeMeta.accentHex,
                  color: themeMeta.isDark ? '#2b1904' : '#ffffff',
                }}
              >
                {storyPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{storyPlaying ? 'Pause Story Soundtrack' : 'Play Story & Music'}</span>
              </button>
            </div>
          </div>
        )}

        {subTab === 'share' && (
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-4 bg-[#faf6f4] rounded-2xl p-4 border border-[#e8dfe0]">
            <EventQrMatrix
              value={`${
                typeof window !== 'undefined' ? window.location.origin : 'https://gettogether.appsnation.net'
              }/e/${event.eventCode}?rsvp=1`}
              size={112}
            />
            <div className="flex-1 space-y-2 text-center sm:text-left">
              <div className="text-xs font-semibold text-[#5c5054]">Invite Code &amp; Instant RSVP QR</div>
              <div className="font-mono text-base font-bold text-[#6d1220]">{event.eventCode}</div>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  onClick={() => setQrShareOpen(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#dcba6d]" />
                  <span>Share QR Card</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCheckInQr}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#e8dfe0] text-xs font-semibold text-[#6d1220] inline-flex items-center gap-1 cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Gate Passes</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(event.eventCode).catch(() => {});
                    setCopiedCode(true);
                    window.setTimeout(() => setCopiedCode(false), 1800);
                    onToast(`Copied code ${event.eventCode}.`);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#e8dfe0] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-[#0e7a5f]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/e/${event.eventCode}?rsvp=1`;
                    navigator.clipboard?.writeText(url).catch(() => {});
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 1800);
                    onToast(`Copied instant RSVP link /e/${event.eventCode}.`);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#e8dfe0] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5 text-[#6d1220]" />
                  <span>{copiedLink ? 'Link Copied' : 'RSVP Link'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {subTab === 'gifts' && (
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void onToggleOptionalModule(event, 'salami')}
              className={`min-h-[48px] p-3.5 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                opts.salami
                  ? 'bg-[#6d1220] text-white border-[#6d1220]'
                  : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0]'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold">
                <Wallet className="w-4 h-4" />
                <span>Digital Salami</span>
              </span>
              <span className="text-[11px] font-bold">{opts.salami ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => void onToggleOptionalModule(event, 'giftRegistry')}
              className={`min-h-[48px] p-3.5 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                opts.giftRegistry
                  ? 'bg-[#0e7a5f] text-white border-[#0e7a5f]'
                  : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0]'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold">
                <Gift className="w-4 h-4" />
                <span>Gift Registry</span>
              </span>
              <span className="text-[11px] font-bold">{opts.giftRegistry ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        )}

        {subTab === 'wishes' && (
          <div className="pt-2 space-y-3">
            <form onSubmit={handleAddWish} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="Your name"
                className="sm:col-span-4 px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
              />
              <input
                type="text"
                required
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Write a warm blessing or wish..."
                className="sm:col-span-6 px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
              />
              <button
                type="submit"
                className="sm:col-span-2 min-h-[38px] px-3 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </form>

            <div className="space-y-2">
              {wishes.map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1e1719] inline-flex items-center gap-1">
                      <Heart className="w-3 h-3 text-[#6d1220]" />
                      {w.author}
                    </span>
                    <span className="text-[11px] text-[#5c5054]">{w.sentAt}</span>
                  </div>
                  <p className="text-[#5c5054]">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      {activeCatalogCard && (
        <EnvelopeVideoModal
          open={revealModalOpen}
          card={{
            ...activeCatalogCard,
            tradition: event.tradition as typeof activeCatalogCard.tradition,
            canvasImage: event.bgImageUrl || activeCatalogCard.canvasImage,
            accentColor: themeMeta.accentHex,
            textColor: themeMeta.textHex,
          }}
          details={{
            couple: event.couple,
            date: event.date,
            venue: `${event.venue}, ${event.city}`,
            wording: event.wording,
            dressCode: event.dressCode,
            customBgUrl: event.bgImageUrl,
            mapLocation: {
              name: event.venue,
              city: event.city,
              lat: event.mapLat,
              lng: event.mapLng,
            },
            events: event.functions
              .filter((f) => f.enabled)
              .map((f) => ({
                id: f.id,
                title: f.title,
                time: f.time,
                note: f.gate,
              })),
          }}
          musicPlaying={storyPlaying}
          onToggleMusic={() => {
            if (storyPlaying) {
              celebrationAudio.stop();
              setStoryPlaying(false);
            } else {
              celebrationAudio.start();
              setStoryPlaying(true);
            }
          }}
          onOpenWebview={() => {
            setRevealModalOpen(false);
            setSubTab('share');
          }}
          onClose={() => {
            celebrationAudio.stop();
            setStoryPlaying(false);
            setRevealModalOpen(false);
          }}
        />
      )}

      <ShareViaQrModal
        open={qrShareOpen}
        cardMeta={{
          title: event.title,
          couple: event.couple,
          tradition: event.tradition,
          date: event.date,
          venue: `${event.venue}, ${event.city}`,
          eventCode: event.eventCode,
          wording: event.wording,
          dressCode: event.dressCode,
          isDark: themeMeta.isDark,
          accentHex: themeMeta.accentHex,
          bgHex: themeMeta.bgHex,
          bgImageUrl: event.bgImageUrl || activeCatalogCard?.canvasImage,
          designStyle: activeCatalogCard?.designStyle || 'arch-foil',
        }}
        onClose={() => setQrShareOpen(false)}
        onOpenInstantRsvp={(rsvpUrl) => {
          window.history.pushState({}, '', rsvpUrl);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
      />

      <DesignExplorerModal
        open={explorerOpen}
        initialSection={explorerSection}
        couplePreview={event.couple}
        activeCustomFontName={event.customFontName}
        activeFontId={event.fontFamily}
        activeColorThemeId={event.colorTheme}
        activeBgHex={themeMeta.bgHex}
        activeAccentHex={themeMeta.accentHex}
        activeBgUrl={event.bgImageUrl}
        onSelectWebFont={(familyName, fallbackFontId) => {
          void onPatchEvent(
            event,
            { customFontName: familyName, fontFamily: fallbackFontId },
            `Applied online font "${familyName}".`
          );
        }}
        onSelectColorPalette={(palette) => {
          void onPatchEvent(
            event,
            {
              colorTheme: palette.presetId,
              customBgHex: palette.bgHex,
              customAccentHex: palette.accentHex,
            },
            `Applied "${palette.label}" color theme!`
          );
        }}
        onPickCustomColors={(bgHex, accentHex) => {
          void onPatchEvent(
            event,
            { customBgHex: bgHex, customAccentHex: accentHex },
            'Applied custom stationery colors!'
          );
        }}
        onSelectDesignCard={(card) => {
          void onPatchEvent(
            event,
            {
              cardTemplateId: card.id,
              bgImageUrl: card.canvasImage,
              dressCode: card.dressCode,
              wording: card.invitationWording,
            },
            `Applied "${card.themeName}" design!`
          );
        }}
        onSelectBackgroundUrl={(url, label) => {
          void onPatchEvent(
            event,
            { bgImageUrl: url },
            `Applied background "${label}".`
          );
        }}
        onClose={() => setExplorerOpen(false)}
      />
    </div>
  );
}
