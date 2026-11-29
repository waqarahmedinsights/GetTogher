import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Navigation,
  QrCode,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { CardDesign } from '../data/cardCatalog';
import {
  buildDirectionsUrl,
  buildOsmEmbedUrl,
  CardCustomDetails,
  getCoupleMonogram,
} from '../types/cardStudio';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';

interface WebviewInviteModalProps {
  open: boolean;
  card: CardDesign;
  details: CardCustomDetails;
  eventCode: string;
  countdownLabel: string;
  onPlayEnvelope: () => void;
  onShareClick: () => void;
  onClose: () => void;
}

export function WebviewInviteModal({
  open,
  card,
  details,
  eventCode,
  countdownLabel,
  onPlayEnvelope,
  onShareClick,
  onClose,
}: WebviewInviteModalProps) {
  const [guestName, setGuestName] = useState('');
  const [seats, setSeats] = useState<number>(2);
  const [dietary, setDietary] = useState('Halal / No Restriction');
  const [blessingNote, setBlessingNote] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  useEffect(() => {
    setRsvpSubmitted(false);
  }, [card.id, open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const mapUrl = buildOsmEmbedUrl(details.mapLocation.lat, details.mapLocation.lng);
  const directionsUrl = buildDirectionsUrl(
    details.venue,
    details.mapLocation.lat,
    details.mapLocation.lng
  );
  const monogram = getCoupleMonogram(details.couple);
  const isDark = card.isDarkCanvas;
  const accentInk = isDark ? '#dcba6d' : card.accentColor || '#6d1220';

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setRsvpSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="webview-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-scrollbar"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white rounded-3xl border border-[#e9e1e2] gt-shadow-royal overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Simulated Browser / Webview Chrome Bar */}
        <div className="bg-[#211a1c] text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Globe className="w-4 h-4 text-[#dcba6d] shrink-0" aria-hidden="true" />
            <div className="text-xs font-mono text-[#f8efdb] truncate bg-white/10 px-3 py-1 rounded-md border border-white/15">
              https://gettogether.appsnation.net/invite/{eventCode}?tradition=
              {encodeURIComponent(card.tradition)}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPlayEnvelope();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
              <span>Play Envelope</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onShareClick();
              }}
              className="gt-shimmer-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#dcba6d] text-[#2b1904] text-xs font-semibold hover:brightness-105 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share Card</span>
            </button>
            <button
              type="button"
              aria-label="Close webview"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Full-Experience Webview Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#fdf8f5]">
          {/* Left: Pure Stationery Card Stage (No Raster Images) */}
          <div className="lg:col-span-5 gt-royal-surface p-6 sm:p-8 flex items-center justify-center">
            <div className="w-full max-w-[320px] aspect-[9/16] rounded-2xl overflow-hidden border-[3px] border-[#dcba6d]/75 gt-shadow-royal relative flex flex-col justify-between p-6 text-center gt-foil-sweep">
              <CoutureCardBackdrop
                isDark={isDark}
                bgImageUrl={card.canvasImage}
                accentColor={accentInk}
                designStyle={card.designStyle}
                tradition={card.tradition}
              />

              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono tabular-nums px-2.5 py-1.5 rounded-lg bg-black/45 text-white border border-white/15">
                <span className="text-[#dcba6d] font-semibold">{countdownLabel}</span>
                <span>{card.tradition}</span>
              </div>

              <div
                className="relative z-10 my-auto space-y-2.5 px-1"
                style={{ color: isDark ? '#ffffff' : card.textColor }}
              >
                <div
                  className="mx-auto w-14 h-14 rounded-full border-2 flex items-center justify-center font-serif text-base font-bold shadow-sm"
                  style={{
                    borderColor: accentInk,
                    color: accentInk,
                    backgroundColor: isDark ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.85)',
                  }}
                >
                  {monogram}
                </div>

                <div
                  className="text-[10px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: accentInk }}
                >
                  {card.blessingLine}
                </div>
                <div className="text-xs opacity-90">{card.eventTitle}</div>
                <h2
                  id="webview-modal-title"
                  className="font-serif italic text-3xl font-bold leading-tight"
                >
                  {details.couple}
                </h2>
                <div
                  className="w-14 h-[1.5px] mx-auto"
                  style={{ backgroundColor: accentInk }}
                />
                <p className="text-xs leading-relaxed italic opacity-95 px-2 line-clamp-3">
                  &ldquo;{details.wording}&rdquo;
                </p>
              </div>

              <div
                className={`relative z-10 rounded-xl p-3.5 border text-xs space-y-1 shadow-sm ${
                  isDark
                    ? 'bg-black/45 border-[#dcba6d]/40 text-white'
                    : 'bg-white/95 border-[#c19a4b]/50 text-[#211a1c]'
                }`}
              >
                <div className="font-semibold">{details.date}</div>
                <div className="text-[11px] opacity-85">{details.venue}</div>
              </div>
            </div>
          </div>

          {/* Right: Live Guest Webview Details, Event Schedule, Interactive Map & RSVP Form */}
          <div className="lg:col-span-7 p-6 sm:p-7 space-y-5 max-h-[82vh] overflow-y-auto no-scrollbar">
            <div>
              <div className="text-xs font-semibold text-[#6d1220] uppercase tracking-wider">
                Digital Guest Webview &middot; {card.tradition}
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#211a1c] mt-1">
                {card.eventTitle}: {details.couple}
              </h3>
              <p className="text-sm text-[#5e5257] mt-1">
                {card.themeName} &middot; Attire: {details.dressCode}
              </p>
            </div>

            {/* Event Schedule List (if events added) */}
            {details.events.length > 0 && (
              <div className="bg-white border border-[#e9e1e2] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#6d1220]">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>Ceremony &amp; Function Schedule</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {details.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg px-3.5 py-2.5"
                    >
                      <div className="font-semibold text-xs text-[#211a1c]">{ev.title}</div>
                      <div className="text-[11px] text-[#6d1220] font-medium mt-0.5">
                        {ev.time}
                      </div>
                      {ev.note && (
                        <div className="text-[11px] text-[#5e5257] mt-0.5">{ev.note}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Venue Map Embed & Quick Directions */}
            <div className="bg-white border border-[#e9e1e2] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#e9e1e2] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#211a1c]">
                  <MapPin className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
                  <span>
                    {details.venue} ({details.mapLocation.city})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5e5257] tabular-nums">
                    <QrCode className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                    <span>{eventCode}</span>
                  </span>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#6d1220] text-white text-[11px] font-semibold hover:brightness-110"
                  >
                    <Navigation className="w-3 h-3" aria-hidden="true" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
              <div className="h-44 w-full bg-[#fdf8f5] relative">
                <iframe
                  title={`Map location for ${details.venue}`}
                  src={mapUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Interactive Guest RSVP Submission */}
            <div className="bg-white border border-[#e9e1e2] rounded-2xl p-5 shadow-sm">
              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-serif text-lg font-bold text-[#211a1c]">
                      Respond to This Invitation
                    </h4>
                    <span className="text-xs text-[#0e7a5f] font-semibold">Instant RSVP</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block sm:col-span-2">
                      <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                        Your Full Name / Family Name
                      </span>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Dr. Kamran & Family"
                        className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                        Seats Attending
                      </span>
                      <select
                        value={seats}
                        onChange={(e) => setSeats(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] tabular-nums focus:outline-none focus:border-[#6d1220]"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                        Dietary Preference
                      </span>
                      <select
                        value={dietary}
                        onChange={(e) => setDietary(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      >
                        <option value="Halal / No Restriction">Halal / No Restriction</option>
                        <option value="Pure Vegetarian">Pure Vegetarian</option>
                        <option value="Jain Vegetarian">Jain Vegetarian</option>
                        <option value="Kosher / Pareve">Kosher / Pareve</option>
                        <option value="Gluten-Free">Gluten-Free</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                        Blessing / Note for Host (Optional)
                      </span>
                      <input
                        type="text"
                        value={blessingNote}
                        onChange={(e) => setBlessingNote(e.target.value)}
                        placeholder="Heartiest congratulations!"
                        className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-5 rounded-xl text-sm font-semibold text-white bg-maroon-gradient hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>Confirm Attendance in Webview</span>
                  </button>
                </form>
              ) : (
                <div className="space-y-3 text-center py-2">
                  <div className="w-11 h-11 rounded-full bg-[#ecfdf5] text-[#0e7a5f] flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="font-serif text-xl font-bold text-[#211a1c]">
                    RSVP Confirmed for {guestName}
                  </div>
                  <p className="text-xs text-[#5e5257]">
                    {seats} {seats === 1 ? 'seat' : 'seats'} reserved &middot; {dietary} &middot;
                    Pass Code <strong className="font-mono text-[#6d1220]">{eventCode}</strong>
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setRsvpSubmitted(false)}
                      className="text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer"
                    >
                      Edit Response
                    </button>
                    <span className="text-xs text-[#e9e1e2]" aria-hidden="true">
                      |
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onShareClick();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0e7a5f] hover:underline cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Share Card with More Guests</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
