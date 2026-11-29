import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  QrCode,
  RefreshCw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { PinterestDesignStyle } from '../types/cardStudio';
import { computeAdaptiveCardTheme } from '../utils/contrastTheme';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { EventQrMatrix, exportCheckInPassPng, generateScannableQrDataUrl } from './EventQrMatrix';

export interface ShareViaQrCardMeta {
  title: string;
  couple: string;
  tradition: string;
  date: string;
  venue: string;
  eventCode: string;
  wording?: string;
  dressCode?: string;
  isDark?: boolean;
  accentHex?: string;
  bgHex?: string;
  bgImageUrl?: string;
  designStyle?: PinterestDesignStyle;
}

interface ShareViaQrModalProps {
  open: boolean;
  cardMeta: ShareViaQrCardMeta;
  onClose: () => void;
  onOpenInstantRsvp?: (rsvpUrl: string, cardMeta: ShareViaQrCardMeta) => void;
}

type PassTier = 'general' | 'family' | 'vip';

function generateUniqueToken(seed: string): string {
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  const cleanSeed = seed.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(-3) || 'GT';
  return `${cleanSeed}${randomPart}`;
}

export function buildInstantRsvpUrl(
  cardMeta: ShareViaQrCardMeta,
  token: string,
  tier: PassTier = 'general'
): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://gettogether.appsnation.net';
  const params = new URLSearchParams();
  params.set('rsvp', '1');
  params.set('t', cardMeta.tradition.slice(0, 24));
  params.set('c', cardMeta.couple.slice(0, 48));
  params.set('d', cardMeta.date.slice(0, 42));
  params.set('v', cardMeta.venue.slice(0, 48));
  params.set('pass', tier);
  params.set('qr', token);
  return `${origin}/e/${encodeURIComponent(cardMeta.eventCode)}?${params.toString()}`;
}

export function ShareViaQrModal({
  open,
  cardMeta,
  onClose,
  onOpenInstantRsvp,
}: ShareViaQrModalProps) {
  const [passTier, setPassTier] = useState<PassTier>('general');
  const [qrToken, setQrToken] = useState<string>(() => generateUniqueToken(cardMeta.eventCode));
  const [copiedType, setCopiedType] = useState<'link' | 'code' | 'whatsapp' | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (open) {
      setQrToken(generateUniqueToken(cardMeta.eventCode));
    }
  }, [open, cardMeta.eventCode, cardMeta.couple]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const rsvpUrl = useMemo(
    () => buildInstantRsvpUrl(cardMeta, qrToken, passTier),
    [cardMeta, qrToken, passTier]
  );

  if (!open) return null;

  const adaptive = computeAdaptiveCardTheme({
    bgHex: cardMeta.bgHex || (cardMeta.isDark === false ? '#fcf6f2' : '#3f0913'),
    accentHex: cardMeta.accentHex,
    preferredIsDark: cardMeta.isDark ?? true,
    hasPhotoBg: Boolean(cardMeta.bgImageUrl),
  });
  const isDark = adaptive.isDark;
  const accentHex = adaptive.readableAccentHex;

  const whatsappInviteText = [
    `*${cardMeta.couple}* — ${cardMeta.title}`,
    `Date: ${cardMeta.date}`,
    `Venue: ${cardMeta.venue}`,
    ``,
    `Scan the QR code or tap to RSVP instantly:`,
    rsvpUrl,
    `Pass Code: ${cardMeta.eventCode} (Ref: ${qrToken})`,
  ].join('\n');

  const handleCopy = async (kind: 'link' | 'code' | 'whatsapp', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback handled via visual state
    }
    setCopiedType(kind);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const handleDownloadQrCard = async () => {
    setDownloading(true);
    try {
      await exportCheckInPassPng({
        qrValue: rsvpUrl,
        eyebrow: `${cardMeta.tradition.toUpperCase()} · INSTANT RSVP QR`,
        heading: cardMeta.couple,
        subheading: cardMeta.title,
        checkInCode: `${cardMeta.eventCode} · ${qrToken}`,
        metaLine: `${cardMeta.date} · ${cardMeta.venue}`,
        footerLine: 'Scan with any phone camera to RSVP instantly via GetTogether',
        filename: `gettogether-${cardMeta.eventCode.toLowerCase()}-rsvp-qr.png`,
      });
    } catch {
      const dataUrl = await generateScannableQrDataUrl(rsvpUrl, '#4a0c16', '#ffffff');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `gettogether-${cardMeta.eventCode.toLowerCase()}-rsvp-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-qr-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-scrollbar"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl border border-[#e8dfe0] gt-shadow-royal overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Royal Header */}
        <div className="bg-[#4a0c16] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-[#dcba6d]/40">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#dcba6d]">
              <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Dynamic Guest RSVP QR Generator</span>
            </div>
            <h3 id="share-qr-modal-title" className="font-serif text-lg sm:text-xl font-bold truncate">
              Share {cardMeta.couple} via QR Code
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close QR share dialog"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Pure Stationery Framed Scannable QR Card */}
          <div className="md:col-span-6 p-5 bg-[#faf6f4] border-b md:border-b-0 md:border-r border-[#e8dfe0] flex flex-col items-center justify-center">
            <div
              className="w-full max-w-[270px] rounded-2xl border-2 p-5 text-center relative overflow-hidden gt-shadow-royal gt-foil-sweep space-y-3"
              style={{
                backgroundColor: adaptive.bgHex,
                borderColor: accentHex,
                color: adaptive.textHex,
                textShadow: adaptive.textShadow,
              }}
            >
              <CoutureCardBackdrop
                isDark={isDark}
                bgHex={adaptive.bgHex}
                bgImageUrl={cardMeta.bgImageUrl}
                accentColor={accentHex}
                designStyle={cardMeta.designStyle || 'arch-foil'}
                tradition={cardMeta.tradition}
                compact
              />

              <div className="relative z-10 space-y-1">
                <div
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: accentHex }}
                >
                  {cardMeta.tradition} &middot; Instant RSVP
                </div>
                <div className="font-serif text-lg font-bold leading-tight truncate">
                  {cardMeta.couple}
                </div>
                <div className="text-[11px] truncate" style={{ color: adaptive.mutedTextHex }}>
                  {cardMeta.date}
                </div>
              </div>

              <div className="relative z-10 flex justify-center">
                <EventQrMatrix
                  value={rsvpUrl}
                  size={164}
                  darkColor="#4a0c16"
                  lightColor="#ffffff"
                />
              </div>

              <div className="relative z-10 space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 border border-[#dcba6d]/45 text-[11px] font-mono font-bold text-[#dcba6d] tabular-nums">
                  <span>{cardMeta.eventCode}</span>
                  <span className="opacity-60">&middot;</span>
                  <span>{qrToken}</span>
                </div>
                <div className="text-[10px] opacity-85">
                  Point any camera to open card &amp; RSVP in 10 seconds
                </div>
              </div>
            </div>
          </div>

          {/* Right: Controls, Pass Tier, Instant Copy, PNG Export & Test Scan */}
          <div className="md:col-span-6 p-5 sm:p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-[#1e1719] inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                    <span>Unique Pass Type</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setQrToken(generateUniqueToken(cardMeta.eventCode))}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6d1220] hover:underline cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    <span>New Unique QR</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]">
                  {(
                    [
                      { id: 'general', label: 'Standard' },
                      { id: 'family', label: 'Family' },
                      { id: 'vip', label: 'VIP Pass' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setPassTier(t.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        passTier === t.id
                          ? 'bg-[#6d1220] text-white gt-shadow-card'
                          : 'text-[#5c5054] hover:text-[#1e1719]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Generated Deep-Link URL */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#5c5054]">
                  Direct Instant RSVP URL Encoded in QR
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={rsvpUrl}
                    aria-label="Generated QR RSVP URL"
                    className="flex-1 min-w-0 px-3 py-2 text-[11px] font-mono bg-[#faf6f4] border border-[#e8dfe0] rounded-xl text-[#1e1719]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopy('link', rsvpUrl)}
                    className="min-h-[36px] px-3 py-2 rounded-xl bg-[#6d1220] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 gt-tactile"
                  >
                    {copiedType === 'link' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Action Buttons Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownloadQrCard()}
                  className="gt-shimmer-btn gt-tactile min-h-[42px] px-3.5 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
                  <span>{downloading ? 'Saving PNG...' : 'Save QR Card PNG'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopy('whatsapp', whatsappInviteText)}
                  className="gt-tactile min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110"
                >
                  {copiedType === 'whatsapp' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>WhatsApp Copied</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Copy WhatsApp Text</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Instant Guest RSVP Simulation / Direct Link Launcher */}
            <div className="pt-4 border-t border-[#e8dfe0] space-y-2.5">
              <div className="rounded-xl bg-[#fdf8f5] border border-[#c19a4b]/35 p-3 text-[11px] text-[#5c5054] flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#c19a4b] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Guests don&rsquo;t need an app account to respond — scanning opens the{' '}
                  <strong className="text-[#1e1719]">Instant Guest RSVP Screen</strong> with venue map &amp; digital pass.
                </span>
              </div>

              {onOpenInstantRsvp ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInstantRsvp(rsvpUrl, cardMeta);
                  }}
                  className="gt-tactile w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gold-gradient text-[#2b1904] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-105 gt-shadow-card"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Preview &amp; Test Guest QR RSVP Flow</span>
                </button>
              ) : (
                <a
                  href={rsvpUrl}
                  className="gt-tactile w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gold-gradient text-[#2b1904] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-105 gt-shadow-card"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Open Instant RSVP Link</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
