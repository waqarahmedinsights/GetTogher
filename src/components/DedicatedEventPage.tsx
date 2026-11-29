import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  ExternalLink,
  Gift,
  MapPin,
  Music,
  Navigation,
  Pause,
  Phone,
  Play,
  Printer,
  QrCode,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  getColorTheme,
  getFontClass,
  getLanguageMeta,
  TRENDING_SONGS,
} from '../data/languagesAndMedia';
import { queryCardDatabase } from '../data/largeCatalogDb';
import { AppEventRecord } from '../types/appWorkspace';
import { buildDirectionsUrl, buildOsmEmbedUrl } from '../types/cardStudio';
import { celebrationAudio } from '../utils/celebrationAudio';
import { computeAdaptiveCardTheme } from '../utils/contrastTheme';
import { useGoogleFont } from '../utils/webDesignLibrary';
import { BannerImage } from './BannerImage';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { EnvelopeVideoModal } from './EnvelopeVideoModal';
import { EventQrMatrix } from './EventQrMatrix';

interface DedicatedEventPageProps {
  event: AppEventRecord;
  onClose?: () => void;
  onQuickRsvp?: () => void;
  onClaimGift?: (itemId: string) => void;
  onOpenPrintKeepsake?: () => void;
  onEditEvent?: () => void;
  embedded?: boolean;
}

export function DedicatedEventPage({
  event,
  onClose,
  onQuickRsvp,
  onClaimGift,
  onOpenPrintKeepsake,
  onEditEvent,
  embedded = false,
}: DedicatedEventPageProps) {
  const [activeWinIdx, setActiveWinIdx] = useState(0);
  const [songPlaying, setSongPlaying] = useState(false);
  const [storyModalOpen, setStoryModalOpen] = useState(false);

  useGoogleFont(event.customFontName);

  const lang = getLanguageMeta(event.language);
  const baseTheme = getColorTheme(event.colorTheme);
  const adaptive = computeAdaptiveCardTheme({
    bgHex: event.customBgHex || baseTheme.bgHex,
    accentHex: event.customAccentHex || baseTheme.accentHex,
    preferredIsDark: baseTheme.isDark,
    hasPhotoBg: Boolean(event.bgImageUrl),
  });
  const theme = {
    ...baseTheme,
    bgHex: adaptive.bgHex,
    accentHex: adaptive.readableAccentHex,
    isDark: adaptive.isDark,
    textHex: !event.customBgHex ? baseTheme.textHex : adaptive.textHex,
    mutedTextHex: adaptive.mutedTextHex,
    panelBg: adaptive.panelBg,
    panelBorder: adaptive.panelBorder,
    pillBg: adaptive.pillBg,
    textShadow: adaptive.textShadow,
  };
  const fontCls = getFontClass(event.fontFamily);
  const customFontStyle = event.customFontName
    ? { fontFamily: `"${event.customFontName}", serif` }
    : undefined;
  const songMeta = TRENDING_SONGS.find((s) => s.id === event.songId) ?? TRENDING_SONGS[0];

  const opts = event.enabledOptions ?? {
    dressCode: false,
    mealPreference: false,
    salami: false,
    giftRegistry: false,
  };
  const showSalamiOrRegistry = opts.salami || opts.giftRegistry;

  // For Combined events only show functions that are switched ON (`enabled: true`)
  const visibleFunctions = event.functions.filter((f) => f.enabled);

  const windows = [
    { key: 'cover', label: lang.copy.invitedEyebrow.split(' ')[0] || 'Cover' },
    ...visibleFunctions.map((fn, idx) => ({
      key: fn.id,
      label: fn.title.split(' ')[0] || `Event ${idx + 1}`,
      fn,
      order: idx + 1,
    })),
    { key: 'welcome', label: 'Welcome Team' },
    ...(showSalamiOrRegistry
      ? [
          {
            key: 'registry',
            label: opts.giftRegistry && opts.salami ? 'Salami & Registry' : opts.giftRegistry ? 'Gift Registry' : 'Salami Gift',
          },
        ]
      : []),
    { key: 'mapqr', label: 'Map & QR Pass' },
  ];

  const safeIdx =
    typeof window !== 'undefined' &&
    window.location.search.includes('tab=registry') &&
    activeWinIdx === 0 &&
    windows.some((w) => w.key === 'registry')
      ? windows.findIndex((w) => w.key === 'registry')
      : Math.min(activeWinIdx, Math.max(0, windows.length - 1));
  const currentWin = windows[safeIdx];

  const getMotionVariant = () => {
    switch (event.animationStyle) {
      case 'wax-flip':
        return {
          initial: { opacity: 0, rotateY: 36, scale: 0.94 },
          animate: { opacity: 1, rotateY: 0, scale: 1 },
          exit: { opacity: 0, rotateY: -36, scale: 0.94 },
        };
      case 'gold-bloom':
        return {
          initial: { opacity: 0, scale: 0.9, filter: 'blur(6px)' },
          animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
          exit: { opacity: 0, scale: 1.06, filter: 'blur(6px)' },
        };
      case 'royal-folio':
        return {
          initial: { opacity: 0, x: 40 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -40 },
        };
      case 'silk-glide':
      default:
        return {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -24 },
        };
    }
  };

  const anim = getMotionVariant();

  const toggleSoundtrack = () => {
    if (songPlaying) {
      celebrationAudio.stop();
      setSongPlaying(false);
    } else {
      celebrationAudio.start(songMeta.presetKey);
      setSongPlaying(true);
    }
  };

  return (
    <div
      dir={lang.dir}
      className={`rounded-3xl overflow-hidden border gt-shadow-royal gt-foil-sweep relative ${
        embedded ? '' : 'max-w-4xl mx-auto'
      }`}
      style={{
        backgroundColor: theme.bgHex,
        borderColor: `${theme.accentHex}75`,
        color: theme.textHex,
      }}
    >
      {/* Luxury Stationery & Floral Arch Backdrop */}
      <CoutureCardBackdrop
        isDark={theme.isDark}
        bgHex={theme.bgHex}
        bgImageUrl={event.bgImageUrl || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg'}
        accentColor={theme.accentHex}
        designStyle="arch-foil"
        tradition={event.tradition}
      />

      {/* Top Dedicated Event Page Bar */}
      <div
        className="relative z-10 px-4 sm:px-7 py-3.5 border-b flex flex-wrap items-center justify-between gap-2.5 backdrop-blur-sm"
        style={{
          backgroundColor: theme.isDark ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.72)',
          borderColor: theme.panelBorder,
        }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="font-mono font-bold px-2.5 py-1 rounded-md border"
            style={{
              borderColor: theme.accentHex,
              color: theme.accentHex,
              backgroundColor: theme.pillBg,
            }}
          >
            {event.eventCode}
          </span>
          <span className="opacity-90 font-semibold">
            {event.tradition} &middot; {event.eventTypeLabel}
          </span>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
              event.status === 'draft'
                ? theme.isDark
                  ? 'bg-amber-400/20 text-amber-200 border-amber-300/40'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
                : event.isActive
                ? theme.isDark
                  ? 'bg-emerald-400/20 text-emerald-200 border-emerald-300/40'
                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                : theme.isDark
                ? 'bg-rose-400/20 text-rose-200 border-rose-300/40'
                : 'bg-rose-100 text-rose-900 border-rose-300'
            }`}
          >
            {event.status === 'draft' ? 'DRAFT' : event.isActive ? 'LIVE · ON' : 'PAUSED · OFF'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!songPlaying) {
                celebrationAudio.start(songMeta.presetKey);
                setSongPlaying(true);
              }
              setStoryModalOpen(true);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer hover:brightness-105"
            style={{
              backgroundColor: theme.accentHex,
              color: theme.isDark ? '#24060c' : '#ffffff',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Play Story</span>
          </button>

          <button
            type="button"
            onClick={toggleSoundtrack}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: theme.pillBg,
              borderColor: theme.panelBorder,
              color: theme.accentHex,
            }}
          >
            {songPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <Music className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[110px] truncate hidden sm:inline">{event.songTitle || songMeta.title}</span>
          </button>

          {onEditEvent && (
            <button
              type="button"
              onClick={onEditEvent}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: theme.pillBg,
                borderColor: theme.panelBorder,
                color: theme.accentHex,
              }}
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Event</span>
            </button>
          )}

          {onOpenPrintKeepsake && (
            <button
              type="button"
              onClick={onOpenPrintKeepsake}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: theme.pillBg,
                borderColor: theme.panelBorder,
                color: theme.accentHex,
              }}
              title="Print Keepsake PDF or PNG"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print / PNG</span>
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={() => {
                celebrationAudio.stop();
                setSongPlaying(false);
                onClose();
              }}
              className="min-h-[38px] min-w-[38px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: theme.pillBg,
                borderColor: theme.panelBorder,
                color: theme.textHex,
              }}
              aria-label="Close dedicated event page"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Multi-Window Navigation Pills */}
      <div className="relative z-10 px-4 sm:px-7 pt-4">
        <div
          className="flex gap-1.5 overflow-x-auto no-scrollbar p-1 border rounded-xl"
          style={{
            backgroundColor: theme.pillBg,
            borderColor: theme.panelBorder,
          }}
        >
          {windows.map((w, idx) => (
            <button
              key={w.key}
              type="button"
              onClick={() => setActiveWinIdx(idx)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                safeIdx === idx ? 'shadow-sm' : 'opacity-80 hover:opacity-100'
              }`}
              style={
                safeIdx === idx
                  ? {
                      backgroundColor: theme.accentHex,
                      color: theme.isDark ? '#24060c' : '#ffffff',
                    }
                  : { color: theme.textHex }
              }
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Event Window Body */}
      <div className="relative z-10 p-5 sm:p-8" style={{ perspective: '1200px' }}>
        <AnimatePresence mode="wait">
          {currentWin?.key === 'cover' && (
            <motion.div
              key="ev-cover"
              initial={anim.initial}
              animate={anim.animate}
              exit={anim.exit}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            >
              <div
                onClick={() => onEditEvent?.()}
                title={onEditEvent ? 'Click to edit event details' : undefined}
                style={{ textShadow: theme.textShadow }}
                className={`md:col-span-8 space-y-4 ${onEditEvent ? 'cursor-pointer' : ''}`}
              >
                <div
                  className="text-xs font-bold uppercase tracking-[0.18em]"
                  style={{ color: theme.accentHex }}
                >
                  {lang.copy.invitedEyebrow} &middot; {lang.nativeLabel}
                </div>

                <h2
                  className={`${fontCls} text-3xl sm:text-5xl font-bold leading-tight`}
                  style={customFontStyle}
                >
                  {event.couple}
                </h2>

                <div className="text-sm sm:text-base font-medium" style={{ color: theme.mutedTextHex }}>
                  {event.title}
                </div>

                <p
                  className="text-sm sm:text-base italic leading-relaxed max-w-xl"
                  style={{ color: theme.mutedTextHex }}
                >
                  &ldquo;{event.wording}&rdquo;
                </p>

                <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm">
                  <div className="inline-flex items-center gap-2 font-semibold">
                    <Calendar className="w-4 h-4" style={{ color: theme.accentHex }} />
                    <span>{event.date}</span>
                  </div>
                  <div className="inline-flex items-center gap-2 font-semibold">
                    <MapPin className="w-4 h-4" style={{ color: theme.accentHex }} />
                    <span>
                      {event.venue} &middot; {event.city}
                    </span>
                  </div>
                </div>

                {(opts.dressCode || event.songTitle) && (
                  <div
                    className="text-xs flex flex-wrap gap-x-3 gap-y-1"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {opts.dressCode && (
                      <span>
                        <strong>{lang.copy.attireLabel}:</strong> {event.dressCode}
                      </span>
                    )}
                    <span>
                      <strong>{lang.copy.soundtrackLabel}:</strong> {event.songTitle}
                    </span>
                  </div>
                )}

                {onQuickRsvp && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={onQuickRsvp}
                      className="min-h-[44px] px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md cursor-pointer hover:brightness-105 inline-flex items-center gap-2"
                      style={{
                        backgroundColor: theme.accentHex,
                        color: theme.isDark ? '#24060c' : '#ffffff',
                      }}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{lang.copy.rsvpAction}</span>
                    </button>
                  </div>
                )}
              </div>

              <div
                className="md:col-span-4 flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border text-center"
                style={{
                  backgroundColor: theme.panelBg,
                  borderColor: theme.panelBorder,
                }}
              >
                <EventQrMatrix
                  value={`https://gettogether.appsnation.net/e/${event.eventCode}`}
                  size={132}
                  darkColor={theme.isDark ? '#4a0c16' : '#1e293b'}
                />
                <div className="text-xs font-semibold pt-1" style={{ color: theme.accentHex }}>
                  {lang.copy.passCodeLabel}
                </div>
                <div className="font-mono text-sm font-bold tracking-wider">
                  {event.eventCode}
                </div>
              </div>
            </motion.div>
          )}

          {'fn' in (currentWin || {}) &&
            (currentWin as { fn?: AppEventRecord['functions'][number]; order?: number }).fn && (
              <motion.div
                key={`ev-fn-${(currentWin as { fn: { id: string } }).fn.id}`}
                initial={anim.initial}
                animate={anim.animate}
                exit={anim.exit}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 sm:p-10 rounded-2xl bg-black/35 border border-white/20 text-center space-y-4"
              >
                <div
                  className="text-xs font-bold uppercase tracking-[0.2em]"
                  style={{ color: theme.accentHex }}
                >
                  {lang.copy.ceremoniesTitle} &middot; Function{' '}
                  {(currentWin as { order: number }).order}
                </div>
                <h3 className={`${fontCls} text-3xl sm:text-4xl font-bold`} style={customFontStyle}>
                  {(currentWin as { fn: { title: string } }).fn.title}
                </h3>
                <div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/35 border font-mono text-sm font-semibold"
                  style={{ borderColor: theme.accentHex, color: theme.accentHex }}
                >
                  <Clock className="w-4 h-4" />
                  <span>{(currentWin as { fn: { time: string } }).fn.time}</span>
                </div>
                <div className="text-sm opacity-90">
                  Gate / Hall: {(currentWin as { fn: { gate: string } }).fn.gate} &middot;{' '}
                  {event.venue}
                </div>
              </motion.div>
            )}

          {currentWin?.key === 'welcome' && (
            <motion.div
              key="ev-welcome"
              initial={anim.initial}
              animate={anim.animate}
              exit={anim.exit}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: theme.accentHex }} />
                <h3 className="font-serif text-2xl font-bold">{lang.copy.welcomeTeamTitle}</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(event.welcomeMembers.length > 0
                  ? event.welcomeMembers
                  : [{ id: 'wm-fallback', name: event.couple, phone: '+92 300 4581920', role: 'Lead Host' }]
                ).map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-black/30 border border-white/15 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-semibold" style={{ color: theme.accentHex }}>
                        {m.role}
                      </div>
                      <div className="font-serif text-lg font-bold mt-0.5">{m.name}</div>
                    </div>
                    <a
                      href={`tel:${m.phone}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold underline opacity-90 hover:opacity-100"
                    >
                      <Phone className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                      <span>{m.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {currentWin?.key === 'registry' && showSalamiOrRegistry && (
            <motion.div
              key="ev-registry"
              initial={anim.initial}
              animate={anim.animate}
              exit={anim.exit}
              transition={{ duration: 0.35 }}
              className="space-y-5"
            >
              {opts.salami && (
                <div className="p-4 sm:p-5 rounded-2xl bg-black/35 border border-white/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Wallet className="w-5 h-5 shrink-0 mt-0.5" style={{ color: theme.accentHex }} />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                        Digital Salami &amp; Blessings Box
                      </div>
                      <div className="text-sm font-semibold mt-0.5">
                        {event.salamiAccount || 'Hosted Family Transfer Account Available at Reception'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {opts.giftRegistry && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5" style={{ color: theme.accentHex }} />
                    <h3 className="font-serif text-xl font-bold">Gift Registry Wishlist</h3>
                  </div>

                  {(event.giftRegistryItems ?? []).length === 0 ? (
                    <div className="p-4 rounded-xl bg-black/25 border border-white/15 text-xs opacity-85">
                      Host has enabled the Gift Registry. Wishlist items will appear here once added.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {(event.giftRegistryItems ?? []).map((item) => {
                        const isClaimed = Boolean(item.claimedBy);
                        const hasSafePurchaseUrl =
                          typeof item.purchaseUrl === 'string' &&
                          /^https?:\/\//i.test(item.purchaseUrl.trim());
                        return (
                          <div
                            key={item.id}
                            className="p-4 rounded-xl bg-black/35 border border-white/15 flex flex-col justify-between gap-3 text-xs overflow-hidden"
                          >
                            <div className="space-y-2.5">
                              {item.imageUrl && (
                                <div className="h-28 w-full rounded-lg overflow-hidden border border-white/10 bg-black/40">
                                  <BannerImage
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                              <div>
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="text-[11px] font-semibold" style={{ color: theme.accentHex }}>
                                    {item.category}
                                  </span>
                                  {item.vendorName && (
                                    <span className="px-2 py-0.5 rounded bg-white/10 border border-white/15 text-[10px] font-semibold text-white/90">
                                      {item.vendorName}
                                    </span>
                                  )}
                                </div>
                                <div className="font-serif text-base font-bold mt-1">{item.title}</div>
                                <div className="font-mono text-xs opacity-90 mt-0.5 tabular-nums">
                                  Est. PKR {item.pricePkr.toLocaleString()}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2">
                              {hasSafePurchaseUrl && !isClaimed && (
                                <a
                                  href={item.purchaseUrl!.trim()}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[34px] w-full py-1.5 px-3 rounded-lg bg-white/10 border border-white/20 text-[11px] font-bold text-white hover:bg-white/20 inline-flex items-center justify-center gap-1.5"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Buy from Store</span>
                                </a>
                              )}

                              {isClaimed ? (
                                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Purchased / Reserved by {item.claimedBy}</span>
                                </div>
                              ) : onClaimGift ? (
                                <button
                                  type="button"
                                  onClick={() => onClaimGift(item.id)}
                                  className="min-h-[38px] w-full py-2 px-3 rounded-lg text-xs font-bold cursor-pointer hover:brightness-105"
                                  style={{ backgroundColor: theme.accentHex, color: '#24060c' }}
                                >
                                  Reserve / Purchase Gift
                                </button>
                              ) : (
                                <div className="text-[11px] opacity-80">Available to Reserve</div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {currentWin?.key === 'mapqr' && (
            <motion.div
              key="ev-mapqr"
              initial={anim.initial}
              animate={anim.animate}
              exit={anim.exit}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
            >
              <div className="md:col-span-8 space-y-3">
                <div className="relative h-56 rounded-xl overflow-hidden border border-white/25 bg-black/40">
                  <iframe
                    title={`Venue map for ${event.venue}`}
                    src={buildOsmEmbedUrl(event.mapLat, event.mapLng)}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                  {(event.stagePins?.length ?? 0) > 0 && (
                    <div className="absolute bottom-2 inset-x-2 flex flex-wrap gap-1.5 pointer-events-none">
                      {(event.stagePins ?? []).map((pin) => (
                        <span
                          key={pin.id}
                          className="px-2 py-0.5 rounded-lg bg-[#1d0409]/90 border border-[#dcba6d]/70 text-[10px] font-bold text-white"
                        >
                          {pin.label} ({pin.zone})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="font-semibold flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" style={{ color: theme.accentHex }} />
                    <span>
                      {event.venue}, {event.city}
                    </span>
                  </div>
                  <a
                    href={buildDirectionsUrl(event.venue, event.mapLat, event.mapLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs"
                    style={{ backgroundColor: theme.accentHex, color: '#24060c' }}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{lang.copy.venueDirections}</span>
                  </a>
                </div>
              </div>

              <div className="md:col-span-4 p-5 rounded-xl bg-black/30 border border-white/15 flex flex-col items-center text-center space-y-2">
                <EventQrMatrix
                  value={`https://gettogether.appsnation.net/e/${event.eventCode}`}
                  size={130}
                />
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold pt-1">
                  <QrCode className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <span>{event.eventCode}</span>
                </div>
                <div className="text-[11px] opacity-80">
                  Scan at reception desk for instant check-in
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {(() => {
        const cards = queryCardDatabase({ category: event.tradition, offset: 0, limit: 6 }).cards;
        const tpl = cards.find((c) => c.id === event.cardTemplateId) || cards[0];
        if (!tpl) return null;
        return (
          <EnvelopeVideoModal
            open={storyModalOpen}
            card={{
              ...tpl,
              tradition: event.tradition as typeof tpl.tradition,
              canvasImage: event.bgImageUrl || tpl.canvasImage,
              accentColor: theme.accentHex,
              textColor: theme.textHex,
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
              events: visibleFunctions.map((f) => ({
                id: f.id,
                title: f.title,
                time: f.time,
                note: f.gate,
              })),
            }}
            musicPlaying={songPlaying}
            onToggleMusic={toggleSoundtrack}
            onOpenWebview={() => setStoryModalOpen(false)}
            onClose={() => {
              celebrationAudio.stop();
              setSongPlaying(false);
              setStoryModalOpen(false);
            }}
          />
        );
      })()}
    </div>
  );
}
