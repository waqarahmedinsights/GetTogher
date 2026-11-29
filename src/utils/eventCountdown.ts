import { useEffect, useState } from 'react';
import { AppEventRecord } from '../types/appWorkspace';

export interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isPast: boolean;
  isToday: boolean;
  targetDate: Date;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

export function parseEventTargetDate(rawDate: string): Date {
  const fallback = new Date(Date.now() + 18 * 86400_000 + 9 * 3600_000);
  if (!rawDate) return fallback;

  // ISO format YYYY-MM-DD
  const isoMatch = rawDate.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const dt = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 19, 30, 0);
    if (!Number.isNaN(dt.getTime())) return dt;
  }

  // Matches "28 November 2026" or "15 Dec 2026"
  const textMatch = rawDate.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (textMatch) {
    const day = Number(textMatch[1]);
    const month = MONTH_MAP[textMatch[2].toLowerCase()];
    const year = Number(textMatch[3]);
    if (month !== undefined) {
      let hour = 19;
      let minute = 30;
      const timeMatch = rawDate.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (timeMatch) {
        hour = Number(timeMatch[1]);
        minute = Number(timeMatch[2]);
        const meridiem = timeMatch[3]?.toUpperCase();
        if (meridiem === 'PM' && hour < 12) hour += 12;
        if (meridiem === 'AM' && hour === 12) hour = 0;
      }
      const dt = new Date(year, month, day, hour, minute, 0);
      if (!Number.isNaN(dt.getTime())) return dt;
    }
  }

  const parsed = new Date(rawDate);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export function computeCountdown(rawDate: string, nowMs: number): CountdownParts {
  const targetDate = parseEventTargetDate(rawDate);
  const diff = targetDate.getTime() - nowMs;

  if (diff <= 0) {
    const sameDay = Math.abs(diff) < 86400_000;
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isPast: !sameDay,
      isToday: sameDay,
      targetDate,
    };
  }

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isPast: false,
    isToday: days === 0,
    targetDate,
  };
}

export function useEventCountdown(rawDate: string): CountdownParts {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return computeCountdown(rawDate, nowMs);
}

function formatIcsUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

export function downloadEventCalendarIcs(ev: AppEventRecord): void {
  const start = parseEventTargetDate(ev.date);
  const end = new Date(start.getTime() + 4 * 3600_000);
  const safeText = (s: string) => s.replace(/[\r\n,;]/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GetTogether//Celebration Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${ev.eventCode}@gettogether`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${safeText(`${ev.couple} — ${ev.eventTypeLabel}`)}`,
    `LOCATION:${safeText(`${ev.venue}, ${ev.city}`)}`,
    `DESCRIPTION:${safeText(`${ev.wording} Invite Code: ${ev.eventCode}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.eventCode.toLowerCase()}-invitation.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
