import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CardDesign } from '../data/cardCatalog';
import { CardCustomDetails, getCoupleMonogram } from '../types/cardStudio';
import { triggerHaptic } from '../utils/haptics';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';

interface EnvelopeVideoModalProps {
  open: boolean;
  card: CardDesign;
  details: CardCustomDetails;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onOpenWebview: () => void;
  onClose: () => void;
}

const STORY_CHAPTERS = [
  { id: 0, label: 'Envelope', durationMs: 1100 },
  { id: 1, label: 'Unveil', durationMs: 1300 },
  { id: 2, label: 'Blessing', durationMs: 1800 },
  { id: 3, label: 'Couple', durationMs: 2000 },
  { id: 4, label: 'Ceremonies', durationMs: 2200 },
  { id: 5, label: 'Venue', durationMs: 0 },
] as const;

export function EnvelopeVideoModal({
  open,
  card,
  details,
  musicPlaying,
  onToggleMusic,
  onOpenWebview,
  onClose,
}: EnvelopeVideoModalProps) {
  const [beat, setBeat] = useState<number>(0);
  const [autoPlaying, setAutoPlaying] = useState(true);
  const [runNonce, setRunNonce] = useState(0);

  const reelRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    setBeat(0);
    setAutoPlaying(true);
    setRunNonce((n) => n + 1);
    if (reelRef.current) {
      reelRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [open, card.id]);

  // Smooth scroll when beat advances during Play
  useEffect(() => {
    if (!open || beat <= 0) return;
    const targetEl = chapterRefs.current[beat];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [open, beat]);

  // Auto-advance reel chapters when playing
  useEffect(() => {
    if (!open || !autoPlaying) return;
    const chapter = STORY_CHAPTERS[beat];
    if (!chapter || chapter.durationMs <= 0 || beat >= 5) return;

    const timer = window.setTimeout(() => {
      setBeat((prev) => Math.min(5, prev + 1));
    }, chapter.durationMs);

    return () => window.clearTimeout(timer);
  }, [open, autoPlaying, beat, runNonce]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const ceremonyList = useMemo(
    () => (details.events && details.events.length > 0 ? details.events.slice(0, 3) : []),
    [details.events]
  );

  const initials = useMemo(() => getCoupleMonogram(details.couple), [details.couple]);

  if (!open) return null;

  const replaySequence = () => {
    triggerHaptic('medium');
    setBeat(0);
    setAutoPlaying(true);
    setRunNonce((n) => n + 1);
    reelRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToBeat = (targetBeat: number) => {
    triggerHaptic('light');
    setBeat(targetBeat);
    chapterRefs.current[targetBeat]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleManualScroll = () => {
    const container = reelRef.current;
    if (!container) return;
    const height = container.clientHeight || 420;
    const approxChapter = Math.min(5, Math.max(0, Math.round(container.scrollTop / height)));
    if (approxChapter !== beat) {
      setAutoPlaying(false);
      setBeat(approxChapter);
    }
  };

  const isDarkCard = card.isDarkCanvas;
  const accentInk = isDarkCard ? '#dcba6d' : card.accentColor || '#6d1220';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="envelope-reveal-title"
      className="fixed inset-0 z-50 bg-[#140307]/95 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto no-scrollbar"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl gt-royal-surface border border-[#dcba6d]/45 gt-shadow-royal overflow-hidden text-white my-auto flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Video Story Header */}
        <div className="px-4 sm:px-5 py-3 bg-black/45 border-b border-white/10 flex items-center justify-between gap-2.5 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#dcba6d] inline-flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Scrollable Wax-Seal Story &middot; {card.tradition}
              </span>
            </div>
            <h3 id="envelope-reveal-title" className="font-serif text-base sm:text-lg font-bold text-white truncate">
              {details.couple}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlaying((p) => !p)}
              aria-label={autoPlaying ? 'Pause story animation' : 'Resume story animation'}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              {autoPlaying && beat < 5 ? (
                <Pause className="w-4 h-4 text-[#dcba6d]" />
              ) : (
                <Play className="w-4 h-4 text-[#dcba6d]" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicPlaying ? 'Mute celebration music' : 'Play celebration music'}
              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                musicPlaying
                  ? 'bg-[#dcba6d] text-[#2b1904]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {musicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={replaySequence}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
              <span className="hidden sm:inline">Replay</span>
            </button>
            <button
              type="button"
              aria-label="Close animated story"
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6-Chapter Story Progress Bar */}
        <div className="px-4 sm:px-5 pt-2.5 pb-1.5 bg-black/30 space-y-1 shrink-0">
          <div className="grid grid-cols-6 gap-1.5">
            {STORY_CHAPTERS.map((ch) => {
              const filled = beat > ch.id;
              const active = beat === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToBeat(ch.id)}
                  aria-label={`Jump to story step: ${ch.label}`}
                  className="group py-1 cursor-pointer text-left"
                >
                  <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{
                        width: filled || active ? '100%' : '0%',
                      }}
                      transition={{
                        duration: active && ch.durationMs > 0 && autoPlaying ? ch.durationMs / 1000 : 0.35,
                        ease: 'linear',
                      }}
                      className={`h-full rounded-full ${
                        filled || active ? 'bg-[#dcba6d]' : 'bg-transparent'
                      }`}
                    />
                  </div>
                  <div
                    className={`mt-1 text-[9px] font-semibold text-center truncate ${
                      active ? 'text-[#dcba6d]' : filled ? 'text-white/85' : 'text-white/45'
                    }`}
                  >
                    {ch.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Snap-Y Vertical Story Reel (Mouse wheel / Touch drag / Auto-play scroll) */}
        <div
          key={runNonce}
          ref={reelRef}
          onScroll={handleManualScroll}
          className="relative flex-1 overflow-y-auto snap-y snap-mandatory no-scrollbar scroll-smooth h-[460px] sm:h-[490px]"
        >
          {/* CHAPTER 0: ROYAL WAX SEAL ENVELOPE */}
          <section
            ref={(el) => {
              chapterRefs.current[0] = el;
            }}
            className="snap-start h-full min-h-[450px] p-4 sm:p-6 flex flex-col items-center justify-center relative"
          >
            <div className="w-full max-w-[330px] h-[410px] rounded-2xl bg-gradient-to-b from-[#6d1220] to-[#3f0913] border-2 border-[#dcba6d]/80 gt-shadow-royal flex flex-col items-center justify-center relative overflow-hidden p-5 text-center">
              <div className="absolute inset-y-0 left-6 w-2 bg-gradient-to-r from-[#c19a4b]/60 to-[#dcba6d]/35 pointer-events-none" />
              <div className="absolute inset-y-0 right-6 w-2 bg-gradient-to-l from-[#c19a4b]/60 to-[#dcba6d]/35 pointer-events-none" />
              <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#82182a] to-[#5a0e1b] border-b border-[#dcba6d]/55" />

              <motion.button
                type="button"
                onClick={() => jumpToBeat(1)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 w-24 h-24 rounded-full bg-gold-gradient border-4 border-[#fff3cf]/80 gt-shadow-royal flex flex-col items-center justify-center text-[#2d1a04] cursor-pointer"
              >
                <span className="font-serif text-xl font-bold">{initials}</span>
                <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
                  Break Seal
                </span>
              </motion.button>

              <div className="relative z-10 mt-6 space-y-1">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#dcba6d]">
                  {card.tradition} Invitation
                </div>
                <div className="font-serif text-xl font-bold text-white">{details.couple}</div>
                <div className="text-[11px] text-[#f3e7d1]/90 inline-flex items-center gap-1 pt-2 animate-bounce">
                  <ChevronDown className="w-3.5 h-3.5 text-[#dcba6d]" />
                  <span>Scroll or tap to unveil</span>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 1: UNVEIL FOIL PORTRAIT COVER */}
          <section
            ref={(el) => {
              chapterRefs.current[1] = el;
            }}
            className="snap-start h-full min-h-[450px] p-4 sm:p-6 flex flex-col items-center justify-center"
          >
            <div
              className="w-full max-w-[330px] h-[410px] rounded-2xl overflow-hidden border-[2.5px] border-[#dcba6d]/85 gt-shadow-royal relative flex flex-col justify-between p-5 text-center"
              style={{ color: isDarkCard ? '#ffffff' : '#211a1c' }}
            >
              <CoutureCardBackdrop
                isDark={isDarkCard}
                bgImageUrl={card.canvasImage}
                accentColor={accentInk}
                designStyle={card.designStyle}
                tradition={card.tradition}
              />
              <div
                className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] pt-2"
                style={{ color: accentInk }}
              >
                Unveiling Stationery Card
              </div>
              <div className="relative z-10 my-auto space-y-2.5">
                <div
                  className="mx-auto w-16 h-16 rounded-full border-2 flex items-center justify-center font-serif text-xl font-bold shadow-md"
                  style={{
                    borderColor: accentInk,
                    color: accentInk,
                    backgroundColor: isDarkCard ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.9)',
                  }}
                >
                  {initials}
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider opacity-90">
                  {card.eventTitle}
                </div>
                <div className="font-serif italic text-3xl font-bold leading-tight">
                  {details.couple}
                </div>
              </div>
              <div className="relative z-10 text-[11px] font-semibold pb-1 opacity-85">
                {details.date}
              </div>
            </div>
          </section>

          {/* CHAPTER 2: BLESSING & INVITATION WORDING */}
          <section
            ref={(el) => {
              chapterRefs.current[2] = el;
            }}
            className="snap-start h-full min-h-[450px] p-4 sm:p-6 flex flex-col items-center justify-center"
          >
            <div
              className="w-full max-w-[330px] h-[410px] rounded-2xl overflow-hidden border-[2.5px] border-[#dcba6d]/85 gt-shadow-royal relative flex flex-col justify-between p-6 text-center"
              style={{ color: isDarkCard ? '#ffffff' : '#211a1c' }}
            >
              <CoutureCardBackdrop
                isDark={isDarkCard}
                bgImageUrl={card.canvasImage}
                accentColor={accentInk}
                designStyle={card.designStyle}
                tradition={card.tradition}
              />
              <div
                className="relative z-10 text-[10px] font-bold uppercase tracking-[0.22em] pt-2"
                style={{ color: accentInk }}
              >
                {card.blessingLine}
              </div>
              <div className="relative z-10 my-auto space-y-4">
                <Sparkles className="w-5 h-5 mx-auto" style={{ color: accentInk }} />
                <p className="font-serif italic text-base sm:text-lg leading-relaxed px-2">
                  &ldquo;{details.wording}&rdquo;
                </p>
                <div className="w-12 h-px mx-auto" style={{ backgroundColor: accentInk }} />
              </div>
              <div className="relative z-10 text-[11px] font-semibold opacity-85">
                {card.themeName}
              </div>
            </div>
          </section>

          {/* CHAPTER 3: COUPLE MONOGRAM & ATTIRE */}
          <section
            ref={(el) => {
              chapterRefs.current[3] = el;
            }}
            className="snap-start h-full min-h-[450px] p-4 sm:p-6 flex flex-col items-center justify-center"
          >
            <div
              className="w-full max-w-[330px] h-[410px] rounded-2xl overflow-hidden border-[2.5px] border-[#dcba6d]/85 gt-shadow-royal relative flex flex-col justify-between p-6 text-center"
              style={{ color: isDarkCard ? '#ffffff' : '#211a1c' }}
            >
              <CoutureCardBackdrop
                isDark={isDarkCard}
                bgImageUrl={card.canvasImage}
                accentColor={accentInk}
                designStyle={card.designStyle}
                tradition={card.tradition}
              />
              <div
                className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] pt-2"
                style={{ color: accentInk }}
              >
                Celebrating Together
              </div>
              <div className="relative z-10 my-auto space-y-3">
                <div className="font-serif italic text-3xl font-bold leading-tight">
                  {details.couple}
                </div>
                <div
                  className="mx-auto w-fit px-4 py-1.5 rounded-xl border text-xs font-semibold"
                  style={{
                    borderColor: `${accentInk}80`,
                    backgroundColor: isDarkCard ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.88)',
                  }}
                >
                  Attire: {details.dressCode}
                </div>
              </div>
              <div className="relative z-10 text-xs font-semibold opacity-90">{details.date}</div>
            </div>
          </section>

          {/* CHAPTER 4: CEREMONIES TIMELINE */}
          <section
            ref={(el) => {
              chapterRefs.current[4] = el;
            }}
            className="snap-start h-full min-h-[450px] p-4 sm:p-6 flex flex-col items-center justify-center"
          >
            <div
              className="w-full max-w-[330px] h-[410px] rounded-2xl overflow-hidden border-[2.5px] border-[#dcba6d]/85 gt-shadow-royal relative flex flex-col justify-between p-5 text-center"
              style={{ color: isDarkCard ? '#ffffff' : '#211a1c' }}
            >
              <CoutureCardBackdrop
                isDark={isDarkCard}
                bgImageUrl={card.canvasImage}
                accentColor={accentInk}
                designStyle={card.designStyle}
                tradition={card.tradition}
              />
              <div
                className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] pt-2"
                style={{ color: accentInk }}
              >
                Ceremony Window Schedule
              </div>
              <div className="relative z-10 my-auto space-y-2.5 text-left">
                <AnimatePresence>
                  {ceremonyList.map((fn) => (
                    <div
                      key={fn.id}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                        isDarkCard
                          ? 'bg-black/45 border-[#dcba6d]/40 text-white'
                          : 'bg-white/92 border-[#c19a4b]/50 text-[#211a1c]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">{fn.title}</div>
                        {fn.note && <div className="text-[10px] opacity-80 truncate">{fn.note}</div>}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] shrink-0 text-[#c19a4b] font-bold">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>{fn.time}</span>
                      </span>
                    </div>
                  ))}
                </AnimatePresence>
              </div>
              <div className="relative z-10 text-[10px] opacity-80">
                Scroll for Venue &amp; Directions
              </div>
            </div>
          </section>

          {/* CHAPTER 5: VENUE & SAVE THE DATE */}
          <section
            ref={(el) => {
              chapterRefs.current[5] = el;
            }}
            className="snap-start h-full min-h-[450px] p-4 sm:p-6 flex flex-col items-center justify-center"
          >
            <div
              className="w-full max-w-[330px] h-[410px] rounded-2xl overflow-hidden border-[2.5px] border-[#dcba6d]/85 gt-shadow-royal relative flex flex-col justify-between p-6 text-center"
              style={{ color: isDarkCard ? '#ffffff' : '#211a1c' }}
            >
              <CoutureCardBackdrop
                isDark={isDarkCard}
                bgImageUrl={card.canvasImage}
                accentColor={accentInk}
                designStyle={card.designStyle}
                tradition={card.tradition}
              />
              <div
                className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] pt-2"
                style={{ color: accentInk }}
              >
                You Are Warmly Awaited
              </div>
              <div className="relative z-10 my-auto space-y-3">
                <div className="font-serif italic text-2xl font-bold">{details.couple}</div>
                <div
                  className={`rounded-2xl p-4 border text-xs space-y-2 ${
                    isDarkCard
                      ? 'bg-black/45 border-[#dcba6d]/50 text-white'
                      : 'bg-white/95 border-[#c19a4b]/55 text-[#211a1c]'
                  }`}
                >
                  <div className="inline-flex items-center justify-center gap-1.5 font-bold">
                    <Calendar className="w-4 h-4 text-[#c19a4b]" aria-hidden="true" />
                    <span>{details.date}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] opacity-90">
                    <MapPin className="w-4 h-4 shrink-0 text-[#c19a4b]" aria-hidden="true" />
                    <span>{details.venue}</span>
                  </div>
                </div>
              </div>
              <div className="relative z-10 pb-1 text-[11px] font-semibold opacity-85">
                Tap &ldquo;Open Full Card&rdquo; below to RSVP
              </div>
            </div>
          </section>
        </div>

        {/* Footer Action Bar */}
        <div className="px-4 sm:px-5 py-3 bg-black/45 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="text-[11px] text-[#ecd9e0]">
            Chapter {beat + 1} of 6 &middot;{' '}
            <span className="text-[#dcba6d] font-semibold">
              {STORY_CHAPTERS[beat]?.label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={replaySequence}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3 text-[#dcba6d]" aria-hidden="true" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWebview();
              }}
              className="gt-shimmer-btn min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gold-gradient text-[#2d1a04] text-xs font-bold hover:brightness-105 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Full Card</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
