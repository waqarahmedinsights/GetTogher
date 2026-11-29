import { useState } from 'react';
import { Download, Printer, Sparkles, X } from 'lucide-react';
import { getColorTheme, getFontClass, getLanguageMeta } from '../data/languagesAndMedia';
import { AppEventRecord } from '../types/appWorkspace';
import { triggerHaptic } from '../utils/haptics';
import { computeAdaptiveCardTheme } from '../utils/contrastTheme';
import { useGoogleFont } from '../utils/webDesignLibrary';
import { EventQrMatrix } from './EventQrMatrix';

interface PrintKeepsakeModalProps {
  open: boolean;
  event: AppEventRecord;
  onClose: () => void;
}

export function PrintKeepsakeModal({ open, event, onClose }: PrintKeepsakeModalProps) {
  const [downloadingPng, setDownloadingPng] = useState(false);

  useGoogleFont(event.customFontName);

  if (!open) return null;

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
    textHex: adaptive.textHex,
    mutedTextHex: adaptive.mutedTextHex,
    panelBg: adaptive.panelBg,
    panelBorder: adaptive.panelBorder,
  };
  const fontCls = getFontClass(event.fontFamily);
  const customFontStyle = event.customFontName
    ? { fontFamily: `"${event.customFontName}", serif` }
    : undefined;
  const lang = getLanguageMeta(event.language);
  const enabledFunctions = event.functions.filter((f) => f.enabled);
  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/e/${encodeURIComponent(event.eventCode)}`
      : `https://gettogether.appsnation.net/e/${event.eventCode}`;

  const handlePrintPdf = () => {
    triggerHaptic('medium');
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleDownloadSocialPng = () => {
    triggerHaptic('success');
    setDownloadingPng(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Rich couture background
      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      if (theme.isDark) {
        grad.addColorStop(0, theme.bgHex);
        grad.addColorStop(1, '#180408');
      } else {
        grad.addColorStop(0, '#fffdfb');
        grad.addColorStop(1, '#f4ebe3');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      // Gold double arch frame
      ctx.strokeStyle = theme.accentHex;
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, 984, 1254);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(68, 68, 944, 1214);

      // Eyebrow
      ctx.fillStyle = theme.accentHex;
      ctx.font = 'bold 26px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${event.tradition.toUpperCase()} · ${event.eventTypeLabel.toUpperCase()}`, 540, 160);

      // Couple headline
      ctx.fillStyle = theme.isDark ? '#fdf8f5' : '#1e1719';
      ctx.font = `italic bold 76px "${event.customFontName || 'Playfair Display'}", Georgia, serif`;
      ctx.fillText(event.couple.slice(0, 34), 540, 360);

      // Divider
      ctx.strokeStyle = theme.accentHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(410, 415);
      ctx.lineTo(670, 415);
      ctx.stroke();

      // Event title
      ctx.fillStyle = theme.isDark ? '#f5e7ea' : '#5c5054';
      ctx.font = '600 30px "Manrope", sans-serif';
      ctx.fillText(event.title.slice(0, 52), 540, 485);

      // Wrapped wording
      ctx.font = 'italic 28px Georgia, serif';
      const words = event.wording.split(' ');
      let line = '';
      let y = 580;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (test.length > 48) {
          ctx.fillText(line, 540, y);
          line = word;
          y += 42;
          if (y > 760) break;
        } else {
          line = test;
        }
      }
      if (line && y <= 760) ctx.fillText(line, 540, y);

      // Date & Venue box
      ctx.fillStyle = theme.isDark ? 'rgba(0,0,0,0.35)' : 'rgba(109,18,32,0.06)';
      ctx.fillRect(140, 840, 800, 210);
      ctx.strokeStyle = theme.accentHex;
      ctx.strokeRect(140, 840, 800, 210);

      ctx.fillStyle = theme.accentHex;
      ctx.font = 'bold 28px "Manrope", sans-serif';
      ctx.fillText(event.date, 540, 915);

      ctx.fillStyle = theme.isDark ? '#ffffff' : '#1e1719';
      ctx.font = '600 26px "Manrope", sans-serif';
      ctx.fillText(`${event.venue} · ${event.city}`, 540, 975);

      ctx.fillStyle = theme.accentHex;
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`RSVP PASS CODE: ${event.eventCode}`, 540, 1210);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `GetTogether-${event.eventCode}-SocialCard.png`;
      a.click();
    } finally {
      window.setTimeout(() => setDownloadingPng(false), 300);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keepsake Print & PNG Generator"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto no-scrollbar"
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden border border-[#e8dfe0] gt-shadow-royal my-auto">
        {/* Controls Header (hidden when printing) */}
        <div className="no-print px-5 py-4 border-b border-[#e8dfe0] bg-[#faf6f4] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#6d1220] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c19a4b]" />
              <span>Heirloom Keepsake Print &amp; PNG Export</span>
            </div>
            <p className="text-xs text-[#5c5054] mt-0.5">
              5&times;7&quot; archival print sheet with trim marks or 1080&times;1350 WhatsApp/Instagram PNG card.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSocialPng}
              disabled={downloadingPng}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingPng ? 'Rendering PNG...' : 'Download PNG'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer gt-shimmer-btn"
            >
              <Printer className="w-4 h-4 text-[#dcba6d]" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-[#e8dfe0] flex items-center justify-center text-[#1e1719] hover:bg-[#f6eff1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Keepsake Stationery Sheet with Crop Marks */}
        <div className="p-6 sm:p-10 bg-[#f6f1ee] flex justify-center">
          <div
            dir={lang.dir}
            className="gt-print-keepsake relative w-full max-w-[540px] p-6 sm:p-9 rounded-2xl border-2 text-center shadow-lg"
            style={{
              backgroundColor: theme.isDark ? theme.bgHex : event.customBgHex || '#fffdf9',
              color: theme.textHex,
              borderColor: theme.accentHex,
            }}
          >
            {/* Print Crop / Trim Corner Marks */}
            <span
              className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2"
              style={{ borderColor: theme.accentHex }}
            />
            <span
              className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2"
              style={{ borderColor: theme.accentHex }}
            />
            <span
              className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2"
              style={{ borderColor: theme.accentHex }}
            />
            <span
              className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2"
              style={{ borderColor: theme.accentHex }}
            />

            <div
              className="text-[11px] font-bold uppercase tracking-[0.24em]"
              style={{ color: theme.accentHex }}
            >
              {lang.copy.invitedEyebrow} &middot; {event.tradition}
            </div>

            <h2
              className={`${fontCls} text-3xl sm:text-4xl font-bold mt-4 leading-tight`}
              style={customFontStyle}
            >
              {event.couple}
            </h2>
            <div className="text-xs sm:text-sm font-semibold mt-1" style={{ color: theme.mutedTextHex }}>
              {event.title}
            </div>

            <div className="w-16 h-px mx-auto my-5" style={{ backgroundColor: theme.accentHex }} />

            <p
              className="text-xs sm:text-sm italic leading-relaxed max-w-md mx-auto"
              style={{ color: theme.mutedTextHex }}
            >
              &ldquo;{event.wording}&rdquo;
            </p>

            {enabledFunctions.length > 0 && (
              <div
                className="mt-5 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 text-left"
                style={{ borderColor: theme.panelBorder }}
              >
                {enabledFunctions.slice(0, 4).map((fn) => (
                  <div
                    key={fn.id}
                    className="p-2.5 rounded-lg border text-xs"
                    style={{
                      backgroundColor: theme.panelBg,
                      borderColor: theme.panelBorder,
                    }}
                  >
                    <div className="font-bold" style={{ color: theme.accentHex }}>
                      {fn.title}
                    </div>
                    <div style={{ color: theme.mutedTextHex }}>
                      {fn.time} &middot; {fn.gate}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div
              className="mt-5 p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4"
              style={{
                backgroundColor: theme.panelBg,
                borderColor: theme.panelBorder,
              }}
            >
              <div className="text-left space-y-1">
                <div className="text-xs font-bold" style={{ color: theme.accentHex }}>
                  {event.date}
                </div>
                <div className="text-xs font-semibold">
                  {event.venue}, {event.city}
                </div>
                <div className="font-mono text-xs font-bold pt-1">
                  Pass Code: {event.eventCode}
                </div>
              </div>
              <div className="shrink-0 bg-white p-1.5 rounded-lg">
                <EventQrMatrix value={inviteUrl} size={84} darkColor="#4a0c16" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
