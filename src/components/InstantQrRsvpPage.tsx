import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Navigation,
  QrCode,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppEventRecord, AppGuestRecord } from '../types/appWorkspace';
import { buildDirectionsUrl, getCoupleMonogram } from '../types/cardStudio';
import { downloadEventCalendarIcs, useEventCountdown } from '../utils/eventCountdown';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { EventQrMatrix, exportCheckInPassPng } from './EventQrMatrix';
import { GetTogetherLogo } from './GetTogetherLogo';
import { ShareViaQrCardMeta } from './ShareViaQrModal';

interface InstantQrRsvpPageProps {
  eventCode: string;
  initialMeta?: Partial<ShareViaQrCardMeta>;
  qrToken?: string;
  passTier?: string;
  onBackToApp: () => void;
  onOpenDashboard: () => void;
}

export function InstantQrRsvpPage({
  eventCode,
  initialMeta,
  qrToken,
  passTier,
  onBackToApp,
  onOpenDashboard,
}: InstantQrRsvpPageProps) {
  const [matchedEvent, setMatchedEvent] = useState<AppEventRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const [guestName, setGuestName] = useState('');
  const [seats, setSeats] = useState(2);
  const [status, setStatus] = useState<'Confirmed' | 'Declined'>('Confirmed');
  const [dietary, setDietary] = useState('Standard Halal');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedGuest, setConfirmedGuest] = useState<AppGuestRecord | null>(null);
  const [calendarSaved, setCalendarSaved] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/app/events/lookup?q=${encodeURIComponent(eventCode)}`)
      .then(async (res) => {
        if (!res.ok) return null;
        const json = (await res.json()) as { event?: AppEventRecord };
        return json.event ?? null;
      })
      .then((ev) => {
        if (active) setMatchedEvent(ev);
      })
      .catch(() => {
        // Fallback to URL metadata if showcase card code isn't persisted in events store
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [eventCode]);

  const couple = matchedEvent?.couple || initialMeta?.couple || 'Ahsan & Hira';
  const title =
    matchedEvent?.title || initialMeta?.title || `${couple} Celebration`;
  const tradition =
    matchedEvent?.tradition || initialMeta?.tradition || 'Celebration';
  const dateStr =
    matchedEvent?.date || initialMeta?.date || 'Saturday · 28 November · 7:30 PM';
  const venueStr =
    matchedEvent ? `${matchedEvent.venue}, ${matchedEvent.city}` : initialMeta?.venue || 'Royal Haveli Courtyard';
  const wording =
    matchedEvent?.wording ||
    initialMeta?.wording ||
    'We joyfully request the pleasure of your company and blessings on this special occasion.';

  const countdown = useEventCountdown(dateStr);
  const monogram = getCoupleMonogram(couple);
  const passCodeLabel =
    confirmedGuest?.checkInCode ||
    `CHK-${eventCode.replace(/^GT-/i, '')}-${qrToken || 'PASS'}`;

  const handleSubmitRsvp = async (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setErrorMsg('Please enter your name or family name.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/app/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventCode,
          guestName: guestName.trim(),
          seats,
          dietary,
          status,
        }),
      });
      const json = (await res.json()) as { guest?: AppGuestRecord; error?: string };
      if (!res.ok || !json.guest) {
        setErrorMsg(json.error || 'Unable to submit RSVP right now.');
        return;
      }
      setConfirmedGuest(json.guest);
    } catch {
      setErrorMsg('Network error submitting RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveCalendar = () => {
    if (matchedEvent) {
      downloadEventCalendarIcs(matchedEvent);
    } else {
      downloadEventCalendarIcs({
        id: `ev-${eventCode}`,
        eventCode,
        title,
        tradition: 'Muslim',
        eventTypeLabel: tradition,
        eventMode: 'single',
        status: 'published',
        isActive: true,
        language: 'en',
        couple,
        date: dateStr,
        venue: venueStr,
        venueMode: 'custom',
        city: '',
        cardTemplateId: '',
        dressCode: initialMeta?.dressCode || 'Festive Formal',
        wording,
        fontFamily: 'serif-editorial',
        colorTheme: 'maroon-gold',
        animationStyle: 'wax-flip',
        bgImageUrl: '',
        songId: '',
        songTitle: '',
        welcomeMembers: [],
        functions: [],
        mapLat: 31.5197,
        mapLng: 74.3461,
        confirmedGuests: 0,
        pendingGuests: 0,
      });
    }
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 2500);
  };

  const handleDownloadGatePass = async () => {
    if (!confirmedGuest) return;
    await exportCheckInPassPng({
      qrValue: `https://gettogether.appsnation.net/e/${eventCode}?chk=${passCodeLabel}`,
      eyebrow: 'VERIFIED GUEST CHECK-IN PASS',
      heading: confirmedGuest.name,
      subheading: `${couple} · ${tradition}`,
      checkInCode: passCodeLabel,
      metaLine: `${confirmedGuest.seats} Seats · ${confirmedGuest.status} · Table ${confirmedGuest.tableNumber}`,
      footerLine: `${dateStr} · ${venueStr}`,
      filename: `gettogether-pass-${passCodeLabel.toLowerCase()}.png`,
    });
  };

  return (
    <div className="min-h-screen bg-[#faf6f4] flex flex-col">
      {/* Compact Top Bar */}
      <header className="sticky top-0 z-30 bg-[#4a0c16] text-white border-b border-[#dcba6d]/40 gt-shadow-card">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToApp}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#dcba6d] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="flex items-center">
            <GetTogetherLogo variant="light" size="xs" />
          </div>

          <button
            type="button"
            onClick={onOpenDashboard}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            Open App
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Botanical Foil Stationery Card Presentation */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#dcba6d]/80 gt-shadow-royal gt-foil-sweep p-6 text-center text-white min-h-[440px] flex flex-col justify-between bg-[#3f0913]">
              <CoutureCardBackdrop
                isDark={initialMeta?.isDark ?? true}
                bgHex={initialMeta?.bgHex || '#3f0913'}
                bgImageUrl={matchedEvent?.bgImageUrl || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg'}
                accentColor={initialMeta?.accentHex || '#dcba6d'}
                designStyle={initialMeta?.designStyle || 'arch-foil'}
                tradition={tradition}
              />

              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono px-2.5 py-1 rounded-full bg-black/40 border border-[#dcba6d]/40">
                <span className="text-[#dcba6d] font-bold">{eventCode}</span>
                {passTier && passTier !== 'general' && (
                  <span className="uppercase font-bold text-[#fde68a]">{passTier} Pass</span>
                )}
              </div>

              <div className="relative z-10 my-auto py-4 space-y-3">
                <div className="mx-auto w-14 h-14 rounded-full border-2 border-[#dcba6d] bg-black/35 flex items-center justify-center font-serif text-lg font-bold text-[#dcba6d]">
                  {monogram}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#dcba6d]">
                  {tradition} Invitation
                </div>
                <h1 className="font-serif italic text-3xl sm:text-4xl font-bold leading-tight text-white">
                  {couple}
                </h1>
                <div className="w-14 h-[1.5px] mx-auto bg-[#dcba6d]" />
                <p className="text-xs sm:text-sm italic text-[#f5e7ea] leading-relaxed px-2">
                  &ldquo;{wording}&rdquo;
                </p>
              </div>

              <div className="relative z-10 rounded-2xl bg-black/45 border border-[#dcba6d]/40 p-3.5 text-xs space-y-1.5">
                <div className="font-semibold flex items-center justify-center gap-1.5 text-[#fde68a]">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{dateStr}</span>
                </div>
                <div className="text-[11px] text-[#ecd9e0] flex items-center justify-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#dcba6d]" aria-hidden="true" />
                  <span>{venueStr}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Countdown + Instant Zero-Login RSVP Form / Pass */}
          <div className="lg:col-span-7 space-y-4">
            {/* Live Countdown + Save Date */}
            <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 gt-shadow-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>{loading ? 'Loading Event Details...' : 'Live Celebration Countdown'}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCalendar}
                    className="px-3 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-bold text-[#6d1220] inline-flex items-center gap-1 cursor-pointer gt-tactile"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{calendarSaved ? 'Added!' : 'Save Date (.ics)'}</span>
                  </button>
                  <a
                    href={buildDirectionsUrl(
                      venueStr,
                      matchedEvent?.mapLat,
                      matchedEvent?.mapLng
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#6d1220] text-white text-xs font-bold inline-flex items-center gap-1 hover:brightness-110"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
                    <span>Map</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { val: countdown.days, lbl: 'Days' },
                  { val: countdown.hours, lbl: 'Hrs' },
                  { val: countdown.minutes, lbl: 'Mins' },
                  { val: countdown.seconds, lbl: 'Secs' },
                ].map((tile) => (
                  <div
                    key={tile.lbl}
                    className="py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]"
                  >
                    <div className="font-serif text-lg sm:text-xl font-bold text-[#6d1220] tabular-nums">
                      {tile.val}
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-[#5c5054]">
                      {tile.lbl}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Instant RSVP Card OR Confirmed Check-In Pass */}
            {!confirmedGuest ? (
              <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 sm:p-6 gt-shadow-card space-y-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e7a5f]">
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                    <span>Verified QR Invite &middot; Instant Response</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-[#1e1719] mt-0.5">
                    Confirm Your Attendance
                  </h2>
                  <p className="text-xs text-[#5c5054] mt-0.5">
                    Submit your guest count below to notify the host and generate your personal entry QR pass.
                  </p>
                </div>

                <form onSubmit={handleSubmitRsvp} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setStatus('Confirmed')}
                      className={`min-h-[42px] py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        status === 'Confirmed'
                          ? 'bg-[#0e7a5f] text-white border-[#0e7a5f]'
                          : 'bg-[#faf6f4] text-[#5c5054] border-[#e8dfe0]'
                      }`}
                    >
                      Attending Happily
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus('Declined')}
                      className={`min-h-[42px] py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        status === 'Declined'
                          ? 'bg-[#6d1220] text-white border-[#6d1220]'
                          : 'bg-[#faf6f4] text-[#5c5054] border-[#e8dfe0]'
                      }`}
                    >
                      Unable to Attend
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block sm:col-span-2">
                      <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                        Your Name / Family Name *
                      </span>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Tariq & Uzma Family"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                        Seats
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        disabled={status === 'Declined'}
                        value={seats}
                        onChange={(e) => setSeats(Math.max(1, Number(e.target.value)))}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#faf6f4] border border-[#e8dfe0] rounded-xl tabular-nums disabled:opacity-50"
                      />
                    </label>
                  </div>

                  {status === 'Confirmed' && (
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                        Meal / Dietary Preference
                      </span>
                      <select
                        value={dietary}
                        onChange={(e) => setDietary(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                      >
                        <option value="Standard Halal">Standard Halal</option>
                        <option value="Pure Vegetarian">Pure Vegetarian</option>
                        <option value="Jain Vegetarian">Jain Vegetarian</option>
                        <option value="Nut-Free">Nut-Free</option>
                        <option value="Gluten-Free">Gluten-Free</option>
                      </select>
                    </label>
                  )}

                  {errorMsg && (
                    <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-3.5 py-2">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="gt-shimmer-btn gt-tactile w-full min-h-[48px] px-6 py-3 rounded-xl bg-maroon-gradient text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 gt-shadow-card"
                  >
                    <Users className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                    <span>{submitting ? 'Confirming RSVP...' : 'Submit Instant RSVP'}</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white border border-[#0e7a5f]/35 rounded-3xl p-5 sm:p-6 gt-shadow-card space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-[#ecfdf5] text-[#0e7a5f] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0e7a5f]">
                    RSVP Recorded Live on Host Ledger
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-[#1e1719] mt-1">
                    {confirmedGuest.status === 'Confirmed'
                      ? `Thank You, ${confirmedGuest.name}!`
                      : `Response Logged for ${confirmedGuest.name}`}
                  </h2>
                  <p className="text-xs text-[#5c5054] mt-1">
                    {confirmedGuest.status === 'Confirmed'
                      ? `${confirmedGuest.seats} ${confirmedGuest.seats === 1 ? 'seat' : 'seats'} reserved · ${confirmedGuest.dietary}`
                      : 'We appreciate you letting the hosts know.'}
                  </p>
                </div>

                {confirmedGuest.status === 'Confirmed' && (
                  <div className="rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] p-4 flex flex-col items-center space-y-2.5">
                    <EventQrMatrix
                      value={`https://gettogether.appsnation.net/e/${eventCode}?chk=${passCodeLabel}`}
                      size={140}
                    />
                    <div className="font-mono text-sm font-bold text-[#6d1220]">{passCodeLabel}</div>
                    <button
                      type="button"
                      onClick={() => void handleDownloadGatePass()}
                      className="gt-tactile px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
                      <span>Download Personal Gate Pass</span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmedGuest(null)}
                    className="text-xs font-bold text-[#6d1220] hover:underline cursor-pointer"
                  >
                    Update Guest Response
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0e7a5f] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save Pass in GetTogether App</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
