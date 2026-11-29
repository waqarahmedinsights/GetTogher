import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Package,
  Pin,
  PinOff,
  Plug,
  Plus,
  Power,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AdminCampaignRecord,
  AdminIntegrationRecord,
  AdminOverviewPayload,
  AppEventRecord,
} from '../types/appWorkspace';
import { buildDirectionsUrl, buildOsmEmbedUrl } from '../types/cardStudio';
import { downloadEventCalendarIcs } from '../utils/eventCountdown';
import { GetTogetherAppIcon } from './GetTogetherLogo';

interface AdminSessionUser {
  name: string;
  email: string;
  role: string;
}

interface SuperAdminDashboardProps {
  onNavigateLanding: () => void;
  onNavigateApp: () => void;
  embedded?: boolean;
}

type AdminSectionId =
  | 'overview'
  | 'events'
  | 'calendar'
  | 'map'
  | 'users'
  | 'providers'
  | 'packages'
  | 'subscriptions'
  | 'campaigns'
  | 'integrations'
  | 'earnings'
  | 'reports'
  | 'analytics'
  | 'settings';

const ADMIN_STORAGE_KEY = 'gt_super_admin_session';

const SIDEBAR_ITEMS: { id: AdminSectionId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'events', label: 'Events', icon: FileText },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'map', label: 'Events Map', icon: MapPin },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'providers', label: 'Providers', icon: Store },
  { id: 'packages', label: 'Packages', icon: Package },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'campaigns', label: 'Campaigns/Ads', icon: Megaphone },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
  { id: 'reports', label: 'Reports', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const inferCountryFromCity = (city: string): string => {
  const normalized = city.trim().toLowerCase();
  if (['dubai', 'abu dhabi', 'sharjah'].includes(normalized)) return 'United Arab Emirates';
  if (['london', 'manchester', 'birmingham'].includes(normalized)) return 'United Kingdom';
  if (['mumbai', 'delhi', 'jaipur'].includes(normalized)) return 'India';
  return 'Pakistan';
};

export function SuperAdminDashboard({
  onNavigateLanding,
  onNavigateApp,
  embedded = false,
}: SuperAdminDashboardProps) {
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(() => {
    if (embedded) return { name: 'Super Admin', email: 'admin@appsnation.net', role: 'Super Admin' };
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem(ADMIN_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AdminSessionUser) : null;
    } catch {
      return null;
    }
  });
  const [adminEmail, setAdminEmail] = useState('admin@appsnation.net');
  const [adminPasskey, setAdminPasskey] = useState('GT-ADMIN-2026');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [assetlinksJson, setAssetlinksJson] = useState<string>('');
  const [assetlinksStatus, setAssetlinksStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Navigation & Global Filters
  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overviewSubTab, setOverviewSubTab] = useState<'summary' | 'charts'>('summary');
  const [countryFilter, setCountryFilter] = useState('All countries');
  const [cityFilter, setCityFilter] = useState('All cities');
  const [categoryFilter, setCategoryFilter] = useState('All services');

  // Events section local filters & pagination
  const [eventsSearchDraft, setEventsSearchDraft] = useState('');
  const [eventsSearchApplied, setEventsSearchApplied] = useState('');
  const [dateFromDraft, setDateFromDraft] = useState('');
  const [dateToDraft, setDateToDraft] = useState('');
  const [dateFromApplied, setDateFromApplied] = useState('');
  const [dateToApplied, setDateToApplied] = useState('');
  const [eventsPerPage, setEventsPerPage] = useState(25);
  const [eventsPage, setEventsPage] = useState(1);

  // Full-function state for Map, Users, Packages, Providers, Campaigns & Integrations
  const [selectedMapEventId, setSelectedMapEventId] = useState<string>('');
  const [usersSearch, setUsersSearch] = useState('');
  const [usersRoleFilter, setUsersRoleFilter] = useState<'all' | 'host' | 'vendor'>('all');
  const [templateSearch, setTemplateSearch] = useState('');
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');
  const [newVendorOwner, setNewVendorOwner] = useState('');
  const [newVendorCategory, setNewVendorCategory] = useState('Marquee & Banquet Hall');
  const [newVendorCity, setNewVendorCity] = useState('Lahore');
  const [newVendorPhone, setNewVendorPhone] = useState('+92 300 5501920');

  const [showAddCampaign, setShowAddCampaign] = useState(false);
  const [cmpVendorName, setCmpVendorName] = useState('Clifton Grand Marquee');
  const [cmpCity, setCmpCity] = useState('Karachi');
  const [cmpPlacement, setCmpPlacement] =
    useState<AdminCampaignRecord['placement']>('Featured Top');
  const [cmpBudget, setCmpBudget] = useState(2000);

  // Integrations toggle state synced with server
  const [integrations, setIntegrations] = useState<AdminIntegrationRecord[]>([
    { id: 'maps', name: 'Google Maps / OSM', configured: true, note: 'Venue coordinates & interactive pins' },
    { id: 'firebase', name: 'Firebase Sync', configured: false, note: 'Optional cloud realtime backup' },
    { id: 'google-auth', name: 'Google Sign-In', configured: true, note: 'Host & guest social sign-in' },
    { id: 'sms', name: 'SMS OTP Gateway', configured: true, note: '6-digit verification (+92 / +971)' },
    { id: 'jazzcash', name: 'JazzCash Salami', configured: true, note: 'Cash & mobile wallet instructions' },
    { id: 'easypaisa', name: 'EasyPaisa Rail', configured: false, note: 'Local PKR wallet rail' },
    { id: 'push', name: 'Push & Deep Links', configured: true, note: 'RSVP & Android App Links verified' },
  ]);

  const loadAdminOverview = useCallback(async () => {
    try {
      const [overviewRes, assetRes] = await Promise.all([
        fetch('/api/admin/overview'),
        fetch('/.well-known/assetlinks.json'),
      ]);
      if (overviewRes.ok) {
        const json = (await overviewRes.json()) as AdminOverviewPayload;
        setData(json);
        if (json.integrations && json.integrations.length > 0) {
          setIntegrations(json.integrations);
        }
        if (json.events.length > 0) {
          setSelectedMapEventId((prev) => prev || json.events[0].id);
        }
      }
      if (assetRes.ok) {
        const links = await assetRes.json();
        setAssetlinksJson(JSON.stringify(links, null, 2));
        setAssetlinksStatus('ok');
      } else {
        setAssetlinksStatus('error');
      }
    } catch {
      setAssetlinksStatus('error');
    }
  }, []);

  useEffect(() => {
    if (adminUser) {
      void loadAdminOverview();
    }
  }, [adminUser, loadAdminOverview]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const handleAdminSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail.trim(), passkey: adminPasskey.trim() }),
      });
      const json = (await res.json()) as { admin?: AdminSessionUser; error?: string };
      if (!res.ok || !json.admin) {
        setAuthError(json.error || 'Invalid Super Admin credentials.');
        return;
      }
      setAdminUser(json.admin);
      try {
        window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(json.admin));
      } catch {
        // ignore storage errors
      }
    } catch {
      setAuthError('Could not connect to Super Admin verification server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
    try {
      window.localStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleTogglePin = async (templateId: string, currentlyPinned: boolean) => {
    setBusyAction(templateId);
    try {
      const res = await fetch('/api/admin/templates/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, pinned: !currentlyPinned }),
      });
      if (res.ok) {
        await loadAdminOverview();
        showToast(
          !currentlyPinned
            ? 'Template pinned to top showcase in Card Studio.'
            : 'Template unpinned from featured showcase.'
        );
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleVendorStatus = async (
    vendorId: string,
    status: 'Approved' | 'Pending Review' | 'Suspended'
  ) => {
    setBusyAction(vendorId);
    try {
      const res = await fetch(`/api/admin/vendors/${vendorId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadAdminOverview();
        showToast(`Vendor status updated to ${status}.`);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleResetDemo = async () => {
    setBusyAction('reset');
    try {
      const res = await fetch('/api/admin/reset-demo', { method: 'POST' });
      if (res.ok) {
        await loadAdminOverview();
        showToast('Release v18 demo events, vendors & 10 pinned templates re-seeded.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const toggleIntegration = async (id: string) => {
    setBusyAction(id);
    try {
      const res = await fetch(`/api/admin/integrations/${id}`, { method: 'POST' });
      if (res.ok) {
        const json = (await res.json()) as { integrations?: AdminIntegrationRecord[] };
        if (json.integrations) {
          setIntegrations(json.integrations);
        }
        showToast('Integration status saved.');
      } else {
        setIntegrations((prev) =>
          prev.map((item) => (item.id === id ? { ...item, configured: !item.configured } : item))
        );
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleEventLive = async (ev: AppEventRecord) => {
    setBusyAction(ev.id);
    const nextStatus = ev.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch(`/api/admin/events/${ev.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, isActive: nextStatus === 'published' }),
      });
      if (res.ok) {
        await loadAdminOverview();
        showToast(`${ev.couple} set to ${nextStatus === 'published' ? 'Live' : 'Draft'}.`);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteAdminEvent = async (ev: AppEventRecord) => {
    setBusyAction(ev.id);
    try {
      const res = await fetch(`/api/admin/events/${ev.id}`, { method: 'DELETE' });
      if (res.ok) {
        await loadAdminOverview();
        showToast(`Deleted event "${ev.couple}".`);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddVendorSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newVendorName.trim() || !newVendorOwner.trim()) return;
    setBusyAction('add-vendor');
    try {
      const res = await fetch('/api/admin/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newVendorName.trim(),
          ownerName: newVendorOwner.trim(),
          category: newVendorCategory,
          city: newVendorCity,
          phone: newVendorPhone.trim(),
          status: 'Approved',
        }),
      });
      if (res.ok) {
        await loadAdminOverview();
        setNewVendorName('');
        setNewVendorOwner('');
        setShowAddVendor(false);
        showToast('Verified partner studio added.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleVendorPlanChange = async (vendorId: string, plan: string, concurrentLimit: number) => {
    setBusyAction(vendorId);
    try {
      const res = await fetch(`/api/app/vendors/${vendorId}/plan`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, concurrentLimit }),
      });
      if (res.ok) {
        await loadAdminOverview();
        showToast(`Partner plan updated to ${plan}.`);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateCampaign = async (e: FormEvent) => {
    e.preventDefault();
    if (!cmpVendorName.trim()) return;
    setBusyAction('add-cmp');
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorName: cmpVendorName.trim(),
          city: cmpCity,
          placement: cmpPlacement,
          dailyBudgetPkr: cmpBudget,
        }),
      });
      if (res.ok) {
        await loadAdminOverview();
        setShowAddCampaign(false);
        showToast('Sponsored directory campaign launched.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleCampaignStatus = async (cmp: AdminCampaignRecord) => {
    setBusyAction(cmp.id);
    const nextStatus = cmp.status === 'Active' ? 'Paused' : 'Active';
    try {
      const res = await fetch(`/api/admin/campaigns/${cmp.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await loadAdminOverview();
        showToast(`${cmp.vendorName} campaign ${nextStatus.toLowerCase()}.`);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteCampaign = async (cmpId: string) => {
    setBusyAction(cmpId);
    try {
      const res = await fetch(`/api/admin/campaigns/${cmpId}`, { method: 'DELETE' });
      if (res.ok) {
        await loadAdminOverview();
        showToast('Campaign removed.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  // Derived city options & filtered data
  const allCities = useMemo(() => {
    const citySet = new Set<string>(['Karachi', 'Lahore', 'Islamabad', 'Dubai', 'London']);
    data?.events.forEach((ev) => ev.city && citySet.add(ev.city));
    data?.vendors.forEach((vn) => vn.city && citySet.add(vn.city));
    return Array.from(citySet);
  }, [data]);

  const filteredEvents = useMemo(() => {
    const base = data?.events ?? [];
    return base.filter((ev) => {
      const evCountry = inferCountryFromCity(ev.city);
      if (countryFilter !== 'All countries' && evCountry !== countryFilter) return false;
      if (cityFilter !== 'All cities' && ev.city.toLowerCase() !== cityFilter.toLowerCase()) {
        return false;
      }
      if (eventsSearchApplied.trim()) {
        const q = eventsSearchApplied.trim().toLowerCase();
        const hay = `${ev.title} ${ev.couple} ${ev.eventTypeLabel} ${ev.tradition} ${ev.city} ${ev.venue}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (dateFromApplied || dateToApplied) {
        const parsed = Date.parse(ev.date);
        if (!Number.isNaN(parsed)) {
          if (dateFromApplied && parsed < Date.parse(dateFromApplied)) return false;
          if (dateToApplied && parsed > Date.parse(dateToApplied) + 86400000) return false;
        }
      }
      return true;
    });
  }, [data?.events, countryFilter, cityFilter, eventsSearchApplied, dateFromApplied, dateToApplied]);

  const filteredVendors = useMemo(() => {
    const base = data?.vendors ?? [];
    return base.filter((v) => {
      const vCountry = inferCountryFromCity(v.city);
      if (countryFilter !== 'All countries' && vCountry !== countryFilter) return false;
      if (cityFilter !== 'All cities' && v.city.toLowerCase() !== cityFilter.toLowerCase()) {
        return false;
      }
      if (
        categoryFilter !== 'All services' &&
        !v.category.toLowerCase().includes(categoryFilter.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [data?.vendors, countryFilter, cityFilter, categoryFilter]);

  const totalEventPages = Math.max(1, Math.ceil(filteredEvents.length / eventsPerPage));
  const pagedEvents = filteredEvents.slice(
    (eventsPage - 1) * eventsPerPage,
    eventsPage * eventsPerPage
  );

  const traditionChartData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredEvents.forEach((ev) => {
      counts.set(ev.tradition, (counts.get(ev.tradition) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [filteredEvents]);

  const vendorCategoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredVendors.forEach((v) => {
      counts.set(v.category, (counts.get(v.category) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [filteredVendors]);

  const handleExportCsv = () => {
    const rows = [
      ['Title', 'Type', 'Tradition', 'City', 'Country', 'Date', 'Venue', 'Confirmed Guests', 'Waiting', 'Status'].join(','),
      ...filteredEvents.map((ev) =>
        [
          `"${ev.title.replace(/"/g, '""')}"`,
          `"${ev.eventTypeLabel}"`,
          `"${ev.tradition}"`,
          `"${ev.city}"`,
          `"${inferCountryFromCity(ev.city)}"`,
          `"${ev.date}"`,
          `"${ev.venue.replace(/"/g, '""')}"`,
          ev.confirmedGuests,
          ev.pendingGuests,
          ev.status,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'gettogether-events-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Events CSV report exported.');
  };

  const handleExportVendorsCsv = () => {
    const rows = [
      ['Partner', 'Category', 'City', 'Owner', 'Phone', 'Plan', 'Status'].join(','),
      ...filteredVendors.map((v) =>
        [
          `"${v.name.replace(/"/g, '""')}"`,
          `"${v.category}"`,
          `"${v.city}"`,
          `"${v.ownerName}"`,
          `"${v.phone}"`,
          `"${v.plan}"`,
          v.status,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'gettogether-providers-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Service Providers CSV report exported.');
  };

  const handleExportReferralsCsv = () => {
    const refs = data?.referrals ?? [];
    const rows = [
      ['Referred Studio / Host', 'Type', 'City', 'Phone', 'Date', 'Status', 'Commission PKR'].join(','),
      ...refs.map((r) =>
        [
          `"${r.referredName.replace(/"/g, '""')}"`,
          `"${r.referralType}"`,
          `"${r.city}"`,
          `"${r.phone}"`,
          `"${r.date}"`,
          `"${r.status}"`,
          r.commissionPkr,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'gettogether-earnings-ledger.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Earnings & Referrals CSV exported.');
  };

  // =========================================================================
  // ISOLATED SUPER ADMIN SIGN-IN SCREEN (ONLY ON /admin & /addmin)
  // =========================================================================
  if (!adminUser && !embedded) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#faf6f4] py-10 md:py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-white border border-[#e8dfe0] rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-[#4a0c16] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#dcba6d]/15 border border-[#dcba6d]/45 flex items-center justify-center text-[#dcba6d]">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#dcba6d] mb-1">
                  GetTogether &middot; Executive Console
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                  Super Admin Sign In
                </h1>
                <p className="mt-2.5 text-xs sm:text-sm text-[#ecd9e0] leading-relaxed">
                  Dedicated governance portal at <span className="font-mono text-[#dcba6d]">/admin</span> —
                  completely isolated from Host, Guest &amp; Partner user accounts.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-[#ebd8de] pt-4 border-t border-white/15">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#dcba6d] shrink-0" />
                <span>Featured showcase template pins</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#dcba6d] shrink-0" />
                <span>Service provider verification &amp; plans</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#dcba6d] shrink-0" />
                <span>Android App Links &amp; partner ledger</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1e1719]">
                Verify Administrator Access
              </h2>
              <p className="text-xs sm:text-sm text-[#5c5054] mt-1">
                Enter your AppsNation Super Admin email and security passkey to continue.
              </p>
            </div>

            <form onSubmit={handleAdminSignIn} className="space-y-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[#5c5054] mb-1.5">
                  Admin Email Address
                </span>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@appsnation.net"
                  className="w-full px-4 py-3 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                />
              </label>

              <label className="block">
                <span className="flex items-center justify-between text-xs font-semibold text-[#5c5054] mb-1.5">
                  <span>Security Passkey</span>
                  <span className="font-mono text-[11px] text-[#6d1220]">
                    Demo Key: GT-ADMIN-2026
                  </span>
                </span>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#5c5054] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    required
                    value={adminPasskey}
                    onChange={(e) => setAdminPasskey(e.target.value)}
                    placeholder="Enter admin passkey"
                    className="w-full pl-10 pr-4 py-3 text-sm font-mono bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </div>
              </label>

              {authError && (
                <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/25 rounded-xl px-4 py-2.5">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-maroon-gradient text-white text-sm font-bold hover:brightness-110 transition-editorial cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
              >
                <Lock className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                <span>{authBusy ? 'Verifying Credentials...' : 'Sign In to Super Admin'}</span>
              </button>
            </form>

            <div className="pt-4 border-t border-[#e8dfe0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5c5054]">
              <span>Looking for Host / Guest / Vendor Workspace?</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onNavigateApp}
                  className="font-semibold text-[#6d1220] hover:underline cursor-pointer"
                >
                  User Login &rarr;
                </button>
                <button
                  type="button"
                  onClick={onNavigateLanding}
                  className="font-medium text-[#5c5054] hover:text-[#1e1719] cursor-pointer"
                >
                  Home Showcase
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const selectSection = (sectionId: AdminSectionId) => {
    setActiveSection(sectionId);
    setMobileMenuOpen(false);
  };

  const renderSidebarInner = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#e8dfe0]">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-[#e8dfe0] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => selectSection('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <GetTogetherAppIcon size="sm" />
          <div>
            <div className="font-serif text-base font-bold text-[#211a1c] leading-tight">
              GetTogether
            </div>
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#c19a4b]">
              Executive Console
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5c5054] hover:bg-[#faf6f4] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Stack */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#6d1220] text-white font-semibold shadow-xs'
                  : 'text-[#3a2f32] hover:bg-[#faf6f4] hover:text-[#6d1220]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${active ? 'text-[#dcba6d]' : 'text-[#6d1220]/70'}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Admin Identity + Lock Button */}
      <div className="p-3.5 border-t border-[#e8dfe0] space-y-2.5 bg-[#fdfbfa]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#6d1220] text-white font-bold text-xs flex items-center justify-center shrink-0">
            A
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#211a1c] truncate">
              Super Admin &middot; {adminUser?.email ?? 'admin@appsnation.net'}
            </div>
            <div className="text-[10px] text-[#5e5257] font-mono">
              v{data?.buildVersion ?? 18} &middot; {data?.packageId ?? 'net.appsnation.gettogether'}
            </div>
          </div>
        </div>

        {!embedded && (
          <button
            type="button"
            onClick={handleAdminLogout}
            className="w-full py-2 px-3 rounded-full border border-[#6d1220]/45 text-[#6d1220] bg-white hover:bg-[#fdf0f3] text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lock dashboard</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={
        embedded
          ? 'flex flex-col lg:flex-row border border-[#e8dfe0] rounded-2xl overflow-hidden bg-[#faf6f4] min-h-[720px]'
          : 'min-h-screen bg-[#faf6f4] flex flex-col lg:flex-row'
      }
    >
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0 sticky top-0 h-screen">
        {renderSidebarInner()}
      </aside>

      {/* Mobile Header Strip + Slide-Out Sidebar Drawer */}
      <div className="lg:hidden bg-white border-b border-[#e8dfe0] px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-30">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] text-xs font-semibold text-[#4a0c16] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>

        <div className="flex items-center gap-2">
          <GetTogetherAppIcon size="xs" />
          <div className="font-serif text-base font-bold text-[#6d1220]">
            GetTogether Admin
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          disabled={busyAction === 'reset'}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#6d1220] text-white text-[11px] font-semibold cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${busyAction === 'reset' ? 'animate-spin' : ''}`} />
          <span>Seed</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[260px] h-full shadow-2xl">{renderSidebarInner()}</div>
          <div
            className="flex-1 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="max-w-[1140px] mx-auto space-y-6">
          {/* Top Global Filter Bar + Quick Utility Row */}
          <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="block">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5e5257] mb-1.5">
                  Country
                </span>
                <select
                  value={countryFilter}
                  onChange={(e) => {
                    setCountryFilter(e.target.value);
                    setEventsPage(1);
                  }}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#e8dfe0] rounded-xl text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                >
                  <option value="All countries">All countries</option>
                  <option value="Pakistan">Pakistan</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="India">India</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5e5257] mb-1.5">
                  Location (City)
                </span>
                <select
                  value={cityFilter}
                  onChange={(e) => {
                    setCityFilter(e.target.value);
                    setEventsPage(1);
                  }}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#e8dfe0] rounded-xl text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                >
                  <option value="All cities">All cities</option>
                  {allCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5e5257] mb-1.5">
                  Service Category
                </span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#e8dfe0] rounded-xl text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                >
                  <option value="All services">All services</option>
                  <option value="Venue">Venue</option>
                  <option value="Catering">Catering</option>
                  <option value="Decor">Decor</option>
                  <option value="Photography">Photography</option>
                  <option value="Makeup">Makeup</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <div className="text-[#5e5257]">
                Showing:{' '}
                <span className="font-semibold text-[#6d1220]">
                  {countryFilter} &middot; {cityFilter} &middot; {categoryFilter}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(countryFilter !== 'All countries' ||
                  cityFilter !== 'All cities' ||
                  categoryFilter !== 'All services') && (
                  <button
                    type="button"
                    onClick={() => {
                      setCountryFilter('All countries');
                      setCityFilter('All cities');
                      setCategoryFilter('All services');
                    }}
                    className="px-3 py-1 rounded-full border border-[#e8dfe0] text-[11px] font-semibold text-[#6d1220] hover:bg-[#faf6f4] cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetDemo}
                  disabled={busyAction === 'reset'}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-gradient text-[#2d1a04] text-[11px] font-bold hover:brightness-105 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${busyAction === 'reset' ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Re-Seed Demo Data</span>
                </button>

                {!embedded && (
                  <button
                    type="button"
                    onClick={onNavigateApp}
                    className="px-3 py-1 rounded-full border border-[#6d1220]/30 text-[11px] font-semibold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                  >
                    Open Host App
                  </button>
                )}
              </div>
            </div>
          </div>

          {notice && (
            <div className="bg-[#ecfdf5] border border-[#0e7a5f]/35 text-[#0e7a5f] rounded-xl px-5 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 1: PLATFORM OVERVIEW                                   */}
          {/* ============================================================== */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#4a0c16]">
                  Platform Overview
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Latest data &middot; All services, prices, users and events across GetTogether
                </p>

                {/* Sub-tabs: Summary | Charts & breakdown */}
                <div className="mt-4 flex items-center gap-6 border-b border-[#e8dfe0]">
                  <button
                    type="button"
                    onClick={() => setOverviewSubTab('summary')}
                    className={`pb-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
                      overviewSubTab === 'summary'
                        ? 'border-[#6d1220] text-[#4a0c16]'
                        : 'border-transparent text-[#5e5257] hover:text-[#211a1c]'
                    }`}
                  >
                    Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverviewSubTab('charts')}
                    className={`pb-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
                      overviewSubTab === 'charts'
                        ? 'border-[#6d1220] text-[#4a0c16]'
                        : 'border-transparent text-[#5e5257] hover:text-[#211a1c]'
                    }`}
                  >
                    Charts &amp; breakdown
                  </button>
                </div>
              </div>

              {overviewSubTab === 'summary' ? (
                <>
                  {/* 4 Main KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#5e5257]">
                        Total Users
                      </div>
                      <div className="mt-1.5 font-serif text-3xl font-bold text-[#211a1c] tabular-nums">
                        {data?.kpis.totalUsersCount ?? 0}
                      </div>
                      <div className="mt-2 text-xs font-semibold text-[#0e7a5f]">
                        &#9650; {data?.kpis.confirmedRsvpSeats ?? 0} RSVP seats confirmed
                      </div>
                    </div>

                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#5e5257]">
                        Events Created
                      </div>
                      <div className="mt-1.5 font-serif text-3xl font-bold text-[#211a1c] tabular-nums">
                        {filteredEvents.length}
                      </div>
                      <div className="mt-2 text-xs font-semibold text-[#0e7a5f]">
                        &#9650; {filteredEvents.filter((e) => e.status === 'published').length} live invitations
                      </div>
                    </div>

                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#5e5257]">
                        Providers
                      </div>
                      <div className="mt-1.5 font-serif text-3xl font-bold text-[#211a1c] tabular-nums">
                        {filteredVendors.length}
                      </div>
                      <div className="mt-2 text-xs text-[#5e5257]">
                        {filteredVendors.filter((v) => v.status === 'Pending Review').length} pending approval
                      </div>
                    </div>

                    <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#5e5257]">
                        Revenue (PKR)
                      </div>
                      <div className="mt-1.5 font-serif text-3xl font-bold text-[#6d1220] tabular-nums">
                        PKR {(data?.kpis.subscriptionRevenuePkr ?? 0).toLocaleString()}
                      </div>
                      <div className="mt-2 text-xs text-[#5e5257]">
                        Subscriptions &amp; Partner Ad Campaigns
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#5e5257]">
                    Earnings come only from subscriptions and campaigns — no commission on gifts, bookings or anything else; all payments happen in cash, outside the app.
                  </p>

                  {/* Recent Events + Integrations */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Recent Events Card */}
                    <div className="lg:col-span-7 bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="font-serif text-lg font-bold text-[#4a0c16]">
                          Recent Events
                        </h2>
                        <button
                          type="button"
                          onClick={() => selectSection('events')}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#6d1220]/35 text-xs font-semibold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                        >
                          <span>View all events</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#e8dfe0] text-[11px] font-semibold text-[#5e5257]">
                              <th className="py-2.5 pr-3">Event</th>
                              <th className="py-2.5 px-3">Type</th>
                              <th className="py-2.5 px-3">City</th>
                              <th className="py-2.5 pl-3 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f1eaec] text-xs sm:text-sm">
                            {filteredEvents.slice(0, 6).map((ev) => (
                              <tr key={ev.id} className="hover:bg-[#fdfbfa]">
                                <td className="py-3 pr-3 font-semibold text-[#211a1c]">
                                  {ev.couple || ev.title}
                                </td>
                                <td className="py-3 px-3 text-[#5e5257]">{ev.eventTypeLabel}</td>
                                <td className="py-3 px-3 text-[#5e5257]">{ev.city}</td>
                                <td className="py-3 pl-3 text-right">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                      ev.status === 'published'
                                        ? 'bg-[#ecfdf5] text-[#0e7a5f]'
                                        : 'bg-[#fef3c7] text-[#b45309]'
                                    }`}
                                  >
                                    {ev.status === 'published' ? 'Live' : 'Draft'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                            {filteredEvents.length === 0 && (
                              <tr>
                                <td colSpan={4} className="py-8 text-center text-xs text-[#5e5257]">
                                  No events match the active Country/City filter.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Integrations Status Card */}
                    <div className="lg:col-span-5 bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="font-serif text-lg font-bold text-[#4a0c16]">
                          Integrations
                        </h2>
                        <button
                          type="button"
                          onClick={() => selectSection('integrations')}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#6d1220]/35 text-xs font-semibold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                        >
                          <span>Manage</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {integrations.map((intItem) => (
                          <button
                            key={intItem.id}
                            type="button"
                            onClick={() => selectSection('integrations')}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#e8dfe0] bg-[#fdfbfa] hover:border-[#6d1220]/40 text-xs text-[#3a2f32] cursor-pointer"
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                intItem.configured ? 'bg-[#0e7a5f]' : 'bg-[#c4b5b8]'
                              }`}
                            />
                            <span>
                              {intItem.name} &middot;{' '}
                              <span
                                className={
                                  intItem.configured
                                    ? 'font-semibold text-[#0e7a5f]'
                                    : 'text-[#5e5257]'
                                }
                              >
                                {intItem.configured ? 'Connected' : 'Not set up'}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* Overview -> Charts & Breakdown Sub-tab */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
                    <h3 className="font-serif text-lg font-bold text-[#4a0c16] flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#6d1220]" />
                      <span>Events by Tradition</span>
                    </h3>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={traditionChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ea" />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5e5257' }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5e5257' }} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#6d1220" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
                    <h3 className="font-serif text-lg font-bold text-[#4a0c16] flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#c19a4b]" />
                      <span>Providers by Category</span>
                    </h3>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={vendorCategoryChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ea" />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5e5257' }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5e5257' }} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#c19a4b" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 2: EVENTS FULL TABLE & DATE FILTERS                    */}
          {/* ============================================================== */}
          {activeSection === 'events' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#4a0c16]">
                  Events
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Every event in {countryFilter} &middot; {cityFilter} &middot; {categoryFilter} —
                  newest first. Search by title, type or city.
                </p>
              </div>

              {/* Search & Per-Page Row */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <select
                  value={eventsPerPage}
                  onChange={(e) => {
                    setEventsPerPage(Number(e.target.value));
                    setEventsPage(1);
                  }}
                  className="h-11 px-3.5 text-sm bg-white border border-[#e8dfe0] rounded-xl text-[#211a1c] sm:w-[130px]"
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>

                <div className="flex-1 flex items-center bg-white border border-[#e8dfe0] rounded-full overflow-hidden pl-4 pr-1.5 py-1 shadow-xs">
                  <Search className="w-4 h-4 text-[#5e5257] shrink-0 mr-2" />
                  <input
                    type="text"
                    value={eventsSearchDraft}
                    onChange={(e) => setEventsSearchDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setEventsSearchApplied(eventsSearchDraft);
                        setEventsPage(1);
                      }
                    }}
                    placeholder="Search title, couple, ceremony type or city..."
                    className="flex-1 text-sm bg-transparent focus:outline-none text-[#211a1c]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setEventsSearchApplied(eventsSearchDraft);
                      setEventsPage(1);
                    }}
                    className="px-6 py-2 rounded-full bg-[#6d1220] text-white text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* From / To Date Filters */}
              <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 flex flex-col md:flex-row md:items-end gap-3 shadow-xs">
                <label className="flex-1 block">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5e5257] mb-1">
                    From
                  </span>
                  <input
                    type="date"
                    value={dateFromDraft}
                    onChange={(e) => setDateFromDraft(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#fdfbfa] border border-[#e8dfe0] rounded-xl text-[#211a1c]"
                  />
                </label>

                <label className="flex-1 block">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5e5257] mb-1">
                    To
                  </span>
                  <input
                    type="date"
                    value={dateToDraft}
                    onChange={(e) => setDateToDraft(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#fdfbfa] border border-[#e8dfe0] rounded-xl text-[#211a1c]"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDateFromApplied(dateFromDraft);
                      setDateToApplied(dateToDraft);
                      setEventsPage(1);
                    }}
                    className="h-10 px-5 rounded-full border border-[#6d1220]/40 text-xs font-semibold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                  >
                    Apply dates
                  </button>
                  {(dateFromApplied || dateToApplied || eventsSearchApplied) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDateFromDraft('');
                        setDateToDraft('');
                        setDateFromApplied('');
                        setDateToApplied('');
                        setEventsSearchDraft('');
                        setEventsSearchApplied('');
                      }}
                      className="h-10 px-4 rounded-full border border-[#e8dfe0] text-xs font-medium text-[#5e5257] hover:bg-[#faf6f4] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Events Table */}
              <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#fdfbfa] border-b border-[#e8dfe0] text-[10px] font-bold uppercase tracking-wider text-[#5e5257]">
                        <th className="py-3.5 px-4">Title</th>
                        <th className="py-3.5 px-3">Type</th>
                        <th className="py-3.5 px-3">Religion</th>
                        <th className="py-3.5 px-3">Country</th>
                        <th className="py-3.5 px-3">City</th>
                        <th className="py-3.5 px-3">Date</th>
                        <th className="py-3.5 px-3">Venue</th>
                        <th className="py-3.5 px-3 text-right">Guests</th>
                        <th className="py-3.5 px-3 text-right">Waiting</th>
                        <th className="py-3.5 px-3">Owner</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1eaec] text-xs sm:text-[13px]">
                      {pagedEvents.map((ev: AppEventRecord) => (
                        <tr key={ev.id} className="hover:bg-[#fdfbfa]">
                          <td className="py-3.5 px-4 font-semibold text-[#211a1c]">
                            <div>{ev.couple || ev.title}</div>
                            <div className="font-mono text-[10px] text-[#5e5257]">
                              {ev.eventCode}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-[#3a2f32]">{ev.eventTypeLabel}</td>
                          <td className="py-3.5 px-3 text-[#5e5257] lowercase">{ev.tradition}</td>
                          <td className="py-3.5 px-3 text-[#5e5257]">
                            {inferCountryFromCity(ev.city)}
                          </td>
                          <td className="py-3.5 px-3 text-[#5e5257]">{ev.city}</td>
                          <td className="py-3.5 px-3 text-[#3a2f32] whitespace-nowrap">{ev.date}</td>
                          <td className="py-3.5 px-3 text-[#3a2f32]">{ev.venue}</td>
                          <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#0e7a5f] tabular-nums">
                            {ev.confirmedGuests}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-[#5e5257] tabular-nums">
                            {ev.pendingGuests}
                          </td>
                          <td className="py-3.5 px-3 text-[#3a2f32]">
                            {ev.welcomeMembers[0]?.name ?? 'Host Account'}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyAction === ev.id}
                                onClick={() => void handleToggleEventLive(ev)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                  ev.status === 'published'
                                    ? 'bg-[#ecfdf5] text-[#0e7a5f] border border-[#0e7a5f]/30'
                                    : 'bg-[#fef3c7] text-[#b45309] border border-[#b45309]/30'
                                }`}
                              >
                                <Power className="w-3 h-3" />
                                <span>{ev.status === 'published' ? 'Live' : 'Draft'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyAction === ev.id}
                                onClick={() => void handleDeleteAdminEvent(ev)}
                                aria-label={`Delete ${ev.couple}`}
                                className="p-1.5 rounded-lg text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-4 py-3 border-t border-[#e8dfe0] flex items-center justify-center gap-3 text-xs text-[#5e5257]">
                  <button
                    type="button"
                    disabled={eventsPage <= 1}
                    onClick={() => setEventsPage((p) => Math.max(1, p - 1))}
                    className="px-3.5 py-1.5 rounded-full border border-[#e8dfe0] disabled:opacity-45 hover:border-[#6d1220] cursor-pointer"
                  >
                    &lt; Prev
                  </button>
                  <span>
                    Showing {pagedEvents.length === 0 ? 0 : (eventsPage - 1) * eventsPerPage + 1}
                    &ndash;
                    {(eventsPage - 1) * eventsPerPage + pagedEvents.length} of{' '}
                    {filteredEvents.length} &middot; Page {eventsPage} of {totalEventPages}
                  </span>
                  <button
                    type="button"
                    disabled={eventsPage >= totalEventPages}
                    onClick={() => setEventsPage((p) => Math.min(totalEventPages, p + 1))}
                    className="px-3.5 py-1.5 rounded-full border border-[#e8dfe0] disabled:opacity-45 hover:border-[#6d1220] cursor-pointer"
                  >
                    Next &gt;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 3: CALENDAR                                            */}
          {/* ============================================================== */}
          {activeSection === 'calendar' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">Event Calendar</h1>
                  <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                    Upcoming scheduled ceremonies and live host events — export any ceremony to calendar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#e8dfe0] bg-white text-xs font-bold text-[#6d1220] hover:border-[#6d1220] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Schedule CSV</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#6d1220]">
                          <CalendarDays className="w-3.5 h-3.5" />
                          <span>{ev.date}</span>
                        </span>
                        <span className="font-mono text-[11px] text-[#5e5257]">{ev.eventCode}</span>
                      </div>
                      <h3 className="font-serif text-base font-bold text-[#211a1c]">{ev.title}</h3>
                      <p className="text-xs text-[#5e5257]">
                        {ev.venue} &middot; {ev.city}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-[#f1eaec] text-[11px] flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0e7a5f] tabular-nums">
                        {ev.functions.filter((f) => f.enabled).length} ceremonies &middot;{' '}
                        {ev.confirmedGuests} seats
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          downloadEventCalendarIcs(ev);
                          showToast(`Downloaded .ics calendar invite for ${ev.couple}.`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#faf6f4] border border-[#e8dfe0] font-semibold text-[#6d1220] hover:border-[#6d1220] cursor-pointer"
                      >
                        + .ics
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 4: EVENTS MAP (INTERACTIVE LIVE OSM EXPLORER)          */}
          {/* ============================================================== */}
          {activeSection === 'map' && (() => {
            const focusedMapEv =
              filteredEvents.find((e) => e.id === selectedMapEventId) ?? filteredEvents[0];
            return (
              <div className="space-y-5">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                    Interactive Events Map
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                    Click any celebration venue below to focus coordinates and inspect live map pins.
                  </p>
                </div>

                {focusedMapEv && (
                  <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12">
                    <div className="lg:col-span-7 h-72 lg:h-80 bg-[#faf6f4]">
                      <iframe
                        title={`${focusedMapEv.venue} venue map`}
                        src={buildOsmEmbedUrl(focusedMapEv.mapLat, focusedMapEv.mapLng)}
                        className="w-full h-full border-0"
                        loading="lazy"
                      />
                    </div>
                    <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-[#6d1220]">
                          {focusedMapEv.city}, {inferCountryFromCity(focusedMapEv.city)} &middot;{' '}
                          {focusedMapEv.eventCode}
                        </div>
                        <h3 className="font-serif text-xl font-bold text-[#211a1c]">
                          {focusedMapEv.title}
                        </h3>
                        <p className="text-xs text-[#5e5257]">{focusedMapEv.venue}</p>
                        <div className="font-mono text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl px-3 py-2 text-[#4a0c16] tabular-nums">
                          Lat {focusedMapEv.mapLat.toFixed(4)}° N &middot; Lng{' '}
                          {focusedMapEv.mapLng.toFixed(4)}° E
                        </div>
                      </div>
                      <a
                        href={buildDirectionsUrl(
                          focusedMapEv.venue,
                          focusedMapEv.mapLat,
                          focusedMapEv.mapLng
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#dcba6d]" />
                        <span>Open Directions in Google Maps</span>
                      </a>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredEvents.map((ev) => {
                    const activePin = focusedMapEv?.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedMapEventId(ev.id)}
                        className={`text-left rounded-2xl p-5 shadow-xs flex items-start justify-between gap-4 border cursor-pointer transition-colors ${
                          activePin
                            ? 'bg-[#fdf8f5] border-[#6d1220] ring-1 ring-[#6d1220]'
                            : 'bg-white border-[#e8dfe0] hover:border-[#c19a4b]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#6d1220]">
                            {ev.city}, {inferCountryFromCity(ev.city)}
                          </div>
                          <h3 className="font-serif text-lg font-bold text-[#211a1c] mt-0.5">
                            {ev.title}
                          </h3>
                          <p className="text-xs text-[#5e5257] mt-1">{ev.venue}</p>
                        </div>
                        <div className="text-right font-mono text-[11px] bg-[#faf6f4] border border-[#e8dfe0] px-3 py-2 rounded-xl text-[#4a0c16] shrink-0 tabular-nums">
                          <div>{ev.mapLat.toFixed(4)}° N</div>
                          <div>{ev.mapLng.toFixed(4)}° E</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* SECTION 5: USERS (SEARCH & ROLE MODERATION)                    */}
          {/* ============================================================== */}
          {activeSection === 'users' && (() => {
            const q = usersSearch.trim().toLowerCase();
            const hostUsers = filteredEvents.flatMap((ev) =>
              ev.welcomeMembers.map((m) => ({
                id: m.id,
                name: m.name,
                roleType: 'host' as const,
                roleLabel: m.role,
                context: `${ev.title} (${ev.city})`,
                phone: m.phone,
              }))
            );
            const vendorUsers = filteredVendors.map((v) => ({
              id: v.id,
              name: v.ownerName,
              roleType: 'vendor' as const,
              roleLabel: 'Vendor Partner',
              context: `${v.name} (${v.city})`,
              phone: v.phone,
            }));
            const combinedUsers = [...hostUsers, ...vendorUsers].filter((u) => {
              if (usersRoleFilter !== 'all' && u.roleType !== usersRoleFilter) return false;
              if (!q) return true;
              return `${u.name} ${u.roleLabel} ${u.context} ${u.phone}`.toLowerCase().includes(q);
            });
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                      Platform Users ({combinedUsers.length})
                    </h1>
                    <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                      Search hosts, welcome committee organizers, and verified partner owners.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'host', 'vendor'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setUsersRoleFilter(r)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                          usersRoleFilter === r
                            ? 'bg-[#6d1220] text-white'
                            : 'bg-white border border-[#e8dfe0] text-[#5e5257]'
                        }`}
                      >
                        {r === 'all' ? 'All Roles' : r === 'host' ? 'Host Leads' : 'Vendor Partners'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#5e5257] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={usersSearch}
                    onChange={(e) => setUsersSearch(e.target.value)}
                    placeholder="Search user name, role, city, or phone..."
                    className="w-full pl-10 pr-4 h-11 text-sm bg-white border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </div>

                <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#fdfbfa] border-b border-[#e8dfe0] text-[11px] font-bold uppercase tracking-wider text-[#5e5257]">
                          <th className="py-3 px-5">Name</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">City / Event</th>
                          <th className="py-3 px-4">Contact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1eaec] text-xs sm:text-sm">
                        {combinedUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-[#fdfbfa]">
                            <td className="py-3 px-5 font-semibold text-[#211a1c]">{u.name}</td>
                            <td
                              className={`py-3 px-4 font-medium ${
                                u.roleType === 'host' ? 'text-[#6d1220]' : 'text-[#0e7a5f]'
                              }`}
                            >
                              {u.roleLabel}
                            </td>
                            <td className="py-3 px-4 text-[#5e5257]">{u.context}</td>
                            <td className="py-3 px-4 font-mono text-[#5e5257] tabular-nums">
                              {u.phone}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* SECTION 6: PROVIDERS (ONBOARD + MODERATE PARTNERS)             */}
          {/* ============================================================== */}
          {activeSection === 'providers' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                    Service Providers &amp; Verification
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                    Onboard studios, approve venues &amp; caterers, and manage package tiers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddVendor((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5 text-[#dcba6d]" />
                  <span>{showAddVendor ? 'Close Form' : 'Add Partner Studio'}</span>
                </button>
              </div>

              {showAddVendor && (
                <form
                  onSubmit={(e) => void handleAddVendorSubmit(e)}
                  className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs space-y-3"
                >
                  <div className="font-serif text-base font-bold text-[#4a0c16]">
                    Onboard New Verified Partner
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={newVendorName}
                      onChange={(e) => setNewVendorName(e.target.value)}
                      placeholder="Business / Studio Name *"
                      className="h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      value={newVendorOwner}
                      onChange={(e) => setNewVendorOwner(e.target.value)}
                      placeholder="Owner Full Name *"
                      className="h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    />
                    <input
                      type="text"
                      value={newVendorPhone}
                      onChange={(e) => setNewVendorPhone(e.target.value)}
                      placeholder="Phone (+92 ...)"
                      className="h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                    />
                    <select
                      value={newVendorCategory}
                      onChange={(e) => setNewVendorCategory(e.target.value)}
                      className="h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    >
                      <option>Marquee &amp; Banquet Hall</option>
                      <option>Catering &amp; Live Kitchen</option>
                      <option>Photography &amp; Cinema</option>
                      <option>Bridal Makeup &amp; Hair</option>
                      <option>Floral &amp; Stage Decor</option>
                    </select>
                    <select
                      value={newVendorCity}
                      onChange={(e) => setNewVendorCity(e.target.value)}
                      className="h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                    >
                      {allCities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={busyAction === 'add-vendor'}
                      className="h-10 px-5 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer"
                    >
                      {busyAction === 'add-vendor' ? 'Saving...' : 'Approve & Publish Partner'}
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#fdf8f5] border-b border-[#e9e1e2] text-[11px] font-semibold text-[#5e5257] uppercase tracking-wider">
                        <th className="py-3 px-5">Business / Studio</th>
                        <th className="py-3 px-4">Category &amp; City</th>
                        <th className="py-3 px-4">Owner</th>
                        <th className="py-3 px-4">Plan &amp; Slots</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-5 text-right">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e9e1e2] text-sm">
                      {filteredVendors.map((vendor) => (
                        <tr key={vendor.id} className="hover:bg-[#fdf8f5]/70 transition-colors">
                          <td className="py-3.5 px-5 font-semibold text-[#211a1c]">
                            <div>{vendor.name}</div>
                            <div className="text-[11px] font-normal text-[#5e5257]">
                              {(vendor.servicePackages ?? []).length} published packages
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#5e5257]">
                            {vendor.category} &middot; {vendor.city}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#211a1c]">
                            <div>{vendor.ownerName}</div>
                            <div className="font-mono text-[#5e5257] tabular-nums">
                              {vendor.phone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-[#6d1220]">
                            <div>{vendor.plan}</div>
                            <div className="text-[11px] text-[#5e5257]">
                              Limit: {vendor.concurrentLimit ?? 2} services
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold">
                            <span
                              className={
                                vendor.status === 'Approved'
                                  ? 'text-[#0e7a5f]'
                                  : vendor.status === 'Pending Review'
                                  ? 'text-[#b45309]'
                                  : 'text-[#6d1220]'
                              }
                            >
                              {vendor.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyAction === vendor.id}
                                onClick={() => handleVendorStatus(vendor.id, 'Approved')}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0e7a5f] text-white hover:brightness-110 cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={busyAction === vendor.id}
                                onClick={() => handleVendorStatus(vendor.id, 'Suspended')}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#e9e1e2] text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                              >
                                Suspend
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 7: PACKAGES & TEMPLATE PIN MANAGER                     */}
          {/* ============================================================== */}
          {activeSection === 'packages' && (() => {
            const q = templateSearch.trim().toLowerCase();
            const matchingTemplates = (data?.templates ?? []).filter(
              (tpl) =>
                !q ||
                tpl.themeName.toLowerCase().includes(q) ||
                tpl.tradition.toLowerCase().includes(q) ||
                tpl.eventTitle.toLowerCase().includes(q)
            );
            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                      Packages &amp; Showcase Template PIN Manager
                    </h1>
                    <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                      Pin featured invitation designs for Event Studio and audit vendor service packages.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#5e5257] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder="Filter card templates..."
                      className="w-full pl-9 pr-3 h-10 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                    />
                  </div>
                </div>

                <div className="bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-[#e9e1e2] flex items-center justify-between gap-3">
                    <h2 className="font-serif text-lg font-bold text-[#211a1c] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
                      <span>Featured Template Pins</span>
                    </h2>
                    <span className="font-mono text-xs font-semibold text-[#6d1220] tabular-nums">
                      {data?.kpis.pinnedTemplateCount ?? 0} Pinned
                    </span>
                  </div>

                  <div className="divide-y divide-[#e9e1e2]">
                    {matchingTemplates.slice(0, 24).map((tpl) => (
                      <div
                        key={tpl.id}
                        className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#fdf8f5]/70 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#211a1c] truncate">
                            {tpl.themeName}
                          </div>
                          <div className="text-xs text-[#5e5257] flex items-center gap-1.5">
                            <span>{tpl.tradition}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{tpl.eventTitle}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span className="font-mono text-[10px]">{tpl.designStyle}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={busyAction === tpl.id}
                          onClick={() => handleTogglePin(tpl.id, tpl.pinned)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                            tpl.pinned
                              ? 'bg-[#6d1220] text-white hover:brightness-110'
                              : 'bg-[#fdf8f5] text-[#5e5257] border border-[#e9e1e2] hover:border-[#6d1220]'
                          }`}
                        >
                          {tpl.pinned ? (
                            <>
                              <Pin className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
                              <span>PINNED</span>
                            </>
                          ) : (
                            <>
                              <PinOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Pin</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* SECTION 8: SUBSCRIPTIONS (INTERACTIVE TIER ASSIGNMENT)         */}
          {/* ============================================================== */}
          {activeSection === 'subscriptions' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                  Vendor Subscriptions &amp; Tier Rules
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Starter allows 2 active services concurrently; Growth &amp; Royal expand multi-service publishing.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    tier: 'Free Starter',
                    price: 'PKR 0 / mo',
                    slots: '2 Concurrent Services',
                    vendorsCount: filteredVendors.filter((v) => (v.concurrentLimit ?? 2) <= 2).length,
                  },
                  {
                    tier: 'Growth Plan',
                    price: 'PKR 4,500 / mo',
                    slots: '5 Concurrent Services',
                    vendorsCount: filteredVendors.filter((v) => v.concurrentLimit === 5).length,
                  },
                  {
                    tier: 'Royal Unlimited',
                    price: 'PKR 12,000 / mo',
                    slots: '12 Concurrent Services',
                    vendorsCount: filteredVendors.filter((v) => (v.concurrentLimit ?? 0) >= 12).length,
                  },
                ].map((plan) => (
                  <div
                    key={plan.tier}
                    className="bg-white border border-[#e8dfe0] rounded-2xl p-6 shadow-xs space-y-2"
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-[#c19a4b]">
                      {plan.slots}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#4a0c16]">{plan.tier}</h3>
                    <div className="font-mono text-base font-bold text-[#211a1c] tabular-nums">
                      {plan.price}
                    </div>
                    <div className="pt-2 border-t border-[#f1eaec] text-xs text-[#5e5257]">
                      {plan.vendorsCount} active partners on this tier
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 border-b border-[#e8dfe0] font-serif text-base font-bold text-[#211a1c]">
                  Assign Partner Tiers
                </div>
                <div className="divide-y divide-[#f1eaec]">
                  {filteredVendors.map((v) => (
                    <div
                      key={v.id}
                      className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#211a1c]">{v.name}</div>
                        <div className="text-[#5e5257]">
                          {v.city} &middot; Current: {v.plan}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: 'Free (2)', plan: 'Free Starter (2 Services)', limit: 2 },
                          { label: 'Growth (5)', plan: 'Growth Plan (5 Services)', limit: 5 },
                          { label: 'Royal (12)', plan: 'Royal Unlimited (12 Services)', limit: 12 },
                        ].map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            disabled={busyAction === v.id}
                            onClick={() => void handleVendorPlanChange(v.id, opt.plan, opt.limit)}
                            className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                              (v.concurrentLimit ?? 2) === opt.limit
                                ? 'bg-[#6d1220] text-white'
                                : 'bg-[#faf6f4] border border-[#e8dfe0] text-[#5e5257] hover:border-[#6d1220]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 9: CAMPAIGNS / ADS (FULL CREATE, PAUSE, DELETE)        */}
          {/* ============================================================== */}
          {activeSection === 'campaigns' && (() => {
            const campaigns = data?.campaigns ?? [];
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                      Local Search Ads &amp; Campaigns
                    </h1>
                    <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                      Create, pause, or retire sponsored directory boosts across Pakistan &amp; UAE.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddCampaign((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#dcba6d]" />
                    <span>{showAddCampaign ? 'Close' : 'Launch Campaign'}</span>
                  </button>
                </div>

                {showAddCampaign && (
                  <form
                    onSubmit={(e) => void handleCreateCampaign(e)}
                    className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
                  >
                    <label className="block">
                      <span className="block text-[10px] font-bold uppercase text-[#5e5257] mb-1">
                        Vendor Partner
                      </span>
                      <select
                        value={cmpVendorName}
                        onChange={(e) => setCmpVendorName(e.target.value)}
                        className="w-full h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                      >
                        {(data?.vendors ?? []).map((v) => (
                          <option key={v.id} value={v.name}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-[10px] font-bold uppercase text-[#5e5257] mb-1">
                        City
                      </span>
                      <select
                        value={cmpCity}
                        onChange={(e) => setCmpCity(e.target.value)}
                        className="w-full h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                      >
                        {allCities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-[10px] font-bold uppercase text-[#5e5257] mb-1">
                        Placement
                      </span>
                      <select
                        value={cmpPlacement}
                        onChange={(e) =>
                          setCmpPlacement(e.target.value as AdminCampaignRecord['placement'])
                        }
                        className="w-full h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                      >
                        <option value="Featured Top">Featured Top</option>
                        <option value="Category Spotlight">Category Spotlight</option>
                        <option value="Home Banner">Home Banner</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-[10px] font-bold uppercase text-[#5e5257] mb-1">
                        Daily Budget (PKR)
                      </span>
                      <input
                        type="number"
                        value={cmpBudget}
                        onChange={(e) => setCmpBudget(Number(e.target.value))}
                        className="w-full h-10 px-3 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={busyAction === 'add-cmp'}
                      className="h-10 px-4 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer"
                    >
                      Launch Boost
                    </button>
                  </form>
                )}

                <div className="bg-white border border-[#e8dfe0] rounded-2xl overflow-hidden shadow-xs">
                  <div className="divide-y divide-[#f1eaec]">
                    {campaigns.map((cmp) => (
                      <div
                        key={cmp.id}
                        className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-serif text-base font-bold text-[#211a1c]">
                            {cmp.vendorName}
                          </div>
                          <div className="text-[#5e5257] tabular-nums">
                            {cmp.city} &middot; {cmp.placement} &middot; PKR{' '}
                            {cmp.dailyBudgetPkr.toLocaleString()}/day &middot;{' '}
                            {cmp.impressions.toLocaleString()} views / {cmp.clicks} clicks
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyAction === cmp.id}
                            onClick={() => void handleToggleCampaignStatus(cmp)}
                            className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                              cmp.status === 'Active'
                                ? 'bg-[#ecfdf5] text-[#0e7a5f] border border-[#0e7a5f]/30'
                                : 'bg-[#fef3c7] text-[#b45309] border border-[#b45309]/30'
                            }`}
                          >
                            {cmp.status}
                          </button>
                          <button
                            type="button"
                            disabled={busyAction === cmp.id}
                            onClick={() => void handleDeleteCampaign(cmp.id)}
                            aria-label={`Delete ${cmp.vendorName} campaign`}
                            className="p-1.5 rounded-lg text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* SECTION 10: INTEGRATIONS & ASSETLINKS                          */}
          {/* ============================================================== */}
          {activeSection === 'integrations' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                  Integrations &amp; Deep Links
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Manage third-party connectors and verify Android App Links configuration.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map((intItem) => (
                  <div
                    key={intItem.id}
                    className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#211a1c]">{intItem.name}</div>
                      <div className="text-xs text-[#5e5257] mt-0.5">{intItem.note}</div>
                      {intItem.endpointHint && (
                        <div className="font-mono text-[10px] text-[#6d1220] mt-1">
                          {intItem.endpointHint}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busyAction === intItem.id}
                      onClick={() => void toggleIntegration(intItem.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        intItem.configured
                          ? 'bg-[#ecfdf5] text-[#0e7a5f] border border-[#0e7a5f]/30'
                          : 'bg-[#faf6f4] text-[#5e5257] border border-[#e8dfe0]'
                      }`}
                    >
                      {intItem.configured ? 'Connected' : 'Enable'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#e9e1e2] rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#211a1c] flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
                      <span>Android App Links Health</span>
                    </h2>
                    <p className="text-xs text-[#5e5257] mt-0.5">
                      Live verification for <span className="font-mono">/.well-known/assetlinks.json</span>
                    </p>
                  </div>

                  {assetlinksStatus === 'ok' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0e7a5f]">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>200 OK</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b45309]">
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                      <span>{assetlinksStatus === 'checking' ? 'Checking...' : 'Check Route'}</span>
                    </span>
                  )}
                </div>

                <pre className="bg-[#24060c] text-[#f8efdb] font-mono text-[11px] leading-relaxed p-4 rounded-xl overflow-x-auto">
                  {assetlinksJson || 'Loading assetlinks.json payload...'}
                </pre>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 11: EARNINGS (PARTNER REFERRAL LEDGER)                 */}
          {/* ============================================================== */}
          {activeSection === 'earnings' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                  Earnings &amp; Partner Referral Ledger
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Subscription earnings and 15% referral commission tracking.
                </p>
              </div>

              <div className="bg-white border border-[#e9e1e2] rounded-2xl p-6 shadow-xs space-y-3">
                <div className="divide-y divide-[#e9e1e2] text-xs sm:text-sm">
                  {(data?.referrals ?? []).map((ref) => (
                    <div key={ref.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-[#211a1c]">{ref.referredName}</div>
                        <div className="text-[#5e5257] text-xs">
                          {ref.referralType} &middot; {ref.city} &middot; {ref.date}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-[#6d1220] tabular-nums">
                          PKR {ref.commissionPkr.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-[#0e7a5f] font-medium">{ref.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 12: REPORTS                                            */}
          {/* ============================================================== */}
          {activeSection === 'reports' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                  Executive Reports
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Download filtered events, partner moderation directories, and referral earnings as CSV.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="font-serif text-lg font-bold text-[#211a1c]">Events &amp; RSVPs</div>
                  <p className="text-xs text-[#5e5257] tabular-nums">
                    {filteredEvents.length} filtered event records with guest seats &amp; cities.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#6d1220] text-white text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#dcba6d]" />
                    <span>Download Events CSV</span>
                  </button>
                </div>

                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="font-serif text-lg font-bold text-[#211a1c]">Service Providers</div>
                  <p className="text-xs text-[#5e5257] tabular-nums">
                    {filteredVendors.length} registered partner studios &amp; tier allocations.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportVendorsCsv}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Providers CSV</span>
                  </button>
                </div>

                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="font-serif text-lg font-bold text-[#211a1c]">Earnings Ledger</div>
                  <p className="text-xs text-[#5e5257] tabular-nums">
                    {(data?.referrals ?? []).length} referral &amp; subscription commission entries.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportReferralsCsv}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gold-gradient text-[#2d1a04] text-xs font-bold hover:brightness-105 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Ledger CSV</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 13: ANALYTICS                                          */}
          {/* ============================================================== */}
          {activeSection === 'analytics' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                  Platform Analytics
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Visual distribution of event traditions and active vendor categories.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-6 shadow-xs space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#4a0c16]">
                    Events by Tradition
                  </h3>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={traditionChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ea" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5e5257' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5e5257' }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#6d1220" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white border border-[#e8dfe0] rounded-2xl p-6 shadow-xs space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#4a0c16]">
                    Vendors by Category
                  </h3>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={vendorCategoryChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ea" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5e5257' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5e5257' }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#c19a4b" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 14: SETTINGS                                           */}
          {/* ============================================================== */}
          {activeSection === 'settings' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#4a0c16]">
                  Dashboard Settings
                </h1>
                <p className="text-xs sm:text-sm text-[#5e5257] mt-1">
                  Platform seed controls, runtime release metadata, and workspace navigation.
                </p>
              </div>
              <div className="bg-white border border-[#e8dfe0] rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#e8dfe0]">
                  <div>
                    <div className="font-semibold text-sm text-[#211a1c]">
                      Release v{data?.buildVersion ?? 18} Demo Workspace Seed
                    </div>
                    <div className="text-xs text-[#5e5257]">
                      Resets demo events, vendors, packages, and 10 pinned templates.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    disabled={busyAction === 'reset'}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-gradient text-[#2d1a04] text-xs font-bold hover:brightness-105 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${busyAction === 'reset' ? 'animate-spin' : ''}`}
                    />
                    <span>Re-Seed Demo Data</span>
                  </button>
                </div>

                {!embedded && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onNavigateApp}
                      className="px-4 py-2 rounded-xl bg-[#6d1220] text-white text-xs font-semibold cursor-pointer"
                    >
                      Open Host &amp; Guest App
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateLanding}
                      className="px-4 py-2 rounded-xl border border-[#e8dfe0] text-xs font-semibold text-[#211a1c] cursor-pointer"
                    >
                      View Public Showcase
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
