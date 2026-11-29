import { useState } from 'react';
import {
  Camera,
  Download,
  LogOut,
  QrCode,
  Store,
  Trash2,
} from 'lucide-react';
import { AppEventRecord } from '../types/appWorkspace';

type ProfileSubTab = 'details' | 'payments' | 'notifications' | 'drafts' | 'data';

interface MobileProfileViewProps {
  userName: string;
  userMethod: string;
  initialRole?: 'host' | 'guest' | 'provider';
  events: AppEventRecord[];
  savedGuestCount: number;
  totalEstimatedPkr: number;
  totalPaidPkr: number;
  onUpdateProfileName: (name: string) => void;
  onSwitchToHost?: () => void;
  onSwitchToGuest: () => void;
  onOpenScanner: () => void;
  onOpenVendorPortal: () => void;
  onResumeDraft: (ev: AppEventRecord) => void;
  onDeleteDraft: (ev: AppEventRecord) => Promise<void> | void;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

const PROFILE_TABS: { id: ProfileSubTab; label: string }[] = [
  { id: 'details', label: 'Details' },
  { id: 'payments', label: 'Payments' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'data', label: 'Your data' },
];

export function MobileProfileView({
  userName,
  userMethod,
  initialRole = 'host',
  events,
  savedGuestCount,
  totalEstimatedPkr,
  totalPaidPkr,
  onUpdateProfileName,
  onSwitchToHost,
  onSwitchToGuest,
  onOpenScanner,
  onOpenVendorPortal,
  onResumeDraft,
  onDeleteDraft,
  onLogout,
  onToast,
}: MobileProfileViewProps) {
  const [subTab, setSubTab] = useState<ProfileSubTab>('details');
  const [editName, setEditName] = useState(userName);
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('Karachi');
  const [roleView, setRoleView] = useState<'host' | 'guest' | 'provider'>(initialRole);

  const [notifRsvp, setNotifRsvp] = useState(true);
  const [notifVendor, setNotifVendor] = useState(true);
  const [notifGifts, setNotifGifts] = useState(true);

  const initial = userName.trim().charAt(0).toUpperCase() || 'U';
  const draftEvents = events.filter((e) => e.status === 'draft');

  const handleSaveDetails = () => {
    if (editName.trim()) {
      onUpdateProfileName(editName.trim());
    }
    onToast(`Profile saved (${city}, ${country}).`);
  };

  const handleExportData = () => {
    const payload = {
      name: editName,
      city,
      country,
      events: events.map((e) => ({ title: e.title, eventCode: e.eventCode, status: e.status })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gettogether-account-${editName.toLowerCase().replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Exported your GetTogether data summary.');
  };

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-2xl font-bold text-[#6d1220]">Profile</h1>

      {/* Profile Sub-Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {PROFILE_TABS.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                active
                  ? 'bg-[#6d1220] text-white shadow-xs'
                  : 'bg-white text-[#5c5054] border border-[#e8dfe0]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================= DETAILS SUB-TAB ================= */}
      {subTab === 'details' && (
        <div className="space-y-4">
          {/* Identity Summary Card */}
          <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 flex flex-col items-center text-center space-y-2 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#6d1220] text-white font-serif text-2xl font-bold flex items-center justify-center">
              {initial}
            </div>
            <div className="font-serif text-lg font-bold text-[#1e1719]">{editName}</div>
            <div className="text-xs text-[#5c5054]">{userMethod}</div>
            <span className="px-3 py-0.5 rounded-full bg-[#fdf0f3] text-[#6d1220] text-[11px] font-bold uppercase tracking-wide">
              {roleView}
            </span>
            <div className="text-xs text-[#5c5054]">
              {city}, {country}
            </div>
          </div>

          {/* Your Details Editable Card */}
          <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3.5 shadow-xs">
            <h2 className="font-serif text-base font-bold text-[#1e1719]">Your details</h2>

            <label className="block">
              <span className="block text-xs font-semibold text-[#1e1719] mb-1">Name</span>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl focus:outline-none focus:border-[#6d1220]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#1e1719] mb-1">Country</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl"
              >
                <option value="Pakistan">Pakistan</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="Saudi Arabia">Saudi Arabia</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#1e1719] mb-1">City</span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl"
              >
                <option value="Karachi">Karachi</option>
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Dubai">Dubai</option>
                <option value="London">London</option>
              </select>
            </label>

            <div>
              <span className="block text-xs font-semibold text-[#1e1719] mb-1.5">Role</span>
              <div className="flex gap-2">
                {(
                  [
                    { id: 'host', label: 'Host' },
                    { id: 'guest', label: 'Guest' },
                    { id: 'provider', label: 'Provider' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRoleView(r.id);
                      if (r.id === 'host' && onSwitchToHost) onSwitchToHost();
                      if (r.id === 'guest') onSwitchToGuest();
                      if (r.id === 'provider') onOpenVendorPortal();
                    }}
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      roleView === r.id
                        ? 'bg-[#6d1220] text-white'
                        : 'bg-[#faf6f4] border border-[#e8dfe0] text-[#5c5054]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleSaveDetails}
                className="min-h-[42px] py-2 px-4 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer"
              >
                Save profile
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[42px] py-2 px-4 rounded-full bg-[#fdf0f3] border border-[#6d1220]/30 text-[#6d1220] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PAYMENTS SUB-TAB ================= */}
      {subTab === 'payments' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3">
          <h2 className="font-serif text-base font-bold text-[#1e1719]">
            Salami &amp; Budget Payments
          </h2>
          <div className="divide-y divide-[#f1e9ea] text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-[#5c5054]">Planned Event Budget</span>
              <strong className="tabular-nums">PKR {totalEstimatedPkr.toLocaleString()}</strong>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#5c5054]">Vendor Deposits Paid</span>
              <strong className="text-[#0e7a5f] tabular-nums">
                PKR {totalPaidPkr.toLocaleString()}
              </strong>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#5c5054]">Digital Salami Account</span>
              <strong className="text-[#6d1220]">Verified IBAN / JazzCash Ready</strong>
            </div>
          </div>
        </div>
      )}

      {/* ================= NOTIFICATIONS SUB-TAB ================= */}
      {subTab === 'notifications' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3">
          <h2 className="font-serif text-base font-bold text-[#1e1719]">
            Celebration Alerts
          </h2>
          {[
            { label: 'New Guest RSVP Alerts', checked: notifRsvp, toggle: () => setNotifRsvp((p) => !p) },
            { label: 'Vendor Quote Messages', checked: notifVendor, toggle: () => setNotifVendor((p) => !p) },
            { label: 'Gift & Salami Notifications', checked: notifGifts, toggle: () => setNotifGifts((p) => !p) },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className="w-full py-2.5 px-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between text-xs font-semibold cursor-pointer"
            >
              <span>{item.label}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  item.checked ? 'bg-[#0e7a5f] text-white' : 'bg-gray-200 text-gray-600'
                }`}
              >
                {item.checked ? 'ON' : 'OFF'}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* ================= DRAFTS SUB-TAB ================= */}
      {subTab === 'drafts' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3">
          <h2 className="font-serif text-base font-bold text-[#1e1719]">
            Saved Event Drafts ({draftEvents.length})
          </h2>
          {draftEvents.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#5c5054] bg-[#faf6f4] rounded-2xl">
              No drafts saved right now.
            </div>
          ) : (
            <div className="space-y-2.5">
              {draftEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#1e1719] truncate">{ev.couple}</div>
                    <div className="text-[11px] text-[#5c5054]">{ev.eventCode}</div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onResumeDraft(ev)}
                      className="px-3.5 py-1.5 rounded-full bg-[#6d1220] text-white text-xs font-bold cursor-pointer"
                    >
                      Resume
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteDraft(ev)}
                      aria-label={`Delete ${ev.couple}`}
                      className="p-1.5 rounded-full bg-white border border-[#e8dfe0] text-[#6d1220] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= YOUR DATA & GUEST WALLET SUB-TAB ================= */}
      {subTab === 'data' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-2.5">
          <h2 className="font-serif text-base font-bold text-[#1e1719]">
            Guest Wallet &amp; Data
          </h2>
          <button
            type="button"
            onClick={onSwitchToGuest}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#ecfdf5] border border-[#0e7a5f]/30 text-[#0e7a5f] text-xs font-bold flex items-center justify-between cursor-pointer"
          >
            <span>Open Guest Card Wallet ({savedGuestCount} saved)</span>
            <QrCode className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenScanner}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] text-[#1e1719] text-xs font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Scan Invite QR Pass or Paste Link</span>
            <Camera className="w-4 h-4 text-[#6d1220]" />
          </button>

          <button
            type="button"
            onClick={onOpenVendorPortal}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] text-[#6d1220] text-xs font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Open Separate Vendor Portal</span>
            <Store className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleExportData}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] text-[#1e1719] text-xs font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Download My Account Summary (JSON)</span>
            <Download className="w-4 h-4 text-[#6d1220]" />
          </button>
        </div>
      )}
    </div>
  );
}
