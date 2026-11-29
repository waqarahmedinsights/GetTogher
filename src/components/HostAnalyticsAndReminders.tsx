import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Bell,
  BellRing,
  Check,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppEventRecord, AppGuestRecord, BudgetItemRecord } from '../types/appWorkspace';
import { triggerHaptic } from '../utils/haptics';
import {
  fireServiceWorkerNotification,
  getNotificationPermissionState,
  loadScheduledAlerts,
  requestNotificationPermission,
  saveScheduledAlerts,
  scheduleAlertDelay,
  ScheduledMilestoneAlert,
} from '../utils/localNotifications';

interface HostAnalyticsAndRemindersProps {
  activeEvent: AppEventRecord;
  guests: AppGuestRecord[];
  budgets: BudgetItemRecord[];
}

interface AiChaserDraft {
  id: string;
  name: string;
  groupTag: string;
  message: string;
}

const CHART_COLORS = ['#6d1220', '#c19a4b', '#0e7a5f', '#4338ca', '#b45309'];

export function HostAnalyticsAndReminders({
  activeEvent,
  guests,
  budgets,
}: HostAnalyticsAndRemindersProps) {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermissionState()
  );
  const [alerts, setAlerts] = useState<ScheduledMilestoneAlert[]>(() => loadScheduledAlerts());
  const [alertTitle, setAlertTitle] = useState('Walima Seating & Valet Final Check');
  const [alertBody, setAlertBody] = useState('Verify reception gate pins and floral runner setup');
  const [alertDelayMinutes, setAlertDelayMinutes] = useState<number>(1);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [chaserDrafts, setChaserDrafts] = useState<AiChaserDraft[]>([]);
  const [chaserLoading, setChaserLoading] = useState(false);
  const [chaserError, setChaserError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Register timers for un-fired alerts
  useEffect(() => {
    const timers: number[] = [];
    alerts
      .filter((a) => !a.fired)
      .forEach((a) => {
        const id = scheduleAlertDelay(a, (firedId) => {
          setAlerts((prev) =>
            prev.map((item) => (item.id === firedId ? { ...item, fired: true } : item))
          );
        });
        if (id !== null) timers.push(id);
      });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [alerts]);

  const eventGuests = useMemo(
    () => guests.filter((g) => g.eventCode === activeEvent.eventCode),
    [guests, activeEvent.eventCode]
  );

  const eventBudgets = useMemo(
    () => budgets.filter((b) => b.eventId === activeEvent.id),
    [budgets, activeEvent.id]
  );

  const confirmedSeats = useMemo(
    () =>
      eventGuests
        .filter((g) => g.status === 'Confirmed')
        .reduce((acc, g) => acc + g.seats, 0) + activeEvent.confirmedGuests,
    [eventGuests, activeEvent.confirmedGuests]
  );

  const pendingSeats = useMemo(
    () =>
      eventGuests
        .filter((g) => g.status === 'Pending')
        .reduce((acc, g) => acc + g.seats, 0) + activeEvent.pendingGuests,
    [eventGuests, activeEvent.pendingGuests]
  );

  const rsvpTimelineData = useMemo(() => {
    const base = Math.max(12, Math.round(confirmedSeats * 0.15));
    return [
      { day: 'Week 1', confirmed: base, invites: base * 4 },
      { day: 'Week 2', confirmed: Math.round(confirmedSeats * 0.35), invites: base * 6 },
      { day: 'Week 3', confirmed: Math.round(confirmedSeats * 0.62), invites: base * 7 },
      { day: 'Week 4', confirmed: Math.round(confirmedSeats * 0.84), invites: base * 8 },
      { day: 'Today', confirmed: confirmedSeats, invites: confirmedSeats + pendingSeats },
    ];
  }, [confirmedSeats, pendingSeats]);

  const groupDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    eventGuests.forEach((g) => {
      const label = g.groupTag || g.familySide || 'General';
      counts.set(label, (counts.get(label) || 0) + g.seats);
    });
    if (counts.size === 0) {
      counts.set('Bride Family', 45);
      counts.set('Groom Family', 40);
      counts.set('Friend Circle', 25);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [eventGuests]);

  const budgetChartData = useMemo(() => {
    if (eventBudgets.length === 0) {
      return [
        { category: 'Venue', estimated: 450, paid: 250 },
        { category: 'Catering', estimated: 320, paid: 120 },
        { category: 'Cinema', estimated: 180, paid: 180 },
      ];
    }
    return eventBudgets.map((b) => ({
      category: b.category.split(' ')[0],
      estimated: Math.round(b.estimatedPkr / 1000),
      paid: Math.round(b.paidPkr / 1000),
    }));
  }, [eventBudgets]);

  const totalEst = eventBudgets.reduce((s, b) => s + b.estimatedPkr, 0);
  const totalPaid = eventBudgets.reduce((s, b) => s + b.paidPkr, 0);

  const handleEnableNotifications = async () => {
    triggerHaptic('medium');
    const perm = await requestNotificationPermission();
    setPermission(perm);
    if (perm === 'granted') {
      const ok = await fireServiceWorkerNotification(
        'GetTogether Host Alerts Active',
        `You will receive milestone alerts for ${activeEvent.couple}.`
      );
      setStatusNote(
        ok
          ? 'Browser notifications enabled and test alert dispatched via Service Worker.'
          : 'Notification permission granted.'
      );
    } else {
      setStatusNote('Notifications are blocked or unsupported in this browser window.');
    }
  };

  const handleScheduleAlert = async () => {
    if (!alertTitle.trim()) return;
    triggerHaptic('success');
    const perm = await requestNotificationPermission();
    setPermission(perm);

    const delayMs = Math.max(5000, Math.round(alertDelayMinutes * 60 * 1000));
    const entry: ScheduledMilestoneAlert = {
      id: `rem-${Date.now()}`,
      eventId: activeEvent.id,
      eventTitle: activeEvent.title,
      title: alertTitle.trim(),
      body: alertBody.trim() || 'Upcoming event milestone reminder',
      scheduledAtIso: new Date(Date.now() + delayMs).toISOString(),
      fired: false,
    };
    const next = [entry, ...alerts];
    setAlerts(next);
    saveScheduledAlerts(next);
    setStatusNote(
      `Scheduled push reminder "${entry.title}" in ${alertDelayMinutes < 1 ? `${Math.round(alertDelayMinutes * 60)} seconds` : `${alertDelayMinutes} minute(s)`}.`
    );
  };

  const handleFireInstantPush = async () => {
    triggerHaptic('success');
    const ok = await fireServiceWorkerNotification(
      alertTitle.trim() || `${activeEvent.couple} Milestone`,
      alertBody.trim() || `Code ${activeEvent.eventCode} · ${activeEvent.venue}`
    );
    setStatusNote(
      ok
        ? 'Instant Service Worker push alert dispatched.'
        : 'Please allow browser notification permission first.'
    );
  };

  const handleRemoveAlert = (id: string) => {
    const next = alerts.filter((a) => a.id !== id);
    setAlerts(next);
    saveScheduledAlerts(next);
  };

  const handleGenerateAiChasers = async () => {
    triggerHaptic('medium');
    setChaserLoading(true);
    setChaserError(null);
    try {
      const res = await fetch('/api/ai/rsvp-chaser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: activeEvent.id,
          eventCode: activeEvent.eventCode,
        }),
      });
      const data = (await res.json()) as { drafts?: AiChaserDraft[]; error?: string };
      if (!res.ok) {
        setChaserError(data.error || 'Could not generate AI RSVP chaser messages.');
      } else {
        setChaserDrafts(data.drafts || []);
      }
    } catch {
      setChaserError('Network error while generating AI RSVP chasers.');
    } finally {
      setChaserLoading(false);
    }
  };

  const handleCopyDraft = (id: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
          <div className="text-xs font-semibold text-[#5c5054]">Confirmed Seats</div>
          <div className="font-serif text-2xl font-bold text-[#0e7a5f] tabular-nums mt-1">
            {confirmedSeats}
          </div>
          <div className="text-[11px] text-[#5c5054] mt-0.5">Live QR &amp; family RSVPs</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
          <div className="text-xs font-semibold text-[#5c5054]">Pending Seats</div>
          <div className="font-serif text-2xl font-bold text-[#6d1220] tabular-nums mt-1">
            {pendingSeats}
          </div>
          <div className="text-[11px] text-[#5c5054] mt-0.5">Ready for 48h follow-up</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
          <div className="text-xs font-semibold text-[#5c5054]">Paid / Allocated Budget</div>
          <div className="font-serif text-xl sm:text-2xl font-bold text-[#1e1719] tabular-nums mt-1">
            {totalEst > 0 ? `${Math.round((totalPaid / totalEst) * 100)}%` : '0%'}
          </div>
          <div className="text-[11px] text-[#5c5054] mt-0.5">
            PKR {totalPaid.toLocaleString()} / {totalEst.toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
          <div className="text-xs font-semibold text-[#5c5054]">Push Reminders</div>
          <div className="font-serif text-2xl font-bold text-[#1e1719] tabular-nums mt-1">
            {alerts.filter((a) => !a.fired).length}
          </div>
          <div className="text-[11px] text-[#5c5054] mt-0.5">
            SW Status: {permission === 'granted' ? 'Granted' : permission}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
          <h3 className="font-serif text-lg font-bold text-[#1e1719]">
            RSVP Confirmation Velocity
          </h3>
          <p className="text-xs text-[#5c5054] mb-4">
            Seat confirmations vs. total invited seats across outreach waves
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rsvpTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe6e8" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5c5054' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5c5054' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="invites"
                  stroke="#c19a4b"
                  fill="#f8efdb"
                  name="Total Invited"
                />
                <Area
                  type="monotone"
                  dataKey="confirmed"
                  stroke="#6d1220"
                  fill="#fdf0f3"
                  name="Confirmed Seats"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
          <h3 className="font-serif text-lg font-bold text-[#1e1719]">Smart Circle Breakdown</h3>
          <p className="text-xs text-[#5c5054] mb-4">
            Guest seats grouped by family, friends &amp; VIP affinity
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={groupDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {groupDistribution.map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Budget vs Paid Bar Chart */}
      <div className="p-5 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card">
        <h3 className="font-serif text-lg font-bold text-[#1e1719]">
          Budget Allocation vs. Paid Deposits (in PKR Thousands)
        </h3>
        <div className="h-56 w-full mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={budgetChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#efe6e8" />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#5c5054' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5c5054' }} />
              <Tooltip />
              <Bar dataKey="estimated" fill="#c19a4b" radius={[6, 6, 0, 0]} name="Estimated (K)" />
              <Bar dataKey="paid" fill="#6d1220" radius={[6, 6, 0, 0]} name="Paid (K)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Service Worker Local Push Reminder Scheduler & AI 48h RSVP Chaser */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Service Worker Local Push Notification Scheduler */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                <BellRing className="w-4 h-4 text-[#c19a4b]" />
                <span>Service Worker Local Push Alerts</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[#1e1719] mt-0.5">
                Milestone Notification Scheduler
              </h3>
            </div>
            <button
              type="button"
              onClick={() => void handleEnableNotifications()}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-bold text-[#6d1220] cursor-pointer"
            >
              {permission === 'granted' ? 'Send Test Push' : 'Enable Browser Alerts'}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#5c5054] mb-1">
                Milestone Title
              </label>
              <input
                type="text"
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e8dfe0] text-sm focus:outline-none focus:border-[#6d1220]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c5054] mb-1">
                Reminder Note
              </label>
              <input
                type="text"
                value={alertBody}
                onChange={(e) => setAlertBody(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e8dfe0] text-sm focus:outline-none focus:border-[#6d1220]"
              />
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <div className="flex-1 min-w-[140px]">
                <label className="block text-xs font-semibold text-[#5c5054] mb-1">
                  Deliver In
                </label>
                <select
                  value={alertDelayMinutes}
                  onChange={(e) => setAlertDelayMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#e8dfe0] bg-white text-sm focus:outline-none focus:border-[#6d1220]"
                >
                  <option value={0.15}>10 seconds (Instant Demo)</option>
                  <option value={1}>1 minute</option>
                  <option value={15}>15 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={1440}>24 hours</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => void handleScheduleAlert()}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-[#dcba6d]" />
                <span>Schedule Alert</span>
              </button>
              <button
                type="button"
                onClick={() => void handleFireInstantPush()}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-gold-gradient text-[#2b1904] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notify Now</span>
              </button>
            </div>
          </div>

          {statusNote && (
            <div className="p-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs text-[#6d1220] font-semibold">
              {statusNote}
            </div>
          )}

          <div className="space-y-2 max-h-52 overflow-y-auto no-scrollbar">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#1e1719] truncate">{a.title}</div>
                  <div className="text-[#5c5054] truncate">{a.body}</div>
                  <div className="text-[11px] text-[#6d1220] font-semibold mt-0.5">
                    {a.fired ? 'Delivered' : `Scheduled for ${new Date(a.scheduledAtIso).toLocaleTimeString()}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveAlert(a.id)}
                  aria-label="Remove scheduled reminder"
                  className="p-2 rounded-lg text-[#5c5054] hover:text-[#6d1220] hover:bg-white cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* AI-Driven 48h Pending RSVP Chaser Concierge */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                <Sparkles className="w-4 h-4 text-[#c19a4b]" />
                <span>AI Guest Concierge</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[#1e1719] mt-0.5">
                48-Hour Smart RSVP Chaser Drafts
              </h3>
            </div>
            <button
              type="button"
              disabled={chaserLoading}
              onClick={() => void handleGenerateAiChasers()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {chaserLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5 text-[#dcba6d]" />
              )}
              <span>{chaserLoading ? 'Drafting...' : 'Draft AI Chasers'}</span>
            </button>
          </div>

          <p className="text-xs text-[#5c5054]">
            Generates culturally tailored WhatsApp follow-ups for pending guests using your event tradition and timing.
          </p>

          {chaserError && (
            <div className="p-3 rounded-xl bg-[#fdf0f3] border border-[#e8dfe0] text-xs text-[#6d1220] font-semibold">
              {chaserError}
            </div>
          )}

          <div className="space-y-2.5 max-h-64 overflow-y-auto no-scrollbar">
            {chaserDrafts.length === 0 && !chaserError && (
              <div className="p-4 rounded-xl bg-[#faf6f4] border border-dashed border-[#e8dfe0] text-xs text-[#5c5054]">
                Click &ldquo;Draft AI Chasers&rdquo; above to generate personalized WhatsApp messages for pending guests on {activeEvent.eventCode}.
              </div>
            )}
            {chaserDrafts.map((d) => (
              <div
                key={d.id}
                className="p-3.5 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-[#1e1719]">{d.name}</span>
                  <span className="px-2 py-0.5 rounded bg-white border border-[#e8dfe0] text-[10px] font-bold text-[#6d1220]">
                    {d.groupTag}
                  </span>
                </div>
                <p className="text-xs text-[#5c5054] leading-relaxed">{d.message}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyDraft(d.id, d.message)}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-[#e8dfe0] text-[11px] font-bold text-[#1e1719] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === d.id ? (
                      <Check className="w-3.5 h-3.5 text-[#0e7a5f]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === d.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(d.message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-[#0e7a5f] text-white text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
