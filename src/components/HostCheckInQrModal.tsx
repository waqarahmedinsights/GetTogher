import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  QrCode,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AppEventRecord, AppGuestRecord } from '../types/appWorkspace';
import {
  buildGuestCheckInCode,
  EventQrMatrix,
  exportCheckInPassPng,
  generateScannableQrDataUrl,
} from './EventQrMatrix';

interface HostCheckInQrModalProps {
  open: boolean;
  event: AppEventRecord;
  guests: AppGuestRecord[];
  initialGuestId?: string | null;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function HostCheckInQrModal({
  open,
  event,
  guests,
  initialGuestId = null,
  onClose,
  onToast,
}: HostCheckInQrModalProps) {
  const [selectedScope, setSelectedScope] = useState<'event' | string>(
    initialGuestId || 'event'
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedScope(initialGuestId || 'event');
    }
  }, [open, initialGuestId]);

  if (!open) return null;

  const activeGuest =
    selectedScope === 'event'
      ? null
      : guests.find((g) => g.id === selectedScope) ?? null;

  const uniqueCheckInCode = activeGuest
    ? activeGuest.checkInCode || buildGuestCheckInCode(event.eventCode, activeGuest.id)
    : event.eventCode;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://gettogether.appsnation.net';

  const qrPayloadUrl = activeGuest
    ? `${origin}/e/${event.eventCode}?guest=${encodeURIComponent(
        activeGuest.id
      )}&checkin=${encodeURIComponent(uniqueCheckInCode)}`
    : `${origin}/e/${event.eventCode}`;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(uniqueCheckInCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
    onToast(`Copied check-in code ${uniqueCheckInCode}.`);
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(qrPayloadUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
    onToast(
      activeGuest
        ? `Copied unique check-in link for ${activeGuest.name}.`
        : `Copied event check-in link for ${event.couple}.`
    );
  };

  const handleDownloadRawQr = async () => {
    setExportBusy(true);
    try {
      const dataUrl = await generateScannableQrDataUrl(qrPayloadUrl, '#4a0c16', '#ffffff');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${uniqueCheckInCode.toLowerCase()}-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      onToast(`Exported QR image (${uniqueCheckInCode.toLowerCase()}-qr.png).`);
    } catch {
      onToast('Unable to export QR image.');
    } finally {
      setExportBusy(false);
    }
  };

  const handleDownloadPassCard = async () => {
    setExportBusy(true);
    try {
      await exportCheckInPassPng({
        qrValue: qrPayloadUrl,
        eyebrow: activeGuest ? 'Individual Guest Entry Pass' : 'Official Event Check-In Pass',
        heading: activeGuest ? activeGuest.name : event.couple,
        subheading: `${event.title} · ${event.venue}`,
        checkInCode: uniqueCheckInCode,
        metaLine: activeGuest
          ? `${activeGuest.seats} Seats · ${activeGuest.tableNumber} · ${activeGuest.status}`
          : `${event.date} · ${event.city}`,
        footerLine: 'Present this QR code at reception desk for instant check-in',
        filename: `${uniqueCheckInCode.toLowerCase()}-checkin-pass.png`,
      });
      onToast(
        activeGuest
          ? `Exported check-in pass card for ${activeGuest.name}.`
          : `Exported event check-in pass for ${event.couple}.`
      );
    } catch {
      onToast('Unable to generate check-in pass PNG.');
    } finally {
      setExportBusy(false);
    }
  };

  const handleExportAllGuestsCsv = () => {
    const header = [
      'Event Code',
      'Event Title',
      'Guest Name',
      'Unique Check-In Code',
      'Seats',
      'Table',
      'RSVP Status',
      'Check-In QR Link',
    ];
    const rows = guests.map((g) => {
      const gCode = g.checkInCode || buildGuestCheckInCode(event.eventCode, g.id);
      const gUrl = `${origin}/e/${event.eventCode}?guest=${encodeURIComponent(
        g.id
      )}&checkin=${encodeURIComponent(gCode)}`;
      return [
        event.eventCode,
        event.couple,
        g.name,
        gCode,
        String(g.seats),
        g.tableNumber,
        g.status,
        gUrl,
      ]
        .map((cell) => `"${cell.replace(/"/g, '""')}"`)
        .join(',');
    });

    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.eventCode.toLowerCase()}-guest-checkin-codes.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast(`Exported ${guests.length} unique guest check-in codes (CSV).`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export Event or Individual Guest Check-In QR Code"
    >
      <div className="w-full max-w-2xl bg-white border border-[#e8dfe0] rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-[#4a0c16] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#dcba6d]/20 border border-[#dcba6d]/40 flex items-center justify-center text-[#dcba6d] shrink-0">
              <QrCode className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif text-lg font-bold leading-tight truncate">
                Check-In QR Code Generator
              </h2>
              <p className="text-[11px] text-[#ecd9e0] truncate">
                Export unique QR check-in passes for {event.couple} or individual guests
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR exporter"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* Scope Selector: Event Master vs Individual Guest */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#5c5054]">
              Select Check-In Target (Event or Individual Guest)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setSelectedScope('event')}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
                  selectedScope === 'event'
                    ? 'bg-[#6d1220] text-white border-[#6d1220]'
                    : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0] hover:border-[#6d1220]'
                }`}
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Event Master ({event.eventCode})</span>
              </button>

              <select
                value={selectedScope === 'event' ? '' : selectedScope}
                onChange={(e) => setSelectedScope(e.target.value || 'event')}
                aria-label="Select individual guest for unique check-in QR"
                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#faf6f4] border border-[#e8dfe0] text-[#1e1719] focus:outline-none focus:border-[#6d1220]"
              >
                <option value="">Choose an individual guest party ({guests.length})...</option>
                {guests.map((g) => {
                  const code = g.checkInCode || buildGuestCheckInCode(event.eventCode, g.id);
                  return (
                    <option key={g.id} value={g.id}>
                      {g.name} · {code} ({g.seats} seats · {g.tableNumber})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Preview Pass Card */}
          <div className="rounded-2xl bg-[#4a0c16] text-white p-5 sm:p-6 border border-[#dcba6d]/40 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 flex flex-col items-center justify-center">
              <EventQrMatrix value={qrPayloadUrl} size={156} darkColor="#4a0c16" />
            </div>

            <div className="sm:col-span-7 space-y-3 text-left">
              <div className="text-[11px] font-semibold text-[#dcba6d]">
                {activeGuest ? 'Individual Guest Check-In Pass' : 'Event Master Check-In Pass'}
              </div>

              <div>
                <div className="font-serif text-2xl font-bold leading-snug">
                  {activeGuest ? activeGuest.name : event.couple}
                </div>
                <div className="text-xs text-[#ecd9e0] mt-0.5">
                  {event.title} &middot; {event.venue}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#ecd9e0] tabular-nums">
                {activeGuest ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-semibold text-white">
                      <UserCheck className="w-3.5 h-3.5 text-[#dcba6d]" />
                      {activeGuest.seats} Seats
                    </span>
                    <span>&middot;</span>
                    <span>Table {activeGuest.tableNumber}</span>
                    <span>&middot;</span>
                    <span>{activeGuest.status}</span>
                  </>
                ) : (
                  <>
                    <span>{event.date}</span>
                    <span>&middot;</span>
                    <span>{guests.length} Guest Parties</span>
                  </>
                )}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-black/35 border border-[#dcba6d]/50 font-mono text-sm font-bold text-[#dcba6d] tracking-wide">
                  {uniqueCheckInCode}
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-[#dcba6d]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#dcba6d]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Export Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={exportBusy}
              onClick={() => void handleDownloadPassCard()}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer hover:brightness-110 disabled:opacity-60"
            >
              <Download className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
              <span>Export Pass Card (PNG)</span>
            </button>

            <button
              type="button"
              disabled={exportBusy}
              onClick={() => void handleDownloadRawQr()}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#1e1719] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <QrCode className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
              <span>Export QR Only (PNG)</span>
            </button>

            <button
              type="button"
              onClick={handleExportAllGuestsCsv}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#ecfdf5] border border-[#0e7a5f]/30 hover:border-[#0e7a5f] text-[#0e7a5f] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>All Guest Codes (CSV)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
