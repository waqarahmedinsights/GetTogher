import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  BellRing,
  CalendarPlus,
  Camera,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  Gift,
  Home,
  Link2,
  ListTodo,
  Loader2,
  Mail,
  MessageCircle,
  Monitor,
  Palette,
  Phone,
  Plus,
  Power,
  Printer,
  QrCode,
  Smartphone,
  Sparkles,
  Store,
  Trash2,
  Upload,
  User,
  UserCheck,
  Users,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import {
  AppEventRecord,
  AppStatePayload,
  GuestbookEntry,
  MoodboardPin,
  SmartGuestGroupTag,
} from '../types/appWorkspace';
import { downloadEventCalendarIcs, useEventCountdown } from '../utils/eventCountdown';
import { triggerHaptic } from '../utils/haptics';
import { AppEventCreatorModal } from './AppEventCreatorModal';
import { AppMobileAuthFlow } from './AppMobileAuthFlow';
import { DedicatedEventPage } from './DedicatedEventPage';
import { buildGuestCheckInCode, generateScannableQrDataUrl } from './EventQrMatrix';
import { GetTogetherAppIcon } from './GetTogetherLogo';
import { GuestCardScannerModal } from './GuestCardScannerModal';
import { HostAnalyticsAndReminders } from './HostAnalyticsAndReminders';
import { HostCheckInQrModal } from './HostCheckInQrModal';
import { HostGiftRegistryView } from './HostGiftRegistryView';
import { HostInteractiveSpaces } from './HostInteractiveSpaces';
import { MobileCardStudioView } from './MobileCardStudioView';
import { MobileGuestHubView } from './MobileGuestHubView';
import { MobileHomeHubView } from './MobileHomeHubView';
import { MobilePlanHubView, MobilePlanSubTab } from './MobilePlanHubView';
import { MobileProfileView } from './MobileProfileView';
import { PrintKeepsakeModal } from './PrintKeepsakeModal';
import { LoggedInUser } from './ShareLoginModal';
import { VendorDirectoryAndChat } from './VendorDirectoryAndChat';

export type AppWorkspaceRole = 'host' | 'guest' | 'provider' | 'admin';
type HostTab =
  | 'overview'
  | 'page'
  | 'analytics'
  | 'spaces'
  | 'budget'
  | 'todos'
  | 'vendors'
  | 'guests'
  | 'registry'
  | 'profile';
type MobileShellTab = 'home' | 'card' | 'plan' | 'profile';
type GuestMobileTab = 'home' | 'card' | 'profile';

interface AppWorkspaceViewProps {
  loggedInUser: LoggedInUser | null;
  initialRole?: AppWorkspaceRole;
  deepLinkedInviteCode?: string | null;
  onLoginSuccess: (user: LoggedInUser) => void;
  onLogout: () => void;
  onOpenVendorPortal: () => void;
  onOpenInstallInstructions: () => void;
}

export function AppWorkspaceView({
  loggedInUser,
  initialRole = 'host',
  deepLinkedInviteCode = null,
  onLoginSuccess,
  onLogout,
  onOpenVendorPortal,
  onOpenInstallInstructions,
}: AppWorkspaceViewProps) {
  // Single 1-Tap Switch between Host Management Mode and Guest Pass View
  const [workspaceMode, setWorkspaceMode] = useState<'host' | 'guest'>(() =>
    initialRole === 'guest' || deepLinkedInviteCode ? 'guest' : 'host'
  );
  const [activeTab, setActiveTab] = useState<HostTab>('overview');
  const [mobileShellTab, setMobileShellTab] = useState<MobileShellTab>('home');
  const [guestTab, setGuestTab] = useState<GuestMobileTab>(() =>
    deepLinkedInviteCode ? 'card' : 'home'
  );
  const [mobilePlanSubTab, setMobilePlanSubTab] = useState<MobilePlanSubTab>('budget');
  const [layoutMode, setLayoutMode] = useState<'desktop' | 'mobile'>('desktop');
  const [profileNameOverride, setProfileNameOverride] = useState<string | null>(null);
  const [isSmallViewport, setIsSmallViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [appState, setAppState] = useState<AppStatePayload | null>(null);
  const [selectedEventIdx, setSelectedEventIdx] = useState(0);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AppEventRecord | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsSmallViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Host Add Guest Form, Guest Circles & Check-In QR Modal
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestFamilySide, setNewGuestFamilySide] = useState<
    'Bride Side' | 'Groom Side' | 'Mutual Friends' | 'VIP Corporate'
  >('Bride Side');
  const [newGuestSeats, setNewGuestSeats] = useState(2);
  const [newGuestDietary, setNewGuestDietary] = useState('Standard Halal');
  const [guestGroupFilter, setGuestGroupFilter] = useState<SmartGuestGroupTag | 'All'>('All');
  const [guestStatusFilter, setGuestStatusFilter] = useState<'All' | 'Confirmed' | 'Pending' | 'Declined'>('All');
  const [guestDietaryFilter, setGuestDietaryFilter] = useState<string>('All');
  const [csvImporting, setCsvImporting] = useState(false);
  const [keepsakeModalOpen, setKeepsakeModalOpen] = useState(false);
  const [desktopGuestView, setDesktopGuestView] = useState<'passes' | 'profile'>('passes');
  const [checkInQrOpen, setCheckInQrOpen] = useState(false);
  const [checkInGuestId, setCheckInGuestId] = useState<string | null>(null);

  // Event-Wise Budget Add Form
  const [bdgCategory, setBdgCategory] = useState('Decor & Stage');
  const [bdgTitle, setBdgTitle] = useState('');
  const [bdgEst, setBdgEst] = useState(50000);
  const [bdgPaid, setBdgPaid] = useState(15000);

  // Event-Wise Todo Add Form
  const [todoTitle, setTodoTitle] = useState('');
  const [todoAssignee, setTodoAssignee] = useState('Family Lead');
  const [todoPriority, setTodoPriority] = useState<'High' | 'Normal'>('High');

  // Guest Saved Cards & QR / Link / Code Lookup State (never pre-loads unedited sample events)
  const [savedGuestCodes, setSavedGuestCodes] = useState<string[]>(() => {
    const initial = deepLinkedInviteCode ? [deepLinkedInviteCode.toUpperCase()] : [];
    if (typeof window === 'undefined') return initial;
    try {
      const stored = window.localStorage.getItem('gt_guest_saved_codes');
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return Array.from(
            new Set([
              ...(deepLinkedInviteCode ? [deepLinkedInviteCode.toUpperCase()] : []),
              ...parsed,
            ])
          );
        }
      }
    } catch {
      // ignore storage errors
    }
    return initial;
  });
  const [guestLookupCode, setGuestLookupCode] = useState(() =>
    deepLinkedInviteCode ? deepLinkedInviteCode.toUpperCase() : ''
  );
  const [quickAddInput, setQuickAddInput] = useState('');
  const [quickAddBusy, setQuickAddBusy] = useState(false);
  const [quickAddError, setQuickAddError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpSeats, setRsvpSeats] = useState(2);
  const [rsvpDietary, setRsvpDietary] = useState('Standard Halal');

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  useEffect(() => {
    if (initialRole === 'guest' || deepLinkedInviteCode) {
      setWorkspaceMode('guest');
    } else if (initialRole === 'host') {
      setWorkspaceMode('host');
    }
  }, [initialRole, deepLinkedInviteCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('gt_guest_saved_codes', JSON.stringify(savedGuestCodes));
    } catch {
      // ignore storage errors
    }
  }, [savedGuestCodes]);

  const loadState = useCallback(async () => {
    try {
      const res = await fetch('/api/app/state');
      if (res.ok) {
        const json = (await res.json()) as AppStatePayload;
        setAppState(json);
      }
    } catch {
      // Offline cache retains view
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  const toast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const resolveAndAddGuestCard = useCallback(
    async (rawInput: string): Promise<{ ok: boolean; message: string }> => {
      const trimmed = rawInput.trim();
      if (!trimmed) {
        return { ok: false, message: 'Enter an invite link, event code, or scan a QR pass.' };
      }
      try {
        const res = await fetch(`/api/app/events/lookup?q=${encodeURIComponent(trimmed)}`);
        const json = (await res.json()) as { event?: AppEventRecord; error?: string };
        if (!res.ok || !json.event) {
          return {
            ok: false,
            message: json.error || 'No invitation card matched that QR pass, link, or code.',
          };
        }
        const matched = json.event;
        setSavedGuestCodes((prev) => [
          matched.eventCode,
          ...prev.filter((c) => c.toLowerCase() !== matched.eventCode.toLowerCase()),
        ]);
        setGuestLookupCode(matched.eventCode);
        setWorkspaceMode('guest');
        await loadState();
        toast(`Added "${matched.couple}" (${matched.eventCode}) to your Guest Passes.`);
        return {
          ok: true,
          message: `Added ${matched.couple} (${matched.eventCode})!`,
        };
      } catch {
        return { ok: false, message: 'Network error verifying invite code. Please retry.' };
      }
    },
    [loadState]
  );

  useEffect(() => {
    if (deepLinkedInviteCode && loggedInUser) {
      void resolveAndAddGuestCard(deepLinkedInviteCode);
    }
  }, [deepLinkedInviteCode, loggedInUser, resolveAndAddGuestCard]);

  const handleQuickAddCardSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!quickAddInput.trim()) return;
    setQuickAddBusy(true);
    setQuickAddError(null);
    const result = await resolveAndAddGuestCard(quickAddInput);
    setQuickAddBusy(false);
    if (result.ok) {
      setQuickAddInput('');
    } else {
      setQuickAddError(result.message);
    }
  };

  const handleRemoveSavedCard = (codeToRemove: string) => {
    setSavedGuestCodes((prev) => {
      const next = prev.filter((c) => c.toLowerCase() !== codeToRemove.toLowerCase());
      if (next.length === 0) return prev;
      if (guestLookupCode.toLowerCase() === codeToRemove.toLowerCase()) {
        setGuestLookupCode(next[0]);
      }
      return next;
    });
  };

  const handleDownloadEventQr = async (ev: AppEventRecord) => {
    try {
      const inviteUrl = `${window.location.origin}/e/${ev.eventCode}`;
      const dataUrl = await generateScannableQrDataUrl(inviteUrl, '#4a0c16', '#ffffff');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `gettogether-${ev.eventCode}-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast(`Downloaded scannable QR card for ${ev.eventCode}.`);
    } catch {
      toast('Could not generate QR download.');
    }
  };

  const eventsList = appState?.events ?? [];
  const safeEventIdx = Math.min(selectedEventIdx, Math.max(0, eventsList.length - 1));
  const activeEvent: AppEventRecord | undefined = eventsList[safeEventIdx] ?? eventsList[0];

  const livePublishedEvents = eventsList.filter(
    (ev) => !ev.isSample && ev.status === 'published' && ev.isActive
  );

  const savedGuestEvents: AppEventRecord[] = savedGuestCodes
    .map((code) =>
      livePublishedEvents.find((ev) => ev.eventCode.toLowerCase() === code.toLowerCase())
    )
    .filter((ev): ev is AppEventRecord => Boolean(ev));

  const guestMatchedEvent: AppEventRecord | undefined =
    livePublishedEvents.find(
      (ev) => ev.eventCode.toLowerCase() === guestLookupCode.trim().toLowerCase()
    ) ?? savedGuestEvents[0];

  const activeCountdown = useEventCountdown(activeEvent?.date);
  const guestCountdown = useEventCountdown(guestMatchedEvent?.date);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      onOpenInstallInstructions();
    }
  };

  const handleQuickDemoSignIn = (mode: 'host' | 'guest', name: string, label: string) => {
    setWorkspaceMode(mode);
    setActiveTab('overview');
    setMobileShellTab('home');
    onLoginSuccess({ name, method: label });
  };

  const handlePatchEventFields = async (
    ev: AppEventRecord,
    patch: Partial<AppEventRecord>,
    successMsg: string
  ) => {
    const res = await fetch(`/api/app/events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadState();
      toast(successMsg);
    }
  };

  const handleSaveEvent = async (payload: Partial<AppEventRecord>, existingId?: string) => {
    if (existingId) {
      const res = await fetch(`/api/app/events/${existingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await loadState();
        toast(`Updated "${payload.title}" & refreshed Event Page.`);
      }
    } else {
      const res = await fetch('/api/app/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSelectedEventIdx(0);
        setWorkspaceMode('host');
        setActiveTab('page');
        setMobileShellTab('card');
        await loadState();
        toast(
          payload.status === 'draft'
            ? `Saved "${payload.title}" as Draft.`
            : `Created & Published "${payload.title}"!`
        );
      }
    }
  };

  const handleToggleEventActive = async (ev: AppEventRecord) => {
    if (ev.isSample) {
      setEditingEvent(ev);
      setCreatorOpen(true);
      toast('Add your own event info and save before enabling this event.');
      return;
    }
    const res = await fetch(`/api/app/events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !ev.isActive }),
    });
    if (res.ok) {
      await loadState();
      toast(`Event turned ${!ev.isActive ? 'ON (Live)' : 'OFF (Paused)'}.`);
    }
  };

  const handleToggleEventStatus = async (ev: AppEventRecord) => {
    if (ev.isSample) {
      setEditingEvent(ev);
      setCreatorOpen(true);
      toast('Add your own event info and save before publishing this event.');
      return;
    }
    const nextStatus = ev.status === 'draft' ? 'published' : 'draft';
    const res = await fetch(`/api/app/events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: nextStatus,
        isActive: nextStatus === 'published',
      }),
    });
    if (res.ok) {
      await loadState();
      toast(
        nextStatus === 'published'
          ? `"${ev.title}" is now Published Live!`
          : `"${ev.title}" moved to Drafts.`
      );
    }
  };

  const handleDeleteEvent = async (ev: AppEventRecord) => {
    const res = await fetch(`/api/app/events/${ev.id}`, { method: 'DELETE' });
    if (res.ok) {
      setSelectedEventIdx(0);
      await loadState();
      toast(`Deleted "${ev.couple}" from drafts.`);
    }
  };

  const handleSendVendorInquiry = async (
    vendor: { id: string; name: string },
    inquiryText: string
  ) => {
    const res = await fetch(`/api/app/chats/${vendor.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: inquiryText,
        eventTitle: activeEvent?.couple || 'My Celebration',
      }),
    });
    if (res.ok) {
      await loadState();
      toast(`Availability & quote request sent to ${vendor.name}.`);
      setMobileShellTab('plan');
      setMobilePlanSubTab('jobs');
      setActiveTab('vendors');
    }
  };

  const patchEventFields = async (
    ev: AppEventRecord,
    patch: Partial<AppEventRecord>,
    msg: string
  ) => {
    const res = await fetch(`/api/app/events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadState();
      toast(msg);
    }
  };

  const handleToggleOptionalModule = async (
    ev: AppEventRecord,
    key: 'dressCode' | 'mealPreference' | 'salami' | 'giftRegistry'
  ) => {
    const curr = ev.enabledOptions ?? {
      dressCode: false,
      mealPreference: false,
      salami: false,
      giftRegistry: false,
    };
    const nextOpts = { ...curr, [key]: !curr[key] };
    const res = await fetch(`/api/app/events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabledOptions: nextOpts }),
    });
    if (res.ok) {
      await loadState();
      toast(`Module ${key} is now ${nextOpts[key] ? 'ON' : 'OFF'}.`);
    }
  };

  const handleClaimGift = async (eventId: string, itemId: string) => {
    const res = await fetch(`/api/app/events/${eventId}/registry/${itemId}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestName: loggedInUser?.name || rsvpName || 'Invited Family' }),
    });
    if (res.ok) {
      await loadState();
      toast('Gift reserved on the registry!');
    }
  };

  const handleToggleFunctionEnabled = async (ev: AppEventRecord, fnId: string) => {
    const updatedFns = ev.functions.map((f) =>
      f.id === fnId ? { ...f, enabled: !f.enabled } : f
    );
    const res = await fetch(`/api/app/events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ functions: updatedFns }),
    });
    if (res.ok) {
      await loadState();
      toast('Combined ceremony window updated.');
    }
  };

  const handleAddBudget = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !bdgTitle.trim()) return;
    const res = await fetch(`/api/app/events/${activeEvent.id}/budget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: bdgCategory,
        title: bdgTitle.trim(),
        estimatedPkr: bdgEst,
        paidPkr: bdgPaid,
      }),
    });
    if (res.ok) {
      setBdgTitle('');
      await loadState();
      toast(`Added "${bdgTitle.trim()}" to ${activeEvent.couple} budget.`);
    }
  };

  const handleDeleteBudget = async (itemId: string) => {
    await fetch(`/api/app/budget/${itemId}`, { method: 'DELETE' });
    await loadState();
  };

  const handleAddTodo = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !todoTitle.trim()) return;
    const res = await fetch(`/api/app/events/${activeEvent.id}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: todoTitle.trim(),
        assignee: todoAssignee.trim() || 'Family Lead',
        priority: todoPriority,
      }),
    });
    if (res.ok) {
      setTodoTitle('');
      await loadState();
      toast('Task added to event checklist.');
    }
  };

  const handleToggleTodo = async (todoId: string) => {
    const res = await fetch(`/api/app/todos/${todoId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (res.ok) await loadState();
  };

  const handleDeleteTodo = async (todoId: string) => {
    await fetch(`/api/app/todos/${todoId}`, { method: 'DELETE' });
    await loadState();
  };

  const handleAddGuest = async (e: FormEvent) => {
    e.preventDefault();
    if (!newGuestName.trim() || !activeEvent) return;
    triggerHaptic('medium');
    const res = await fetch('/api/app/guests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventCode: activeEvent.eventCode,
        name: newGuestName.trim(),
        familySide: newGuestFamilySide,
        seats: newGuestSeats,
        dietary: activeEvent.enabledOptions?.mealPreference ? newGuestDietary : 'Standard Halal',
      }),
    });
    if (res.ok) {
      setNewGuestName('');
      setShowGuestForm(false);
      await loadState();
      toast('Guest added to Guest Circle & RSVP ledger.');
    }
  };

  const handleGuestCsvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeEvent) return;
    setCsvImporting(true);
    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const dataLines = lines[0]?.toLowerCase().includes('name') ? lines.slice(1) : lines;
      const rows = dataLines.map((line) => {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        return {
          name: cols[0] || '',
          familySide: (cols[1] as 'Bride Side' | 'Groom Side' | 'Mutual Friends' | 'VIP Corporate') || 'Mutual Friends',
          seats: Number(cols[2]) || 2,
          dietary: cols[3] || 'Standard Halal',
          city: cols[4] || activeEvent.city,
        };
      }).filter((r) => Boolean(r.name));

      if (rows.length === 0) {
        toast('CSV file had no readable guest rows (format: Name, Side, Seats, Dietary, City).');
        return;
      }

      const res = await fetch('/api/app/guests/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventCode: activeEvent.eventCode, rows }),
      });
      if (res.ok) {
        await loadState();
        triggerHaptic('success');
        toast(`Imported ${rows.length} guests into Guest Circles.`);
      }
    } finally {
      setCsvImporting(false);
      e.target.value = '';
    }
  };

  const handleUpdateGuestStatus = async (
    id: string,
    status: 'Confirmed' | 'Pending' | 'Declined'
  ) => {
    const res = await fetch(`/api/app/guests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadState();
      toast(`RSVP status updated to ${status}.`);
    }
  };

  const handleGuestSubmitRsvp = async (status: 'Confirmed' | 'Declined') => {
    if (!guestMatchedEvent) return;
    const nameToSend = rsvpName.trim() || loggedInUser?.name || 'Family Guest';
    const mealEnabled = Boolean(guestMatchedEvent.enabledOptions?.mealPreference);
    const res = await fetch('/api/app/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventCode: guestMatchedEvent.eventCode,
        guestName: nameToSend,
        seats: rsvpSeats,
        dietary: mealEnabled ? rsvpDietary : 'Not Requested',
        status,
      }),
    });
    if (res.ok) {
      setRsvpName('');
      await loadState();
      toast(
        status === 'Confirmed'
          ? `RSVP Confirmed (${rsvpSeats} seats) for ${guestMatchedEvent.couple}!`
          : `Regrets logged for ${guestMatchedEvent.couple}.`
      );
    }
  };

  // =========================================================================
  // UNAUTHENTICATED SCREEN: Mobile-First Splash -> Sign-In -> 6-Box OTP Flow
  // =========================================================================
  if (!loggedInUser) {
    return (
      <AppMobileAuthFlow
        isOnline={isOnline}
        isInstalled={isInstalled}
        onInstallClick={() => void handleInstallClick()}
        onLoginSuccess={onLoginSuccess}
        onQuickDemoSignIn={handleQuickDemoSignIn}
        onOpenVendorPortal={onOpenVendorPortal}
      />
    );
  }

  // Event-Wise Filtered Slices
  const eventBudgets = activeEvent
    ? (appState?.budgets ?? []).filter((b) => b.eventId === activeEvent.id)
    : [];
  const totalEstimatedPkr = eventBudgets.reduce((s, b) => s + b.estimatedPkr, 0);
  const totalPaidPkr = eventBudgets.reduce((s, b) => s + b.paidPkr, 0);
  const budgetPct =
    totalEstimatedPkr > 0 ? Math.min(100, Math.round((totalPaidPkr / totalEstimatedPkr) * 100)) : 0;

  const eventTodos = activeEvent
    ? (appState?.todos ?? []).filter((t) => t.eventId === activeEvent.id)
    : [];
  const completedTodosCount = eventTodos.filter((t) => t.completed).length;

  const eventGuests = activeEvent
    ? (appState?.guests ?? []).filter((g) => g.eventCode === activeEvent.eventCode)
    : appState?.guests ?? [];
  const confirmedSeatsCount = eventGuests
    .filter((g) => g.status === 'Confirmed')
    .reduce((s, g) => s + g.seats, 0);

  const opts = activeEvent?.enabledOptions ?? {
    dressCode: false,
    mealPreference: false,
    salami: false,
    giftRegistry: false,
  };

  const HOST_NAV_ITEMS: { id: HostTab; label: string; icon: typeof BarChart3; count?: string }[] = [
    { id: 'overview', label: 'Overview & Modules', icon: BarChart3 },
    { id: 'page', label: 'Event Page & QR', icon: Eye },
    { id: 'analytics', label: 'Analytics & Push Alerts', icon: BellRing },
    { id: 'spaces', label: 'Timeline, Map & Wishes', icon: Palette },
    {
      id: 'guests',
      label: 'Guest Circles & RSVPs',
      icon: Users,
      count: String(eventGuests.length),
    },
    {
      id: 'budget',
      label: 'Budget Tracker',
      icon: Wallet,
      count: String(eventBudgets.length),
    },
    {
      id: 'todos',
      label: 'To-Do Checklist',
      icon: ListTodo,
      count: `${completedTodosCount}/${eventTodos.length}`,
    },
    { id: 'registry', label: 'Gift & Salami', icon: Gift },
    { id: 'vendors', label: 'Find Vendors & Chat', icon: Store },
    { id: 'profile', label: 'Profile & Sign Out', icon: User },
  ];

  const currentHostTabLabel =
    HOST_NAV_ITEMS.find((t) => t.id === activeTab)?.label ?? 'Dashboard Overview';
  const isMobilePreviewShell = layoutMode === 'mobile';
  const isNativeMobileMode = isMobilePreviewShell || isSmallViewport;
  const pendingGuestsCount = eventGuests.filter((g) => g.status === 'Pending').length;
  const readinessScore = activeEvent
    ? Math.min(
        100,
        Math.round(
          (activeEvent.status === 'published' ? 25 : 10) +
            (eventTodos.length > 0 ? (completedTodosCount / eventTodos.length) * 35 : 15) +
            (eventGuests.length > 0 ? 20 : 5) +
            (totalEstimatedPkr > 0 ? Math.min(20, Math.round((totalPaidPkr / totalEstimatedPkr) * 20)) : 10)
        )
      )
    : 0;

  return (
    <div
      className={`min-h-screen bg-[#f4eded] ${
        isMobilePreviewShell ? 'py-4 md:py-6 px-2 md:px-4' : ''
      }`}
    >
      <div
        className={
          isMobilePreviewShell
            ? 'max-w-[410px] mx-auto bg-[#faf6f4] rounded-[34px] border-[6px] border-[#1e1719] shadow-2xl overflow-hidden flex flex-col min-h-[820px] relative'
            : 'min-h-[calc(100vh-64px)] bg-[#faf6f4] pb-20 md:pb-10'
        }
      >
        {!isOnline && (
          <div className="bg-[#fffbeb] border-b border-[#b45309]/30 px-4 py-2 text-center text-xs font-semibold text-[#b45309] flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Offline Mode · Saved invitations remain readable</span>
          </div>
        )}

        {/* Top Dashboard Header with 1-TAP HOST <-> GUEST VIEW SWITCH */}
        <header className="bg-[#4a0c16] text-white border-b border-[#dcba6d]/35 sticky top-0 z-30 gt-shadow-card">
          <div
            className={`px-3.5 ${
              isMobilePreviewShell ? 'h-14' : 'min-h-[56px] py-2 md:px-6'
            } flex flex-nowrap items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {isNativeMobileMode && (
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceMode('host');
                    setMobileShellTab('profile');
                  }}
                  aria-label="Open profile and app account"
                  className="shrink-0 cursor-pointer gt-tactile rounded-xl"
                >
                  <GetTogetherAppIcon size="sm" />
                </button>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[10px] sm:text-[11px] text-[#dcba6d] font-medium truncate">
                  {loggedInUser.name} &middot; {workspaceMode === 'host' ? 'Host' : 'Guest Pass'}
                </div>
                <div className="font-serif text-sm sm:text-base md:text-lg font-bold text-white truncate">
                  {workspaceMode === 'guest'
                    ? 'Guest Celebration Pass'
                    : isNativeMobileMode
                    ? mobileShellTab === 'home'
                      ? 'GetTogether'
                      : mobileShellTab === 'card'
                      ? activeEvent?.couple || 'Invitation Card'
                      : mobileShellTab === 'profile'
                      ? 'Account & Roles'
                      : currentHostTabLabel
                    : activeEvent?.title || 'Host Dashboard'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* THE 1-TAP HOST <-> GUEST MODE SWITCH */}
              <div
                role="group"
                aria-label="Switch between Host Management and Guest View"
                className="inline-flex items-center p-1 rounded-xl bg-black/35 border border-[#dcba6d]/40"
              >
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('host')}
                  className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    workspaceMode === 'host'
                      ? 'bg-[#dcba6d] text-[#2b1904] shadow-xs'
                      : 'text-[#ecd9e0] hover:text-white'
                  }`}
                >
                  Host Mode
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('guest')}
                  className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    workspaceMode === 'guest'
                      ? 'bg-[#dcba6d] text-[#2b1904] shadow-xs'
                      : 'text-[#ecd9e0] hover:text-white'
                  }`}
                >
                  Guest View
                </button>
              </div>

              {/* Desktop Web / Mobile App Layout Switcher */}
              <div className="hidden lg:inline-flex items-center gap-1 p-1 rounded-xl bg-black/25 border border-white/15">
                <button
                  type="button"
                  onClick={() => setLayoutMode('desktop')}
                  aria-label="Web dashboard layout"
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    layoutMode === 'desktop'
                      ? 'bg-white/20 text-white'
                      : 'text-[#ecd9e0] hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Web</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('mobile')}
                  aria-label="Mobile app layout preview"
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    layoutMode === 'mobile'
                      ? 'bg-white/20 text-white'
                      : 'text-[#ecd9e0] hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>

              {!isInstalled && !isMobilePreviewShell && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="hidden xl:inline-flex min-h-[38px] px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/22 text-xs font-semibold text-white items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
                  <span>App</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Plan Sub-Tabs handled inside MobilePlanHubView */}

        {/* Main Workspace Body */}
        <div
          className={`flex-1 flex ${
            isMobilePreviewShell ? 'flex-col pb-20' : 'max-w-[1440px] mx-auto w-full'
          }`}
        >
          {/* LEFT SIDEBAR MENU (Desktop Web Host Management Mode Only) */}
          {!isMobilePreviewShell && workspaceMode === 'host' && (
            <aside
              aria-label="Host management navigation"
              className="hidden md:flex flex-col w-64 shrink-0 bg-white border-r border-[#e8dfe0] p-4 space-y-5 gt-shadow-card"
            >
              <button
                type="button"
                onClick={() => {
                  setEditingEvent(null);
                  setCreatorOpen(true);
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer hover:brightness-110 gt-shadow-card gt-shimmer-btn gt-tactile"
              >
                <CalendarPlus className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                <span>+ Create New Event</span>
              </button>

              <div className="space-y-1">
                <div className="px-2.5 pb-1 text-[11px] font-semibold text-[#5c5054]">
                  Host Event Suite
                </div>
                {HOST_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-all gt-tactile ${
                        active
                          ? 'bg-[#6d1220] text-white gt-shadow-card'
                          : 'text-[#1e1719] hover:bg-[#faf6f4]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-[#dcba6d]' : 'text-[#6d1220]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.count && (
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            active ? 'text-[#dcba6d]' : 'text-[#5c5054]'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto pt-4 border-t border-[#e8dfe0] space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('guest')}
                  className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-semibold text-[#0e7a5f] hover:border-[#0e7a5f] cursor-pointer"
                >
                  Preview as Guest &rarr;
                </button>
                <button
                  type="button"
                  onClick={onOpenVendorPortal}
                  className="w-full min-h-[38px] py-2 px-3 rounded-xl text-xs font-medium text-[#5c5054] hover:text-[#6d1220] cursor-pointer"
                >
                  Vendor Partner Portal &rarr;
                </button>
              </div>
            </aside>
          )}

          {/* MAIN WORKSPACE VIEWPORT */}
          <div className={`flex-1 min-w-0 ${isMobilePreviewShell ? 'p-3.5 space-y-4' : 'p-4 md:p-7 space-y-6'}`}>
            <AnimatePresence>
              {notice && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className={
                    isNativeMobileMode
                      ? 'fixed bottom-20 inset-x-4 max-w-sm mx-auto z-50 bg-[#0e7a5f] text-white rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 gt-shadow-float'
                      : 'bg-[#ecfdf5] border border-[#0e7a5f]/35 text-[#0e7a5f] rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 gt-shadow-card'
                  }
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{notice}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* =================================================================
                MODE B: GUEST CELEBRATION PASS & 3-TAB MOBILE SHELL
               ================================================================= */}
            {workspaceMode === 'guest' && isNativeMobileMode && guestTab === 'home' && (
              <MobileGuestHubView
                userName={profileNameOverride || loggedInUser.name}
                savedGuestEvents={savedGuestEvents}
                selectedGuestEvent={guestMatchedEvent}
                vendors={appState?.vendors ?? []}
                chats={appState?.chats ?? []}
                onSelectGuestEventAndOpenCard={(code) => {
                  setGuestLookupCode(code);
                  setGuestTab('card');
                }}
                onRemoveSavedCard={handleRemoveSavedCard}
                onAddCardByInput={resolveAndAddGuestCard}
                onOpenScanner={() => setScannerOpen(true)}
                onRefreshState={loadState}
                onToast={toast}
              />
            )}

            {workspaceMode === 'guest' && isNativeMobileMode && guestTab === 'profile' && (
              <MobileProfileView
                userName={profileNameOverride || loggedInUser.name}
                userMethod={loggedInUser.method}
                initialRole="guest"
                events={eventsList}
                savedGuestCount={savedGuestEvents.length}
                totalEstimatedPkr={totalEstimatedPkr}
                totalPaidPkr={totalPaidPkr}
                onUpdateProfileName={(nextName) => setProfileNameOverride(nextName)}
                onSwitchToHost={() => {
                  setWorkspaceMode('host');
                  setMobileShellTab('home');
                }}
                onSwitchToGuest={() => setGuestTab('home')}
                onOpenScanner={() => setScannerOpen(true)}
                onOpenVendorPortal={onOpenVendorPortal}
                onResumeDraft={(ev) => {
                  setWorkspaceMode('host');
                  setEditingEvent(ev);
                  setCreatorOpen(true);
                }}
                onDeleteDraft={handleDeleteEvent}
                onLogout={onLogout}
                onToast={toast}
              />
            )}

            {workspaceMode === 'guest' &&
              (!isNativeMobileMode || guestTab === 'card') &&
              !guestMatchedEvent && (
                <div className="max-w-2xl mx-auto bg-white border border-[#e8dfe0] rounded-3xl p-6 sm:p-8 text-center space-y-4 gt-shadow-card">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#6d1220]">
                    Guest Invitation Passes
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-[#1e1719]">
                    No active invitation loaded yet
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5c5054] max-w-md mx-auto leading-relaxed">
                    Sample events stay disabled until a host adds their own details and publishes live. Paste a live invite link or scan a QR pass below.
                  </p>
                  <form onSubmit={handleQuickAddCardSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                    <input
                      type="text"
                      value={quickAddInput}
                      onChange={(e) => {
                        setQuickAddInput(e.target.value);
                        setQuickAddError(null);
                      }}
                      placeholder="Paste invite link or event code"
                      className="flex-1 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                    />
                    <button
                      type="submit"
                      disabled={quickAddBusy || !quickAddInput.trim()}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {quickAddBusy ? 'Finding...' : 'Open Card'}
                    </button>
                  </form>
                  {quickAddError && (
                    <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-3.5 py-2 max-w-md mx-auto">
                      {quickAddError}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setScannerOpen(true)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                      <span>Scan QR Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkspaceMode('host')}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-bold text-[#1e1719] cursor-pointer"
                    >
                      Switch to Host Mode
                    </button>
                  </div>
                </div>
              )}

            {workspaceMode === 'guest' &&
              (!isNativeMobileMode || guestTab === 'card') &&
              guestMatchedEvent && (
                <div className="max-w-4xl mx-auto space-y-5">
                  {!isNativeMobileMode && (
                    <div className="flex items-center justify-between gap-2 bg-white border border-[#e8dfe0] rounded-2xl p-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDesktopGuestView('passes')}
                          className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                            desktopGuestView === 'passes'
                              ? 'bg-[#6d1220] text-white'
                              : 'text-[#5c5054] hover:bg-[#faf6f4]'
                          }`}
                        >
                          Guest Passes &amp; RSVP
                        </button>
                        <button
                          type="button"
                          onClick={() => setDesktopGuestView('profile')}
                          className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                            desktopGuestView === 'profile'
                              ? 'bg-[#6d1220] text-white'
                              : 'text-[#5c5054] hover:bg-[#faf6f4]'
                          }`}
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>Profile &amp; Sign Out</span>
                        </button>
                      </div>
                      <span className="text-xs text-[#5c5054] pr-2 hidden sm:inline">
                        Signed in as {profileNameOverride || loggedInUser.name}
                      </span>
                    </div>
                  )}

                  {!isNativeMobileMode && desktopGuestView === 'profile' ? (
                    <MobileProfileView
                      userName={profileNameOverride || loggedInUser.name}
                      userMethod={loggedInUser.method}
                      events={eventsList}
                      savedGuestCount={savedGuestEvents.length}
                      totalEstimatedPkr={totalEstimatedPkr}
                      totalPaidPkr={totalPaidPkr}
                      onUpdateProfileName={(nextName) => setProfileNameOverride(nextName)}
                      onSwitchToGuest={() => setDesktopGuestView('passes')}
                      onOpenScanner={() => {
                        setDesktopGuestView('passes');
                        setScannerOpen(true);
                      }}
                      onOpenVendorPortal={onOpenVendorPortal}
                      onResumeDraft={(ev) => {
                        setWorkspaceMode('host');
                        setEditingEvent(ev);
                        setCreatorOpen(true);
                      }}
                      onDeleteDraft={handleDeleteEvent}
                      onLogout={onLogout}
                      onToast={toast}
                    />
                  ) : (
                    <>
                  {/* Mobile Guest Card Top Back Header + Countdown Banner */}
                  {isNativeMobileMode && (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => setGuestTab('home')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-3 gt-shadow-card">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-serif text-xl font-bold text-[#6d1220] truncate">
                              {guestMatchedEvent.couple}
                            </div>
                            <div className="text-xs text-[#5c5054]">
                              {guestMatchedEvent.eventTypeLabel} &middot; {guestMatchedEvent.date}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              downloadEventCalendarIcs(guestMatchedEvent);
                              toast('Calendar invite (.ics) downloaded!');
                            }}
                            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-[11px] font-bold text-[#6d1220] inline-flex items-center gap-1 cursor-pointer gt-tactile"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Save Date</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-4 gap-2 text-center">
                          {[
                            { val: String(guestCountdown.days).padStart(2, '0'), lbl: 'days' },
                            { val: String(guestCountdown.hours).padStart(2, '0'), lbl: 'hrs' },
                            { val: String(guestCountdown.minutes).padStart(2, '0'), lbl: 'mins' },
                            { val: String(guestCountdown.seconds).padStart(2, '0'), lbl: 'secs' },
                          ].map((tile) => (
                            <div
                              key={tile.lbl}
                              className="py-2 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0]"
                            >
                              <div className="font-serif text-base font-bold text-[#6d1220] tabular-nums">
                                {tile.val}
                              </div>
                              <div className="text-[10px] font-semibold text-[#5c5054] uppercase">
                                {tile.lbl}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="text-[11px] font-semibold text-[#5c5054] flex items-center justify-between">
                          <span>Your invitation card &mdash; RSVP &amp; digital pass</span>
                          <span className="text-[#0e7a5f] font-bold">
                            {guestCountdown.isToday
                              ? 'Celebration Today!'
                              : guestCountdown.isPast
                              ? 'Event Completed'
                              : 'Live Countdown'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Desktop Guest Add Card via QR Scan, Invite Link, or Event Code */}
                  {!isNativeMobileMode && (
                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-[#0e7a5f]">
                            Guest Celebration Passes ({savedGuestEvents.length})
                          </div>
                          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1e1719]">
                            Add Card via QR Scan, Link or Invite Code
                          </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setScannerOpen(true)}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-110 shadow-xs"
                          >
                            <Camera className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                            <span>Scan QR / Image</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setWorkspaceMode('host')}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-[#1e1719] hover:border-[#6d1220] text-xs font-semibold cursor-pointer"
                          >
                            Host Mode
                          </button>
                        </div>
                      </div>

                      <form
                        onSubmit={handleQuickAddCardSubmit}
                        className="flex flex-col sm:flex-row gap-2"
                      >
                        <div className="relative flex-1">
                          <Link2
                            className="w-4 h-4 text-[#5c5054] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            value={quickAddInput}
                            onChange={(e) => {
                              setQuickAddInput(e.target.value);
                              setQuickAddError(null);
                            }}
                            placeholder="Paste invite link (e.g. /e/GT-774120) or enter code (GT-774120, GT-519044)"
                            aria-label="Paste invite link or event code"
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono focus:outline-none focus:border-[#6d1220]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={quickAddBusy || !quickAddInput.trim()}
                          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 disabled:opacity-50 shrink-0"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{quickAddBusy ? 'Adding...' : 'Add Card'}</span>
                        </button>
                      </form>

                      {quickAddError && (
                        <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-3.5 py-2">
                          {quickAddError}
                        </div>
                      )}

                      {savedGuestEvents.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <div className="text-[11px] font-semibold text-[#5c5054]">
                            My Saved Invitation Cards (Tap to open)
                          </div>
                          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                            {savedGuestEvents.map((ev) => {
                              const isSelected =
                                guestMatchedEvent.eventCode.toLowerCase() ===
                                ev.eventCode.toLowerCase();
                              return (
                                <div
                                  key={ev.id}
                                  className={`shrink-0 flex items-center gap-2 rounded-2xl border p-2.5 transition-colors ${
                                    isSelected
                                      ? 'bg-[#4a0c16] text-white border-[#4a0c16]'
                                      : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0] hover:border-[#6d1220]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setGuestLookupCode(ev.eventCode)}
                                    className="text-left min-w-[160px] max-w-[220px] cursor-pointer"
                                  >
                                    <div
                                      className={`font-mono text-[10px] font-bold ${
                                        isSelected ? 'text-[#dcba6d]' : 'text-[#6d1220]'
                                      }`}
                                    >
                                      {ev.eventCode} &middot; {ev.tradition}
                                    </div>
                                    <div className="font-serif text-sm font-bold truncate">
                                      {ev.couple}
                                    </div>
                                    <div
                                      className={`text-[11px] truncate ${
                                        isSelected ? 'text-[#ecd9e0]' : 'text-[#5c5054]'
                                      }`}
                                    >
                                      {ev.venue}
                                    </div>
                                  </button>

                                  {savedGuestEvents.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveSavedCard(ev.eventCode)}
                                      aria-label={`Remove ${ev.couple} card`}
                                      className={`p-1 rounded-lg cursor-pointer ${
                                        isSelected
                                          ? 'text-[#ecd9e0] hover:bg-white/15'
                                          : 'text-[#5c5054] hover:bg-[#e8dfe0]'
                                      }`}
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <DedicatedEventPage
                    event={guestMatchedEvent}
                    embedded
                    onOpenPrintKeepsake={() => setKeepsakeModalOpen(true)}
                    onClaimGift={(itemId) => void handleClaimGift(guestMatchedEvent.id, itemId)}
                  />

                  <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#1e1719]">
                        Confirm Attendance ({guestMatchedEvent.couple})
                      </h3>
                      <p className="text-xs text-[#5c5054] mt-0.5">
                        Submit your guest count straight to the Host RSVP ledger
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <label className="block sm:col-span-2">
                        <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                          Family / Guest Name
                        </span>
                        <input
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder={loggedInUser.name}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs font-semibold text-[#5c5054] mb-1">Seats</span>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={rsvpSeats}
                          onChange={(e) => setRsvpSeats(Number(e.target.value))}
                          className="w-full px-3 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono tabular-nums"
                        />
                      </label>

                      {guestMatchedEvent.enabledOptions?.mealPreference && (
                        <label className="block sm:col-span-3">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Optional Meal Preference
                          </span>
                          <select
                            value={rsvpDietary}
                            onChange={(e) => setRsvpDietary(e.target.value)}
                            className="w-full px-3 py-2.5 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                          >
                            <option value="Standard Halal">Standard Halal</option>
                            <option value="Vegetarian">Vegetarian</option>
                            <option value="Nut-Free">Nut-Free</option>
                            <option value="Gluten-Free">Gluten-Free</option>
                          </select>
                        </label>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleGuestSubmitRsvp('Declined')}
                        className="min-h-[46px] py-2.5 px-4 rounded-xl border border-[#e8dfe0] text-xs font-semibold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                      >
                        Send Regrets
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleGuestSubmitRsvp('Confirmed')}
                        className="min-h-[46px] py-2.5 px-4 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold hover:brightness-110 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <UserCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Confirm Attendance</span>
                      </button>
                    </div>
                  </div>
                    </>
                  )}
                </div>
              )}

            {/* =================================================================
                MODE A: HOST EVENT MANAGEMENT SUITE (Mobile 5-Tab Flow & Desktop)
               ================================================================= */}
            {workspaceMode === 'host' && isNativeMobileMode && mobileShellTab === 'home' && (
              <MobileHomeHubView
                userName={profileNameOverride || loggedInUser.name}
                events={eventsList}
                guests={appState?.guests ?? []}
                vendors={appState?.vendors ?? []}
                selectedEventIdx={safeEventIdx}
                onSelectEventAndOpenCard={(idx) => {
                  setSelectedEventIdx(idx);
                  setMobileShellTab('card');
                }}
                onSelectEventAndOpenPlan={(idx) => {
                  setSelectedEventIdx(idx);
                  setMobileShellTab('plan');
                  setMobilePlanSubTab('budget');
                }}
                onEditEvent={(ev) => {
                  const idx = eventsList.findIndex((item) => item.id === ev.id);
                  if (idx >= 0) setSelectedEventIdx(idx);
                  setEditingEvent(ev);
                  setCreatorOpen(true);
                }}
                onStartCreateEvent={() => {
                  setEditingEvent(null);
                  setCreatorOpen(true);
                }}
                onResumeDraft={(ev) => {
                  setEditingEvent(ev);
                  setCreatorOpen(true);
                }}
                onDeleteDraft={handleDeleteEvent}
                onSwitchToGuestView={() => setWorkspaceMode('guest')}
                onOpenGuestScanner={() => {
                  setWorkspaceMode('guest');
                  setScannerOpen(true);
                }}
                onOpenPlanVendors={() => {
                  setMobileShellTab('plan');
                  setMobilePlanSubTab('jobs');
                }}
                onOpenBrowseTemplates={() => {
                  setEditingEvent(activeEvent ?? null);
                  setCreatorOpen(true);
                }}
                onSendVendorInquiry={handleSendVendorInquiry}
                onToast={toast}
              />
            )}

            {workspaceMode === 'host' &&
              isNativeMobileMode &&
              mobileShellTab === 'card' &&
              activeEvent && (
                <MobileCardStudioView
                  event={activeEvent}
                  onToggleActive={handleToggleEventActive}
                  onToggleFunction={handleToggleFunctionEnabled}
                  onPatchEvent={handlePatchEventFields}
                  onToggleOptionalModule={handleToggleOptionalModule}
                  onOpenGuestsTab={() => {
                    setMobileShellTab('plan');
                    setMobilePlanSubTab('guests');
                  }}
                  onOpenCheckInQr={() => {
                    setCheckInGuestId(null);
                    setCheckInQrOpen(true);
                  }}
                  onEditEvent={() => {
                    setEditingEvent(activeEvent);
                    setCreatorOpen(true);
                  }}
                  onToast={toast}
                />
              )}

            {workspaceMode === 'host' &&
              isNativeMobileMode &&
              mobileShellTab === 'plan' &&
              activeEvent && (
                <MobilePlanHubView
                  event={activeEvent}
                  budgets={eventBudgets}
                  todos={eventTodos}
                  guests={eventGuests}
                  vendors={appState?.vendors ?? []}
                  chats={appState?.chats ?? []}
                  activeSubTab={mobilePlanSubTab}
                  onChangeSubTab={setMobilePlanSubTab}
                  onBackHome={() => setMobileShellTab('home')}
                  onAddBudget={async (payload) => {
                    const res = await fetch(`/api/app/events/${activeEvent.id}/budget`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload),
                    });
                    if (res.ok) {
                      await loadState();
                      toast(`Added "${payload.title}" to budget.`);
                    }
                  }}
                  onDeleteBudget={handleDeleteBudget}
                  onAddTodo={async (payload) => {
                    const res = await fetch(`/api/app/events/${activeEvent.id}/todos`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload),
                    });
                    if (res.ok) {
                      await loadState();
                      toast('Task added to checklist.');
                    }
                  }}
                  onToggleTodo={handleToggleTodo}
                  onDeleteTodo={handleDeleteTodo}
                  onToggleFunction={handleToggleFunctionEnabled}
                  onToggleOptionalModule={handleToggleOptionalModule}
                  onPatchEvent={patchEventFields}
                  onOpenCheckInQr={(guestId) => {
                    setCheckInGuestId(guestId ?? null);
                    setCheckInQrOpen(true);
                  }}
                  onRefreshState={loadState}
                  onToast={toast}
                />
              )}

            {workspaceMode === 'host' && isNativeMobileMode && mobileShellTab === 'profile' && (
              <MobileProfileView
                userName={profileNameOverride || loggedInUser.name}
                userMethod={loggedInUser.method}
                events={eventsList}
                savedGuestCount={savedGuestEvents.length}
                totalEstimatedPkr={totalEstimatedPkr}
                totalPaidPkr={totalPaidPkr}
                onUpdateProfileName={(nextName) => setProfileNameOverride(nextName)}
                onSwitchToGuest={() => setWorkspaceMode('guest')}
                onOpenScanner={() => {
                  setWorkspaceMode('guest');
                  setScannerOpen(true);
                }}
                onOpenVendorPortal={onOpenVendorPortal}
                onResumeDraft={(ev) => {
                  setEditingEvent(ev);
                  setCreatorOpen(true);
                }}
                onDeleteDraft={handleDeleteEvent}
                onLogout={onLogout}
                onToast={toast}
              />
            )}

            {workspaceMode === 'host' && !isNativeMobileMode && (
              <>
                {/* Event Switcher & Controls Bar */}
                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-[#6d1220]">
                      Active Event Workspace
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(null);
                          setCreatorOpen(true);
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#dcba6d]" />
                        <span>New Event</span>
                      </button>
                      {activeEvent && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(activeEvent);
                            setCreatorOpen(true);
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gold-gradient text-[#2d1a04] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Customize Card &amp; Song</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Swipeable Event Selector */}
                  <div className="flex gap-2 overflow-x-auto pb-1 snap-x no-scrollbar">
                    {eventsList.map((ev, idx) => {
                      const selected = safeEventIdx === idx;
                      const stateLabel = ev.isSample
                        ? 'Sample (Disabled)'
                        : ev.status === 'draft'
                        ? 'Draft'
                        : ev.isActive
                        ? 'Live'
                        : 'Paused';
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            if (selected || ev.isSample) {
                              setSelectedEventIdx(idx);
                              setEditingEvent(ev);
                              setCreatorOpen(true);
                            } else {
                              setSelectedEventIdx(idx);
                            }
                          }}
                          className={`snap-start min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                            selected
                              ? 'bg-[#6d1220] text-white'
                              : 'bg-[#faf6f4] text-[#1e1719] border border-[#e8dfe0] hover:border-[#6d1220]'
                          }`}
                        >
                          <span>{ev.title}</span>
                          <span
                            className={`text-[10px] font-mono ${
                              selected ? 'text-[#dcba6d]' : 'text-[#5c5054]'
                            }`}
                          >
                            {stateLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {activeEvent && (
                    <div className="pt-3 border-t border-[#e8dfe0] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-[#5c5054]">
                        <span className="font-mono font-bold text-[#6d1220]">
                          {activeEvent.eventCode}
                        </span>
                        <span>&middot;</span>
                        <span className="font-semibold text-[#1e1719]">
                          {activeEvent.tradition}
                        </span>
                        <span>&middot;</span>
                        <span>{activeEvent.venue}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleEventActive(activeEvent)}
                          className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                            activeEvent.isActive
                              ? 'bg-[#ecfdf5] text-[#0e7a5f] border border-[#0e7a5f]/30'
                              : 'bg-gray-100 text-gray-600 border border-gray-300'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{activeEvent.isActive ? 'ON' : 'OFF'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggleEventStatus(activeEvent)}
                          className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                            activeEvent.status === 'draft'
                              ? 'bg-[#fffbeb] text-[#b45309] border border-[#b45309]/40'
                              : 'bg-[#fdf0f3] text-[#6d1220] border border-[#6d1220]/30'
                          }`}
                        >
                          {activeEvent.status === 'draft' ? 'Publish Live' : 'Move to Draft'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard
                              ?.writeText(
                                `You're invited to ${activeEvent.couple}! Code: ${activeEvent.eventCode}`
                              )
                              .catch(() => {});
                            setCopiedCode(true);
                            window.setTimeout(() => setCopiedCode(false), 2000);
                            toast(`Invite code copied (${activeEvent.eventCode}).`);
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-semibold text-[#1e1719] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedCode ? (
                            <Check className="w-3.5 h-3.5 text-[#0e7a5f]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedCode ? 'Copied' : 'Code'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const link = `${window.location.origin}/e/${activeEvent.eventCode}`;
                            navigator.clipboard?.writeText(link).catch(() => {});
                            setCopiedLink(true);
                            window.setTimeout(() => setCopiedLink(false), 2000);
                            toast(`Shareable invite link copied: /e/${activeEvent.eventCode}`);
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-semibold text-[#1e1719] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5 text-[#6d1220]" />
                          <span>{copiedLink ? 'Link Copied' : 'Copy Link'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDownloadEventQr(activeEvent)}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-semibold text-[#6d1220] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Save QR</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* ================= TAB: OVERVIEW & OPTIONAL MODULE SWITCHES ================= */}
                {activeTab === 'overview' && activeEvent && (
                  <div className="space-y-5">
                    {/* Live Countdown & Celebration Readiness Bar */}
                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 gt-shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Celebration Readiness &amp; Live Countdown</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-serif text-2xl font-bold text-[#1e1719] tabular-nums">
                            {readinessScore}% Ready
                          </span>
                          <div className="w-32 sm:w-44 h-2 rounded-full bg-[#faf6f4] border border-[#e8dfe0] overflow-hidden">
                            <div
                              className="h-full bg-[#0e7a5f] transition-all"
                              style={{ width: `${readinessScore}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-[11px] text-[#5c5054]">
                          {pendingGuestsCount > 0
                            ? `${pendingGuestsCount} family group${pendingGuestsCount > 1 ? 's' : ''} awaiting RSVP`
                            : 'All invited guests have responded'}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="grid grid-cols-4 gap-1.5 text-center">
                          {[
                            { v: String(activeCountdown.days).padStart(2, '0'), l: 'D' },
                            { v: String(activeCountdown.hours).padStart(2, '0'), l: 'H' },
                            { v: String(activeCountdown.minutes).padStart(2, '0'), l: 'M' },
                            { v: String(activeCountdown.seconds).padStart(2, '0'), l: 'S' },
                          ].map((unit) => (
                            <div
                              key={unit.l}
                              className="min-w-[44px] px-2 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]"
                            >
                              <div className="font-mono text-sm font-bold text-[#6d1220] tabular-nums">
                                {unit.v}
                              </div>
                              <div className="text-[9px] font-bold text-[#5c5054]">{unit.l}</div>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            downloadEventCalendarIcs(activeEvent);
                            toast('Event added to .ics Calendar!');
                          }}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5 cursor-pointer gt-tactile"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Save Date</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const msg = `Assalam-o-Alaikum! Warm reminder to confirm your RSVP for ${activeEvent.couple} (${activeEvent.date} at ${activeEvent.venue}). Open card: ${window.location.origin}/e/${activeEvent.eventCode}`;
                            navigator.clipboard?.writeText(msg).catch(() => {});
                            toast('Pending guest WhatsApp reminder copied!');
                          }}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer gt-shimmer-btn gt-tactile"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
                          <span>Copy Pending Reminder</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('guests')}
                        className="text-left bg-white border border-[#e8dfe0] rounded-2xl p-4 hover:border-[#6d1220] transition-colors cursor-pointer gt-shadow-card gt-card-lift"
                      >
                        <div className="text-xs text-[#5c5054]">Confirmed Guests</div>
                        <div className="font-serif text-2xl font-bold text-[#0e7a5f] mt-1 tabular-nums">
                          {confirmedSeatsCount} Seats
                        </div>
                        <div className="text-xs text-[#5c5054] mt-1">Open RSVP ledger &rarr;</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('budget')}
                        className="text-left bg-white border border-[#e8dfe0] rounded-2xl p-4 hover:border-[#6d1220] transition-colors cursor-pointer gt-shadow-card gt-card-lift"
                      >
                        <div className="text-xs text-[#5c5054]">Budget Paid</div>
                        <div className="font-serif text-xl sm:text-2xl font-bold text-[#6d1220] mt-1 tabular-nums">
                          PKR {totalPaidPkr.toLocaleString()}
                        </div>
                        <div className="mt-2 h-1.5 bg-[#faf6f4] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#6d1220]"
                            style={{ width: `${budgetPct}%` }}
                          />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('todos')}
                        className="text-left bg-white border border-[#e8dfe0] rounded-2xl p-4 hover:border-[#6d1220] transition-colors cursor-pointer gt-shadow-card gt-card-lift"
                      >
                        <div className="text-xs text-[#5c5054]">Tasks Completed</div>
                        <div className="font-serif text-2xl font-bold text-[#1e1719] mt-1 tabular-nums">
                          {completedTodosCount} / {eventTodos.length}
                        </div>
                        <div className="text-xs text-[#5c5054] mt-1">Open checklist &rarr;</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('vendors')}
                        className="text-left bg-[#4a0c16] text-white rounded-2xl p-4 hover:brightness-110 cursor-pointer gt-shadow-royal gt-card-lift"
                      >
                        <div className="text-xs text-[#dcba6d]">Verified Vendors</div>
                        <div className="font-serif text-2xl font-bold mt-1 tabular-nums">
                          {(appState?.vendors ?? []).length} Partners
                        </div>
                        <div className="text-xs text-[#ecd9e0] mt-1">Message &amp; book &rarr;</div>
                      </button>
                    </div>

                    {/* Tactile Optional Feature Switches (Kept hidden from guests unless toggled ON!) */}
                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 space-y-3.5">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-[#1e1719]">
                          Optional Modules for {activeEvent.couple}
                        </h3>
                        <p className="text-xs text-[#5c5054]">
                          Keep invitations clean — Dress Code, Meal Preference, Salami, and Gift
                          Registry only appear to guests when switched ON below.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {(
                          [
                            { key: 'dressCode', label: 'Dress Code Attire', icon: Sparkles },
                            { key: 'mealPreference', label: 'Meal Preference', icon: Users },
                            { key: 'salami', label: 'Digital Salami', icon: Wallet },
                            { key: 'giftRegistry', label: 'Gift Registry', icon: Gift },
                          ] as const
                        ).map((m) => {
                          const Icon = m.icon;
                          const enabled = opts[m.key];
                          return (
                            <button
                              key={m.key}
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              onClick={() => void handleToggleOptionalModule(activeEvent, m.key)}
                              className={`min-h-[52px] p-3.5 rounded-2xl border text-left cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                                enabled
                                  ? 'bg-[#6d1220] text-white border-[#6d1220]'
                                  : 'bg-[#faf6f4] text-[#5c5054] border-[#e8dfe0] hover:border-[#6d1220]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2 text-xs font-bold">
                                <Icon className="w-4 h-4 shrink-0" />
                                <span>{m.label}</span>
                              </span>
                              <span
                                className={`w-10 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                                  enabled ? 'bg-[#dcba6d] justify-end' : 'bg-[#d6ccce] justify-start'
                                }`}
                              >
                                <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <DedicatedEventPage
                      event={activeEvent}
                      embedded
                      onEditEvent={() => {
                        setEditingEvent(activeEvent);
                        setCreatorOpen(true);
                      }}
                      onOpenPrintKeepsake={() => setKeepsakeModalOpen(true)}
                      onClaimGift={(itemId) => void handleClaimGift(activeEvent.id, itemId)}
                    />
                  </div>
                )}

                {/* ================= TAB: DEDICATED EVENT PAGE & QR ================= */}
                {activeTab === 'page' && activeEvent && (
                  <div className="space-y-5">
                    <MobileCardStudioView
                      event={activeEvent}
                      onToggleActive={handleToggleEventActive}
                      onToggleFunction={handleToggleFunctionEnabled}
                      onPatchEvent={handlePatchEventFields}
                      onToggleOptionalModule={handleToggleOptionalModule}
                      onOpenGuestsTab={() => setActiveTab('guests')}
                      onOpenCheckInQr={() => {
                        setCheckInGuestId(null);
                        setCheckInQrOpen(true);
                      }}
                      onEditEvent={() => {
                        setEditingEvent(activeEvent);
                        setCreatorOpen(true);
                      }}
                      onToast={toast}
                    />

                    <DedicatedEventPage
                      event={activeEvent}
                      embedded
                      onEditEvent={() => {
                        setEditingEvent(activeEvent);
                        setCreatorOpen(true);
                      }}
                      onOpenPrintKeepsake={() => setKeepsakeModalOpen(true)}
                      onClaimGift={(itemId) => void handleClaimGift(activeEvent.id, itemId)}
                    />

                    {activeEvent.eventMode === 'combine' && (
                      <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 space-y-3">
                        <div>
                          <h3 className="font-serif text-lg font-bold text-[#1e1719]">
                            Combined Ceremony Windows &middot; Quick ON / OFF
                          </h3>
                          <p className="text-xs text-[#5c5054]">
                            Toggle any sub-ceremony ON or OFF to show or hide it from guests.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {activeEvent.functions.map((fn) => (
                            <div
                              key={fn.id}
                              className="p-3.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <div className="font-bold text-[#1e1719]">{fn.title}</div>
                                <div className="text-[#5c5054]">
                                  {fn.time} &middot; {fn.gate}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => void handleToggleFunctionEnabled(activeEvent, fn.id)}
                                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                                  fn.enabled
                                    ? 'bg-[#0e7a5f] text-white'
                                    : 'bg-gray-200 text-gray-600'
                                }`}
                              >
                                {fn.enabled ? 'ON' : 'OFF'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ================= TAB: BUDGET TRACKER ================= */}
                {activeTab === 'budget' && activeEvent && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5">
                        <div className="text-xs text-[#5c5054]">Estimated Budget</div>
                        <div className="mt-1 font-serif text-2xl font-bold text-[#1e1719] tabular-nums">
                          PKR {totalEstimatedPkr.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5">
                        <div className="text-xs text-[#5c5054]">Total Paid / Deposits</div>
                        <div className="mt-1 font-serif text-2xl font-bold text-[#0e7a5f] tabular-nums">
                          PKR {totalPaidPkr.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-[#4a0c16] text-white rounded-2xl p-5">
                        <div className="text-xs text-[#dcba6d]">Balance Remaining</div>
                        <div className="mt-1 font-serif text-2xl font-bold tabular-nums">
                          PKR {Math.max(0, totalEstimatedPkr - totalPaidPkr).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden">
                      <form
                        onSubmit={handleAddBudget}
                        className="p-5 bg-[#faf6f4] border-b border-[#e8dfe0] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                      >
                        <label className="block sm:col-span-3">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Category
                          </span>
                          <select
                            value={bdgCategory}
                            onChange={(e) => setBdgCategory(e.target.value)}
                            className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                          >
                            <option>Venue &amp; Banquet</option>
                            <option>Decor &amp; Stage</option>
                            <option>Catering &amp; Feast</option>
                            <option>Photography &amp; Film</option>
                            <option>AV Lighting &amp; Sound</option>
                          </select>
                        </label>
                        <label className="block sm:col-span-4">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Expense Item
                          </span>
                          <input
                            type="text"
                            required
                            value={bdgTitle}
                            onChange={(e) => setBdgTitle(e.target.value)}
                            placeholder="e.g. Floral Aisle & Chandeliers"
                            className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                          />
                        </label>
                        <label className="block sm:col-span-2">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Est (PKR)
                          </span>
                          <input
                            type="number"
                            value={bdgEst}
                            onChange={(e) => setBdgEst(Number(e.target.value))}
                            className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono tabular-nums"
                          />
                        </label>
                        <label className="block sm:col-span-2">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Paid (PKR)
                          </span>
                          <input
                            type="number"
                            value={bdgPaid}
                            onChange={(e) => setBdgPaid(Number(e.target.value))}
                            className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono tabular-nums"
                          />
                        </label>
                        <button
                          type="submit"
                          className="sm:col-span-1 min-h-[40px] px-3 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold cursor-pointer"
                        >
                          + Add
                        </button>
                      </form>

                      {eventBudgets.length === 0 ? (
                        <div className="p-8 text-center text-xs text-[#5c5054]">
                          No expenses logged for this celebration yet — add your first line item above.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#e8dfe0]">
                          {eventBudgets.map((b) => (
                            <div
                              key={b.id}
                              className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-[#faf6f4]/70 transition-colors"
                            >
                              <div>
                                <div className="font-bold text-sm text-[#1e1719]">{b.title}</div>
                                <div className="text-[#5c5054]">
                                  {b.category} {b.vendorName ? `· ${b.vendorName}` : ''}
                                </div>
                              </div>
                              <div className="flex items-center gap-4 tabular-nums">
                                <div>
                                  <span className="text-[#5c5054]">Est: </span>
                                  <strong>PKR {b.estimatedPkr.toLocaleString()}</strong>
                                </div>
                                <div className="text-[#0e7a5f]">
                                  <span>Paid: </span>
                                  <strong>PKR {b.paidPkr.toLocaleString()}</strong>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteBudget(b.id)}
                                  className="p-1.5 text-[#6d1220] hover:bg-[#fdf0f3] rounded-lg cursor-pointer"
                                  aria-label={`Remove ${b.title}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ================= TAB: TO-DO LIST ================= */}
                {activeTab === 'todos' && activeEvent && (
                  <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden">
                    <form
                      onSubmit={handleAddTodo}
                      className="p-5 bg-[#faf6f4] border-b border-[#e8dfe0] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                    >
                      <label className="block sm:col-span-6">
                        <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                          Task for {activeEvent.couple}
                        </span>
                        <input
                          type="text"
                          required
                          value={todoTitle}
                          onChange={(e) => setTodoTitle(e.target.value)}
                          placeholder="e.g. Confirm welcome flower garlands & valet passes"
                          className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                        />
                      </label>
                      <label className="block sm:col-span-3">
                        <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                          Assignee
                        </span>
                        <input
                          type="text"
                          value={todoAssignee}
                          onChange={(e) => setTodoAssignee(e.target.value)}
                          className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                        />
                      </label>
                      <label className="block sm:col-span-2">
                        <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                          Priority
                        </span>
                        <select
                          value={todoPriority}
                          onChange={(e) => setTodoPriority(e.target.value as 'High' | 'Normal')}
                          className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                        >
                          <option value="High">High</option>
                          <option value="Normal">Normal</option>
                        </select>
                      </label>
                      <button
                        type="submit"
                        className="sm:col-span-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add
                      </button>
                    </form>

                    {eventTodos.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#5c5054]">
                        Your event checklist is empty — create your first task above.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#e8dfe0]">
                        {eventTodos.map((t) => (
                          <div
                            key={t.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs hover:bg-[#faf6f4]/70 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => void handleToggleTodo(t.id)}
                              className="flex items-center gap-3 text-left cursor-pointer"
                            >
                              <CheckSquare
                                className={`w-5 h-5 shrink-0 ${
                                  t.completed ? 'text-[#0e7a5f]' : 'text-[#5c5054]'
                                }`}
                              />
                              <div>
                                <div
                                  className={`text-sm font-semibold ${
                                    t.completed ? 'line-through text-[#5c5054]' : 'text-[#1e1719]'
                                  }`}
                                >
                                  {t.title}
                                </div>
                                <div className="text-[11px] text-[#5c5054]">
                                  Assigned to {t.assignee} &middot; {t.dueLabel} &middot;{' '}
                                  {t.priority} Priority
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeleteTodo(t.id)}
                              className="p-1.5 text-[#6d1220] hover:bg-[#fdf0f3] rounded-lg cursor-pointer"
                              aria-label={`Remove ${t.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ================= TAB: ANALYTICS & PUSH REMINDERS ================= */}
                {activeTab === 'analytics' && activeEvent && (
                  <HostAnalyticsAndReminders
                    activeEvent={activeEvent}
                    guests={appState?.guests ?? []}
                    budgets={appState?.budgets ?? []}
                  />
                )}

                {/* ================= TAB: INTERACTIVE TIMELINE, MAP PINS, MOODBOARD & GUESTBOOK ================= */}
                {activeTab === 'spaces' && activeEvent && (
                  <HostInteractiveSpaces
                    activeEvent={activeEvent}
                    guestbook={appState?.guestbook ?? []}
                    moodboard={appState?.moodboard ?? []}
                    onPatchEvent={async (eventId, patch) => {
                      const target = eventsList.find((e) => e.id === eventId) ?? activeEvent;
                      await patchEventFields(target, patch, 'Interactive celebration space updated!');
                    }}
                    onAddGuestbookEntry={(entry: GuestbookEntry) =>
                      setAppState((prev) =>
                        prev ? { ...prev, guestbook: [entry, ...(prev.guestbook ?? [])] } : prev
                      )
                    }
                    onAddMoodboardPin={(pin: MoodboardPin) =>
                      setAppState((prev) =>
                        prev ? { ...prev, moodboard: [pin, ...(prev.moodboard ?? [])] } : prev
                      )
                    }
                    onRemoveMoodboardPin={(pinId: string) =>
                      setAppState((prev) =>
                        prev
                          ? {
                              ...prev,
                              moodboard: (prev.moodboard ?? []).filter((p) => p.id !== pinId),
                            }
                          : prev
                      )
                    }
                  />
                )}

                {/* ================= TAB: GUESTS, GUEST CIRCLES & CSV UPLOAD ================= */}
                {activeTab === 'guests' && activeEvent && (() => {
                  const SMART_GROUPS: (SmartGuestGroupTag | 'All')[] = [
                    'All',
                    'Bride Family',
                    'Groom Family',
                    'Friend Circle',
                    'Cultural Affinity',
                    'Corporate VIP',
                  ];
                  const filteredEventGuests = eventGuests.filter((g) => {
                    const resolvedGroup = g.groupTag || 'Friend Circle';
                    if (guestGroupFilter !== 'All' && resolvedGroup !== guestGroupFilter) return false;
                    if (guestStatusFilter !== 'All' && g.status !== guestStatusFilter) return false;
                    if (guestDietaryFilter !== 'All' && g.dietary !== guestDietaryFilter) return false;
                    return true;
                  });
                  const bulkMessageText = `Assalam-o-Alaikum & Warm Greetings! You are warmly invited to ${activeEvent.couple}'s ${activeEvent.eventTypeLabel} on ${activeEvent.date} at ${activeEvent.venue}. Open your digital invite & pass: ${typeof window !== 'undefined' ? window.location.origin : ''}/e/${activeEvent.eventCode}`;

                  return (
                  <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-[#e8dfe0] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-serif text-xl font-bold text-[#1e1719]">
                          Guest Circles &amp; RSVP Ledger &middot; {activeEvent.couple}
                        </h2>
                        <p className="text-xs text-[#5c5054]">
                          Organized by family relationship, friend circles &amp; cultural affinity ({activeEvent.eventCode})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#1e1719] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                          {csvImporting ? (
                            <Loader2 className="w-4 h-4 animate-spin text-[#6d1220]" />
                          ) : (
                            <Upload className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
                          )}
                          <span>{csvImporting ? 'Importing...' : 'CSV Import'}</span>
                          <input
                            type="file"
                            accept=".csv,.txt"
                            onChange={(e) => void handleGuestCsvUpload(e)}
                            className="hidden"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => setKeepsakeModalOpen(true)}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#6d1220] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" aria-hidden="true" />
                          <span>Print Keepsake</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCheckInGuestId(null);
                            setCheckInQrOpen(true);
                          }}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#6d1220] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <QrCode className="w-4 h-4" aria-hidden="true" />
                          <span>Check-In QR</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowGuestForm((p) => !p)}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{showGuestForm ? 'Close' : 'Add Guest Party'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Smart Grouping Pills + Bulk WhatsApp Invite + Status/Dietary Filter Bar */}
                    <div className="px-5 py-3.5 bg-[#faf6f4] border-b border-[#e8dfe0] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                          {SMART_GROUPS.map((grp) => {
                            const count =
                              grp === 'All'
                                ? eventGuests.length
                                : eventGuests.filter((g) => (g.groupTag || 'Friend Circle') === grp).length;
                            const active = guestGroupFilter === grp;
                            return (
                              <button
                                key={grp}
                                type="button"
                                onClick={() => setGuestGroupFilter(grp)}
                                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#6d1220] text-white'
                                    : 'bg-white text-[#5c5054] border border-[#e8dfe0] hover:border-[#6d1220]'
                                }`}
                              >
                                {grp} ({count})
                              </button>
                            );
                          })}
                        </div>

                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(bulkMessageText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>
                            Bulk Invite {guestGroupFilter === 'All' ? 'All' : guestGroupFilter} ({filteredEventGuests.length})
                          </span>
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#5c5054]">Filters:</span>
                        <select
                          value={guestStatusFilter}
                          onChange={(e) =>
                            setGuestStatusFilter(e.target.value as 'All' | 'Confirmed' | 'Pending' | 'Declined')
                          }
                          aria-label="Filter guests by RSVP status"
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#e8dfe0] text-xs font-semibold"
                        >
                          <option value="All">All Statuses</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Pending">Pending</option>
                          <option value="Declined">Declined</option>
                        </select>
                        <select
                          value={guestDietaryFilter}
                          onChange={(e) => setGuestDietaryFilter(e.target.value)}
                          aria-label="Filter guests by dietary requirement"
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#e8dfe0] text-xs font-semibold"
                        >
                          <option value="All">All Dietary</option>
                          <option value="Standard Halal">Standard Halal</option>
                          <option value="Vegetarian">Vegetarian</option>
                          <option value="Nut-Free">Nut-Free</option>
                          <option value="Gluten-Free">Gluten-Free</option>
                        </select>
                      </div>
                    </div>

                    {showGuestForm && (
                      <form
                        onSubmit={handleAddGuest}
                        className="p-5 bg-[#faf6f4] border-b border-[#e8dfe0] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
                      >
                        <label className="block sm:col-span-2">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Guest / Party Name
                          </span>
                          <input
                            type="text"
                            required
                            value={newGuestName}
                            onChange={(e) => setNewGuestName(e.target.value)}
                            placeholder="e.g. Salman & Hina Siddiqui"
                            className="w-full px-3 py-2.5 text-sm bg-white border border-[#e8dfe0] rounded-xl"
                          />
                        </label>
                        <label className="block">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Guest Circle
                          </span>
                          <select
                            value={newGuestFamilySide}
                            onChange={(e) =>
                              setNewGuestFamilySide(
                                e.target.value as 'Bride Side' | 'Groom Side' | 'Mutual Friends' | 'VIP Corporate'
                              )
                            }
                            className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                          >
                            <option value="Bride Side">Bride Side</option>
                            <option value="Groom Side">Groom Side</option>
                            <option value="Mutual Friends">Mutual Friends</option>
                            <option value="VIP Corporate">VIP Corporate</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                            Seats
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={newGuestSeats}
                            onChange={(e) => setNewGuestSeats(Number(e.target.value))}
                            className="w-full px-3 py-2.5 text-sm bg-white border border-[#e8dfe0] rounded-xl font-mono tabular-nums"
                          />
                        </label>
                        <button
                          type="submit"
                          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer"
                        >
                          Save &amp; Categorize
                        </button>

                        {opts.mealPreference && (
                          <label className="block sm:col-span-2">
                            <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                              Optional Meal Preference
                            </span>
                            <select
                              value={newGuestDietary}
                              onChange={(e) => setNewGuestDietary(e.target.value)}
                              className="w-full px-3 py-2.5 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                            >
                              <option value="Standard Halal">Standard Halal</option>
                              <option value="Vegetarian">Vegetarian</option>
                              <option value="Nut-Free">Nut-Free</option>
                              <option value="Gluten-Free">Gluten-Free</option>
                            </select>
                          </label>
                        )}
                      </form>
                    )}

                    {filteredEventGuests.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#5c5054]">
                        No guest parties match your active Guest Circle or filter.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#e8dfe0]">
                        {filteredEventGuests.map((g) => {
                          const guestCheckInCode =
                            g.checkInCode || buildGuestCheckInCode(activeEvent.eventCode, g.id);
                          return (
                            <div
                              key={g.id}
                              className="px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-[#faf6f4]/70 transition-colors"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-sm text-[#1e1719]">{g.name}</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-[#fdf0f3] border border-[#6d1220]/20 text-[10px] font-bold text-[#6d1220]">
                                    {g.groupTag || 'Friend Circle'}
                                  </span>
                                </div>
                                <div className="text-xs text-[#5c5054] tabular-nums">
                                  {g.seats} seats
                                  {g.dietary ? ` · ${g.dietary}` : ''} &middot;{' '}
                                  {g.tableNumber} &middot;{' '}
                                  <span className="font-mono font-semibold text-[#6d1220]">
                                    {guestCheckInCode}
                                  </span>{' '}
                                  &middot; {g.updatedAt}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <span
                                  className={`text-xs font-semibold mr-1 ${
                                    g.status === 'Confirmed'
                                      ? 'text-[#0e7a5f]'
                                      : g.status === 'Pending'
                                      ? 'text-[#b45309]'
                                      : 'text-[#6d1220]'
                                  }`}
                                >
                                  {g.status}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCheckInGuestId(g.id);
                                    setCheckInQrOpen(true);
                                  }}
                                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#1e1719] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <QrCode className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
                                  <span>QR Pass</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleUpdateGuestStatus(g.id, 'Confirmed')}
                                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#ecfdf5] text-[#0e7a5f] text-xs font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleUpdateGuestStatus(g.id, 'Declined')}
                                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#fdf0f3] text-[#6d1220] text-xs font-semibold cursor-pointer"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  );
                })()}

                {/* ================= TAB: GIFT REGISTRY & DIGITAL SALAMI ================= */}
                {activeTab === 'registry' && activeEvent && (
                  <HostGiftRegistryView
                    event={activeEvent}
                    vendors={appState?.vendors ?? []}
                    onPatchEvent={patchEventFields}
                    onToggleOptionalModule={handleToggleOptionalModule}
                    onToast={toast}
                  />
                )}

                {/* ================= TAB: VENDORS & CHAT ================= */}
                {activeTab === 'vendors' && (
                  <VendorDirectoryAndChat
                    vendors={appState?.vendors ?? []}
                    chats={appState?.chats ?? []}
                    activeEvent={activeEvent}
                    onRefreshState={loadState}
                    onToast={toast}
                  />
                )}

                {/* ================= TAB: HOST DESKTOP PROFILE & SIGN OUT ================= */}
                {activeTab === 'profile' && (
                  <MobileProfileView
                    userName={profileNameOverride || loggedInUser.name}
                    userMethod={loggedInUser.method}
                    events={eventsList}
                    savedGuestCount={savedGuestEvents.length}
                    totalEstimatedPkr={totalEstimatedPkr}
                    totalPaidPkr={totalPaidPkr}
                    onUpdateProfileName={(nextName) => setProfileNameOverride(nextName)}
                    onSwitchToGuest={() => setWorkspaceMode('guest')}
                    onOpenScanner={() => {
                      setWorkspaceMode('guest');
                      setScannerOpen(true);
                    }}
                    onOpenVendorPortal={onOpenVendorPortal}
                    onResumeDraft={(ev) => {
                      setEditingEvent(ev);
                      setCreatorOpen(true);
                    }}
                    onDeleteDraft={handleDeleteEvent}
                    onLogout={onLogout}
                    onToast={toast}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Event Creator & Studio Customizer Modal */}
        {creatorOpen && (
          <AppEventCreatorModal
            open={creatorOpen}
            editingEvent={editingEvent}
            existingEvents={eventsList}
            onClose={() => {
              setCreatorOpen(false);
              setEditingEvent(null);
            }}
            onSaveEvent={handleSaveEvent}
          />
        )}

        {/* Guest QR Camera Scanner / Upload QR Image / Invite Link Modal */}
        <GuestCardScannerModal
          open={scannerOpen}
          availableEvents={eventsList}
          onClose={() => setScannerOpen(false)}
          onAddByInput={resolveAndAddGuestCard}
        />

        {/* Host Event & Individual Guest Check-In QR Generator / Export Modal */}
        {activeEvent && (
          <HostCheckInQrModal
            open={checkInQrOpen}
            event={activeEvent}
            guests={eventGuests}
            initialGuestId={checkInGuestId}
            onClose={() => setCheckInQrOpen(false)}
            onToast={toast}
          />
        )}

        {/* Archival Heirloom Print Keepsake PDF & 1080x1350 PNG Export Modal */}
        {activeEvent && (
          <PrintKeepsakeModal
            open={keepsakeModalOpen}
            event={activeEvent}
            onClose={() => setKeepsakeModalOpen(false)}
          />
        )}

        {/* Native Mobile Bottom Dock: 3-Tab Guest (Home | Card | Profile) OR 5-Tab Host */}
        {workspaceMode === 'guest' ? (
          <nav
            aria-label="Guest mobile navigation"
            className={`${
              isMobilePreviewShell ? 'sticky bottom-0' : 'md:hidden fixed bottom-0 inset-x-0'
            } z-40 bg-white/95 backdrop-blur-md border-t border-[#e8dfe0] gt-shadow-float pb-safe grid grid-cols-3 h-16 px-2`}
          >
            {(
              [
                { id: 'home', label: 'Home', Icon: Home },
                { id: 'card', label: 'Card', Icon: Mail },
                { id: 'profile', label: 'Profile', Icon: User },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = guestTab === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setGuestTab(id)}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                    active ? 'text-[#6d1220]' : 'text-[#5c5054]'
                  }`}
                >
                  <span className="relative px-3.5 py-1 rounded-full">
                    {active && (
                      <motion.span
                        layoutId="guestDockPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#fdf0f3] border border-[#6d1220]/15"
                      />
                    )}
                    <Icon
                      className="relative z-10 w-4 h-4"
                      strokeWidth={active ? 2.4 : 1.9}
                      aria-hidden="true"
                    />
                  </span>
                  <span>{label}</span>
                </motion.button>
              );
            })}
          </nav>
        ) : (
          <nav
            aria-label="Mobile app navigation"
            className={`${
              isMobilePreviewShell ? 'sticky bottom-0' : 'md:hidden fixed bottom-0 inset-x-0'
            } z-40 bg-white/95 backdrop-blur-md border-t border-[#e8dfe0] gt-shadow-float pb-safe grid grid-cols-5 h-16 px-1 overflow-visible`}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setWorkspaceMode('host');
                setMobileShellTab('home');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                mobileShellTab === 'home' ? 'text-[#6d1220]' : 'text-[#5c5054]'
              }`}
            >
              <span className="relative px-3 py-1 rounded-full">
                {mobileShellTab === 'home' && (
                  <motion.span
                    layoutId="hostDockPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#fdf0f3] border border-[#6d1220]/15"
                  />
                )}
                <Home className="relative z-10 w-4 h-4" strokeWidth={mobileShellTab === 'home' ? 2.4 : 1.9} aria-hidden="true" />
              </span>
              <span>Home</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setWorkspaceMode('host');
                setMobileShellTab('card');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                mobileShellTab === 'card' ? 'text-[#6d1220]' : 'text-[#5c5054]'
              }`}
            >
              <span className="relative px-3 py-1 rounded-full">
                {mobileShellTab === 'card' && (
                  <motion.span
                    layoutId="hostDockPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#fdf0f3] border border-[#6d1220]/15"
                  />
                )}
                <Mail className="relative z-10 w-4 h-4" strokeWidth={mobileShellTab === 'card' ? 2.4 : 1.9} aria-hidden="true" />
              </span>
              <span>Card</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                setEditingEvent(null);
                setCreatorOpen(true);
              }}
              aria-label="Create new invitation event"
              className="flex flex-col items-center justify-end pb-1.5 gap-0.5 text-[10px] font-bold text-[#6d1220] cursor-pointer relative"
            >
              <span className="-mt-6 w-12 h-12 rounded-full bg-maroon-gradient text-[#dcba6d] border-[3px] border-white gt-shadow-royal flex items-center justify-center transition-transform hover:scale-105">
                <Plus className="w-5 h-5" strokeWidth={2.75} aria-hidden="true" />
              </span>
              <span>Create</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setWorkspaceMode('host');
                setMobileShellTab('plan');
                if (activeTab === 'overview' || activeTab === 'page') {
                  setActiveTab('guests');
                }
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                mobileShellTab === 'plan' ? 'text-[#6d1220]' : 'text-[#5c5054]'
              }`}
            >
              <span className="relative px-3 py-1 rounded-full">
                {mobileShellTab === 'plan' && (
                  <motion.span
                    layoutId="hostDockPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#fdf0f3] border border-[#6d1220]/15"
                  />
                )}
                <CheckSquare className="relative z-10 w-4 h-4" strokeWidth={mobileShellTab === 'plan' ? 2.4 : 1.9} aria-hidden="true" />
              </span>
              <span>Plan</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setWorkspaceMode('host');
                setMobileShellTab('profile');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                mobileShellTab === 'profile' ? 'text-[#6d1220]' : 'text-[#5c5054]'
              }`}
            >
              <span className="relative px-3 py-1 rounded-full">
                {mobileShellTab === 'profile' && (
                  <motion.span
                    layoutId="hostDockPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#fdf0f3] border border-[#6d1220]/15"
                  />
                )}
                <User className="relative z-10 w-4 h-4" strokeWidth={mobileShellTab === 'profile' ? 2.4 : 1.9} aria-hidden="true" />
              </span>
              <span>Profile</span>
            </motion.button>
          </nav>
        )}
      </div>
    </div>
  );
}
