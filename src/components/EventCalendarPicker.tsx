import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { AppEventRecord } from '../types/appWorkspace';

interface EventCalendarPickerProps {
  value: string;
  onChange: (formattedDateTime: string) => void;
  venueName?: string;
  existingEvents?: AppEventRecord[];
  editingEventId?: string;
}

type DayAvailabilityStatus = 'available' | 'limited' | 'booked';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TIME_SLOTS = [
  { label: 'Lunch', time: '1:30 PM' },
  { label: 'Afternoon', time: '4:00 PM' },
  { label: 'Evening', time: '6:30 PM' },
  { label: 'Dinner', time: '7:30 PM' },
  { label: 'Late Night', time: '9:00 PM' },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDateKey(year: number, monthIdx: number, day: number): string {
  return `${year}-${pad2(monthIdx + 1)}-${pad2(day)}`;
}

function parseInitialDateAndTime(raw: string): {
  year: number;
  month: number;
  day: number;
  time: string;
} {
  const defaultResult = { year: 2026, month: 11, day: 26, time: '7:30 PM' };
  if (!raw) return defaultResult;

  // Try matching time token (e.g., 7:30 PM or 1:30 PM)
  const timeMatch = raw.match(/\b(\d{1,2}:\d{2}\s*(?:AM|PM))\b/i);
  const extractedTime = timeMatch ? timeMatch[1].toUpperCase() : '7:30 PM';

  // Try matching "<DayNum> <MonthName> <OptionalYear>"
  const monthPattern = MONTH_NAMES.join('|');
  const dmRegex = new RegExp(`(\\d{1,2})\\s+(${monthPattern})(?:\\s+(\\d{4}))?`, 'i');
  const dmMatch = raw.match(dmRegex);
  if (dmMatch) {
    const d = Number(dmMatch[1]);
    const mIdx = MONTH_NAMES.findIndex((m) => m.toLowerCase() === dmMatch[2].toLowerCase());
    const y = dmMatch[3] ? Number(dmMatch[3]) : 2026;
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      return { year: y, month: mIdx, day: d, time: extractedTime };
    }
  }

  // Try Date.parse fallback
  const parsed = Date.parse(raw);
  if (!Number.isNaN(parsed)) {
    const dt = new Date(parsed);
    return {
      year: dt.getFullYear(),
      month: dt.getMonth(),
      day: dt.getDate(),
      time: extractedTime,
    };
  }

  return defaultResult;
}

function formatEditorialDate(year: number, monthIdx: number, day: number, timeStr: string): string {
  const dt = new Date(year, monthIdx, day);
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'long' });
  const monthName = MONTH_NAMES[monthIdx] ?? 'December';
  return `${weekday} · ${day} ${monthName} ${year} · ${timeStr}`;
}

export function EventCalendarPicker({
  value,
  onChange,
  venueName = '',
  existingEvents = [],
  editingEventId,
}: EventCalendarPickerProps) {
  const initial = useMemo(() => parseInitialDateAndTime(value), [value]);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const [selectedDayKey, setSelectedDayKey] = useState(
    toIsoDateKey(initial.year, initial.month, initial.day)
  );
  const [selectedTime, setSelectedTime] = useState(initial.time);
  const [calendarOpen, setCalendarOpen] = useState(true);

  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  // Map existing events onto YYYY-MM-DD keys to power real conflict awareness
  const eventBookingsByDate = useMemo(() => {
    const map = new Map<string, { eventTitle: string; venue: string }[]>();
    existingEvents.forEach((ev) => {
      if (editingEventId && ev.id === editingEventId) return;
      const parsed = parseInitialDateAndTime(ev.date);
      const key = toIsoDateKey(parsed.year, parsed.month, parsed.day);
      const list = map.get(key) ?? [];
      list.push({ eventTitle: ev.couple || ev.title, venue: ev.venue });
      map.set(key, list);
    });
    return map;
  }, [existingEvents, editingEventId]);

  const getDayStatus = (
    year: number,
    monthIdx: number,
    day: number
  ): { status: DayAvailabilityStatus; note: string } => {
    const key = toIsoDateKey(year, monthIdx, day);
    const dt = new Date(year, monthIdx, day);
    const weekday = dt.getDay(); // 0=Sun, 5=Fri, 6=Sat
    const existingOnDate = eventBookingsByDate.get(key) ?? [];

    // Direct venue conflict with user's existing events
    const sameVenueConflict = existingOnDate.find(
      (b) => venueName && b.venue.toLowerCase().includes(venueName.toLowerCase())
    );
    if (sameVenueConflict) {
      return {
        status: 'booked',
        note: `Venue reserved for "${sameVenueConflict.eventTitle}" on this date`,
      };
    }

    // Deterministic high-season marquee peak dates (matches realistic wedding calendar)
    const hashSeed = (year * 31 + (monthIdx + 1) * 17 + day * 13) % 19;
    if (hashSeed === 3 || hashSeed === 11) {
      return {
        status: 'booked',
        note: 'High-demand marquee date — prime evening slots nearly full',
      };
    }

    if (existingOnDate.length > 0 || weekday === 5 || weekday === 6 || weekday === 0) {
      return {
        status: 'limited',
        note:
          existingOnDate.length > 0
            ? `${existingOnDate.length} other celebration scheduled · Limited hall slots`
            : 'Popular weekend wedding date · Book early for best slots',
      };
    }

    return {
      status: 'available',
      note: 'Open celebration date — full marquee & vendor availability',
    };
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const handleSelectDay = (day: number) => {
    const key = toIsoDateKey(viewYear, viewMonth, day);
    setSelectedDayKey(key);
    onChange(formatEditorialDate(viewYear, viewMonth, day, selectedTime));
  };

  const handleSelectTime = (timeStr: string) => {
    setSelectedTime(timeStr);
    const [y, m, d] = selectedDayKey.split('-').map(Number);
    if (y && m && d) {
      onChange(formatEditorialDate(y, m - 1, d, timeStr));
    }
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const [selY, selM, selD] = selectedDayKey.split('-').map(Number);
  const selectedAvailability = useMemo(() => {
    if (!selY || !selM || !selD) {
      return { status: 'available' as DayAvailabilityStatus, note: 'Open celebration date' };
    }
    return getDayStatus(selY, selM - 1, selD);
  }, [selY, selM, selD, venueName, eventBookingsByDate]);

  return (
    <div className="rounded-2xl border border-[#e9e1e2] bg-[#fdfbfa] p-3.5 sm:p-4 space-y-3">
      {/* Header Bar with Expand/Collapse & Current Date Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#6d1220] text-[#dcba6d] flex items-center justify-center shrink-0">
            <CalendarIcon className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#6d1220]">
              Celebration Date &amp; Availability Calendar
            </div>
            <div className="text-[11px] text-[#211a1c] font-semibold truncate">{value}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCalendarOpen((p) => !p)}
          className="px-3 py-1 rounded-full border border-[#6d1220]/30 bg-white text-[11px] font-bold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer shrink-0"
        >
          {calendarOpen ? 'Hide Calendar' : 'Change Date'}
        </button>
      </div>

      {/* Live Availability Feedback Banner */}
      <div
        className={`rounded-xl px-3 py-2 border text-[11px] font-semibold flex items-center justify-between gap-2 ${
          selectedAvailability.status === 'available'
            ? 'bg-[#ecfdf5] border-[#0e7a5f]/30 text-[#0e7a5f]'
            : selectedAvailability.status === 'limited'
            ? 'bg-[#fffbeb] border-[#c19a4b]/50 text-[#926b14]'
            : 'bg-[#fef2f2] border-[#b91c1c]/35 text-[#b91c1c]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedAvailability.status === 'available' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : selectedAvailability.status === 'limited' ? (
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">{selectedAvailability.note}</span>
        </div>

        <span className="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold uppercase shrink-0">
          {selectedAvailability.status === 'available'
            ? 'Available'
            : selectedAvailability.status === 'limited'
            ? 'Peak Date'
            : 'Limited / Busy'}
        </span>
      </div>

      {calendarOpen && (
        <div className="bg-white border border-[#e9e1e2] rounded-2xl p-3 sm:p-3.5 space-y-3">
          {/* Month Switcher + Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="w-8 h-8 rounded-lg border border-[#e9e1e2] bg-[#faf6f4] hover:border-[#6d1220] flex items-center justify-center text-[#6d1220] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="font-serif text-sm sm:text-base font-bold text-[#211a1c] min-w-[130px] text-center">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </div>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="w-8 h-8 rounded-lg border border-[#e9e1e2] bg-[#faf6f4] hover:border-[#6d1220] flex items-center justify-center text-[#6d1220] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Availability Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold text-[#5e5257]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#0e7a5f]" />
                <span>Available</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#c19a4b]" />
                <span>Peak Weekend</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#dc2626]" />
                <span>Busy</span>
              </span>
            </div>
          </div>

          {/* 7-Column Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-1 text-[10px] font-bold uppercase tracking-wider text-[#8a7c80]"
              >
                {wd}
              </div>
            ))}

            {Array.from({ length: firstDayOffset }).map((_, emptyIdx) => (
              <div key={`empty-${emptyIdx}`} className="h-10" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const isoKey = toIsoDateKey(viewYear, viewMonth, day);
              const cellTime = new Date(viewYear, viewMonth, day).getTime();
              const isPast = cellTime < todayMidnight;
              const isSelected = selectedDayKey === isoKey;
              const { status } = getDayStatus(viewYear, viewMonth, day);

              const dotColor =
                status === 'available'
                  ? 'bg-[#0e7a5f]'
                  : status === 'limited'
                  ? 'bg-[#c19a4b]'
                  : 'bg-[#dc2626]';

              return (
                <button
                  key={isoKey}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleSelectDay(day)}
                  aria-label={`${day} ${MONTH_NAMES[viewMonth]} ${viewYear} — ${status}`}
                  className={`h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-all border ${
                    isPast
                      ? 'border-transparent text-[#c8bec0] cursor-not-allowed bg-[#faf7f8]'
                      : isSelected
                      ? 'bg-[#6d1220] text-white border-[#dcba6d] shadow-xs cursor-pointer'
                      : status === 'booked'
                      ? 'bg-[#fef2f2]/75 text-[#7f1d1d] border-[#fecaca] hover:border-[#dc2626] cursor-pointer'
                      : status === 'limited'
                      ? 'bg-[#fffbeb]/80 text-[#78350f] border-[#fde68a] hover:border-[#c19a4b] cursor-pointer'
                      : 'bg-[#fdfbfa] text-[#211a1c] border-[#e9e1e2] hover:border-[#0e7a5f] hover:bg-[#ecfdf5]/50 cursor-pointer'
                  }`}
                >
                  <span className="leading-none tabular-nums">{day}</span>
                  {!isPast && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-[#dcba6d]' : dotColor
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Ceremony Time Slot Pills */}
          <div className="pt-2 border-t border-[#f0e8ea] space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#5e5257]">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                <span>Ceremony Start Time</span>
              </span>
              <span className="font-mono text-[#6d1220] font-bold">{selectedTime}</span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {TIME_SLOTS.map((slot) => {
                const active = selectedTime === slot.time;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => handleSelectTime(slot.time)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#6d1220] text-white border-[#6d1220]'
                        : 'bg-[#faf6f4] text-[#211a1c] border-[#e9e1e2] hover:border-[#6d1220]'
                    }`}
                  >
                    {slot.label} &middot; {slot.time}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
