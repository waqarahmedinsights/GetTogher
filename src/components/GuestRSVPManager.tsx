import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Utensils,
  XCircle,
} from 'lucide-react';

export type RsvpStatus = 'Confirmed' | 'Pending' | 'Declined';

export type DietaryPreference =
  | 'Standard Halal'
  | 'Vegetarian'
  | 'Nut-Free'
  | 'Gluten-Free'
  | 'Diabetic-Friendly';

export interface GuestEntry {
  id: string;
  name: string;
  familySide: 'Bride Side' | 'Groom Side' | 'Mutual Friends';
  ceremony: string;
  seats: number;
  status: RsvpStatus;
  dietary: DietaryPreference;
  tableNumber: string;
  updatedAt: string;
}

const INITIAL_GUESTS: GuestEntry[] = [
  {
    id: 'g-1',
    name: 'Tariq & Uzma Mahmood',
    familySide: 'Bride Side',
    ceremony: 'Nikah & Walima',
    seats: 4,
    status: 'Confirmed',
    dietary: 'Standard Halal',
    tableNumber: 'T-02',
    updatedAt: 'Today, 10:15 AM',
  },
  {
    id: 'g-2',
    name: 'Dr. Priya & Rohan Sharma',
    familySide: 'Mutual Friends',
    ceremony: 'Mehndi & Walima',
    seats: 2,
    status: 'Confirmed',
    dietary: 'Vegetarian',
    tableNumber: 'T-05',
    updatedAt: 'Today, 09:40 AM',
  },
  {
    id: 'g-3',
    name: 'Bilal & Sana Qureshi',
    familySide: 'Groom Side',
    ceremony: 'All 4 Ceremonies',
    seats: 5,
    status: 'Confirmed',
    dietary: 'Nut-Free',
    tableNumber: 'T-01',
    updatedAt: 'Yesterday',
  },
  {
    id: 'g-4',
    name: 'Hannah & Daniel George',
    familySide: 'Mutual Friends',
    ceremony: 'Walima Reception',
    seats: 2,
    status: 'Pending',
    dietary: 'Gluten-Free',
    tableNumber: 'Unassigned',
    updatedAt: 'Invite sent 2d ago',
  },
  {
    id: 'g-5',
    name: 'Haji Abdul & Razia Begum',
    familySide: 'Bride Side',
    ceremony: 'Nikah Ceremony',
    seats: 3,
    status: 'Confirmed',
    dietary: 'Diabetic-Friendly',
    tableNumber: 'T-03',
    updatedAt: 'Yesterday',
  },
  {
    id: 'g-6',
    name: 'Farhan & Mehwish Raza',
    familySide: 'Groom Side',
    ceremony: 'Mehndi & Baraat',
    seats: 4,
    status: 'Pending',
    dietary: 'Standard Halal',
    tableNumber: 'Unassigned',
    updatedAt: 'Invite sent 3d ago',
  },
  {
    id: 'g-7',
    name: 'Aarav & Meera Kapoor',
    familySide: 'Mutual Friends',
    ceremony: 'Mehndi & Walima',
    seats: 2,
    status: 'Confirmed',
    dietary: 'Vegetarian',
    tableNumber: 'T-05',
    updatedAt: '2d ago',
  },
  {
    id: 'g-8',
    name: 'Salman & Hina Siddiqui',
    familySide: 'Bride Side',
    ceremony: 'Baraat & Walima',
    seats: 3,
    status: 'Declined',
    dietary: 'Standard Halal',
    tableNumber: '—',
    updatedAt: '3d ago',
  },
  {
    id: 'g-9',
    name: 'Nadia & Kamran Zuberi',
    familySide: 'Groom Side',
    ceremony: 'All 4 Ceremonies',
    seats: 4,
    status: 'Pending',
    dietary: 'Nut-Free',
    tableNumber: 'Unassigned',
    updatedAt: 'Invite sent 1d ago',
  },
  {
    id: 'g-10',
    name: 'Zara & Omar Hayat',
    familySide: 'Mutual Friends',
    ceremony: 'Walima Reception',
    seats: 2,
    status: 'Confirmed',
    dietary: 'Gluten-Free',
    tableNumber: 'T-08',
    updatedAt: 'Today, 08:12 AM',
  },
];

const DIETARY_OPTIONS: DietaryPreference[] = [
  'Standard Halal',
  'Vegetarian',
  'Nut-Free',
  'Gluten-Free',
  'Diabetic-Friendly',
];

interface GuestRSVPManagerProps {
  isSignedUp: boolean;
  onRequireAppSignup: (reason: string, onUnlocked?: () => void) => void;
}

export function GuestRSVPManager({ isSignedUp, onRequireAppSignup }: GuestRSVPManagerProps) {
  const [guests, setGuests] = useState<GuestEntry[]>(INITIAL_GUESTS);
  const [statusFilter, setStatusFilter] = useState<'All' | RsvpStatus>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | DietaryPreference>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  // Add-guest form state
  const [newName, setNewName] = useState<string>('');
  const [newCeremony, setNewCeremony] = useState<string>('Nikah & Walima');
  const [newSide, setNewSide] = useState<GuestEntry['familySide']>('Bride Side');
  const [newSeats, setNewSeats] = useState<number>(2);
  const [newDietary, setNewDietary] = useState<DietaryPreference>('Standard Halal');
  const [formError, setFormError] = useState<string | null>(null);

  const summary = useMemo(() => {
    const confirmedParties = guests.filter((g) => g.status === 'Confirmed');
    const pendingParties = guests.filter((g) => g.status === 'Pending');
    const declinedParties = guests.filter((g) => g.status === 'Declined');
    const specialDietary = guests.filter(
      (g) => g.status !== 'Declined' && g.dietary !== 'Standard Halal'
    );

    return {
      confirmedSeats: confirmedParties.reduce((acc, g) => acc + g.seats, 0),
      confirmedParties: confirmedParties.length,
      pendingSeats: pendingParties.reduce((acc, g) => acc + g.seats, 0),
      pendingParties: pendingParties.length,
      specialDietaryCount: specialDietary.length,
      specialDietarySeats: specialDietary.reduce((acc, g) => acc + g.seats, 0),
      declinedParties: declinedParties.length,
    };
  }, [guests]);

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((g) => {
      if (statusFilter !== 'All' && g.status !== statusFilter) return false;
      if (dietaryFilter !== 'All' && g.dietary !== dietaryFilter) return false;
      if (
        q &&
        !g.name.toLowerCase().includes(q) &&
        !g.ceremony.toLowerCase().includes(q) &&
        !g.familySide.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [guests, statusFilter, dietaryFilter, searchQuery]);

  const handleStatusChange = (id: string, nextStatus: RsvpStatus) => {
    onRequireAppSignup(
      'Sign up in the GetTogether App to update live guest RSVP confirmations',
      () => {
        setGuests((prev) =>
          prev.map((g) =>
            g.id === id
              ? {
                  ...g,
                  status: nextStatus,
                  tableNumber:
                    nextStatus === 'Confirmed'
                      ? g.tableNumber === 'Unassigned' || g.tableNumber === '—'
                        ? 'T-09'
                        : g.tableNumber
                      : nextStatus === 'Declined'
                      ? '—'
                      : 'Unassigned',
                  updatedAt: 'Updated just now',
                }
              : g
          )
        );
      }
    );
  };

  const handleDietaryChange = (id: string, nextDietary: DietaryPreference) => {
    onRequireAppSignup(
      'Sign up in the GetTogether App to edit guest dietary notes',
      () => {
        setGuests((prev) =>
          prev.map((g) =>
            g.id === id ? { ...g, dietary: nextDietary, updatedAt: 'Updated just now' } : g
          )
        );
      }
    );
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setFormError('Please enter a guest or family name.');
      return;
    }
    onRequireAppSignup(
      `Sign up in the GetTogether App to invite ${trimmed} and track their RSVP`,
      () => {
        const created: GuestEntry = {
          id: `g-${Date.now()}`,
          name: trimmed,
          familySide: newSide,
          ceremony: newCeremony,
          seats: Math.max(1, Math.min(20, newSeats)),
          status: 'Pending',
          dietary: newDietary,
          tableNumber: 'Unassigned',
          updatedAt: 'Added just now',
        };
        setGuests((prev) => [created, ...prev]);
        setNewName('');
        setNewSeats(2);
        setFormError(null);
        setShowAddForm(false);
      }
    );
  };

  const resetFilters = () => {
    setStatusFilter('All');
    setDietaryFilter('All');
    setSearchQuery('');
  };

  return (
    <section
      id="rsvp-manager"
      className="py-16 md:py-24 bg-[#fdf8f5] border-b border-[#e9e1e2]"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
              Guest RSVP &amp; Catering Dashboard
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#211a1c] leading-tight">
              Track confirmed seats, pending replies &amp; dietary needs
            </h2>
            <p className="mt-3 text-base text-[#5e5257] leading-relaxed">
              Manage every family invitation in one clean host ledger — update RSVP statuses, log
              special catering preferences, and keep headcounts ready for your venue.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onRequireAppSignup(
                'Sign up in the GetTogether App to add new guest parties & send invite links',
                () => setShowAddForm((prev) => !prev)
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#6d1220] rounded-lg hover:brightness-110 transition-editorial cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {showAddForm
                ? 'Close Form'
                : isSignedUp
                ? 'Add Guest Party'
                : 'Add Guest in App'}
            </span>
          </button>
        </div>

        {/* Interactive Summary KPI Strip — click any card to filter table */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <button
            type="button"
            onClick={() => {
              setDietaryFilter('All');
              setStatusFilter(statusFilter === 'Confirmed' ? 'All' : 'Confirmed');
            }}
            className={`text-left rounded-xl p-5 border transition-all cursor-pointer ${
              statusFilter === 'Confirmed'
                ? 'bg-[#ecfdf5] border-[#0e7a5f] shadow-lg ring-2 ring-[#0e7a5f]/25'
                : 'bg-white border-[#e9e1e2] shadow-sm hover:shadow-md'
            }`}
          >
            <div className="text-xs font-medium text-[#5e5257]">Confirmed Guests</div>
            <div className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0e7a5f] tabular-nums">
              {summary.confirmedSeats} Seats
            </div>
            <div className="mt-1 text-xs text-[#5e5257] tabular-nums">
              {summary.confirmedParties} confirmed families
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setDietaryFilter('All');
              setStatusFilter(statusFilter === 'Pending' ? 'All' : 'Pending');
            }}
            className={`text-left rounded-xl p-5 border transition-all cursor-pointer ${
              statusFilter === 'Pending'
                ? 'bg-[#fffbeb] border-[#b45309] shadow-lg ring-2 ring-[#b45309]/25'
                : 'bg-white border-[#e9e1e2] shadow-sm hover:shadow-md'
            }`}
          >
            <div className="text-xs font-medium text-[#5e5257]">Pending RSVPs</div>
            <div className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#b45309] tabular-nums">
              {summary.pendingSeats} Seats
            </div>
            <div className="mt-1 text-xs text-[#5e5257] tabular-nums">
              {summary.pendingParties} awaiting response
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setDietaryFilter(dietaryFilter === 'Vegetarian' ? 'All' : 'Vegetarian');
            }}
            className={`text-left rounded-xl p-5 border transition-all cursor-pointer ${
              dietaryFilter !== 'All'
                ? 'bg-[#fdf0f3] border-[#6d1220] shadow-lg ring-2 ring-[#6d1220]/20'
                : 'bg-white border-[#e9e1e2] shadow-sm hover:shadow-md'
            }`}
          >
            <div className="text-xs font-medium text-[#5e5257]">Special Dietary Needs</div>
            <div className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#6d1220] tabular-nums">
              {summary.specialDietarySeats} Plates
            </div>
            <div className="mt-1 text-xs text-[#5e5257] tabular-nums">
              Across {summary.specialDietaryCount} guest parties
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setDietaryFilter('All');
              setStatusFilter(statusFilter === 'Declined' ? 'All' : 'Declined');
            }}
            className={`text-left rounded-xl p-5 border transition-all cursor-pointer ${
              statusFilter === 'Declined'
                ? 'bg-[#fdf0f3] border-[#6d1220] shadow-lg ring-2 ring-[#6d1220]/20'
                : 'bg-white border-[#e9e1e2] shadow-sm hover:shadow-md'
            }`}
          >
            <div className="text-xs font-medium text-[#5e5257]">Declined</div>
            <div className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#211a1c] tabular-nums">
              {summary.declinedParties} {summary.declinedParties === 1 ? 'Party' : 'Parties'}
            </div>
            <div className="mt-1 text-xs text-[#5e5257]">Logged with regrets</div>
          </button>
        </div>

        {/* Optional Add Guest Drawer */}
        {showAddForm && (
          <form
            onSubmit={handleAddGuest}
            className="mb-6 bg-white border border-[#e9e1e2] rounded-xl p-5 sm:p-6"
          >
            <div className="font-serif text-lg font-bold text-[#211a1c] mb-4">
              Add a New Guest Party
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <label className="block lg:col-span-2">
                <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                  Guest or Family Name
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Usman & Fatima Khan"
                  className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#5e5257] mb-1">Ceremony</span>
                <select
                  value={newCeremony}
                  onChange={(e) => setNewCeremony(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                >
                  <option value="Nikah & Walima">Nikah &amp; Walima</option>
                  <option value="All 4 Ceremonies">All 4 Ceremonies</option>
                  <option value="Mehndi & Baraat">Mehndi &amp; Baraat</option>
                  <option value="Walima Reception">Walima Reception</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                  Family Side
                </span>
                <select
                  value={newSide}
                  onChange={(e) => setNewSide(e.target.value as GuestEntry['familySide'])}
                  className="w-full px-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                >
                  <option value="Bride Side">Bride Side</option>
                  <option value="Groom Side">Groom Side</option>
                  <option value="Mutual Friends">Mutual Friends</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="block text-xs font-semibold text-[#5e5257] mb-1">Seats</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newSeats}
                    onChange={(e) => setNewSeats(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5e5257] mb-1">Dietary</span>
                  <select
                    value={newDietary}
                    onChange={(e) => setNewDietary(e.target.value as DietaryPreference)}
                    className="w-full px-2.5 py-2 text-xs bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                  >
                    {DIETARY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {formError && <p className="mt-3 text-xs font-medium text-[#6d1220]">{formError}</p>}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormError(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#5e5257] border border-[#e9e1e2] rounded-lg hover:bg-[#fdf8f5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6d1220] rounded-lg hover:brightness-110 cursor-pointer"
              >
                Save Guest
              </button>
            </div>
          </form>
        )}

        {/* Main Dashboard Table Container */}
        <div className="bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-5 border-b border-[#e9e1e2] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative w-full sm:w-64">
                <Search
                  className="w-4 h-4 text-[#5e5257] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guest or ceremony..."
                  aria-label="Search guest list"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                />
              </div>

              {/* Dietary Dropdown */}
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#6d1220] shrink-0" aria-hidden="true" />
                <select
                  value={dietaryFilter}
                  onChange={(e) => setDietaryFilter(e.target.value as 'All' | DietaryPreference)}
                  aria-label="Filter by dietary requirement"
                  className="px-3 py-2 text-xs font-semibold bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220] cursor-pointer"
                >
                  <option value="All">All Dietary Needs</option>
                  {DIETARY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Segmented Status Filter */}
            <div
              role="tablist"
              aria-label="Filter guests by RSVP status"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl self-start lg:self-auto"
            >
              {(['All', 'Confirmed', 'Pending', 'Declined'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-editorial cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#6d1220] text-white'
                        : 'text-[#5e5257] hover:text-[#211a1c] hover:bg-white'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive Table */}
          {filteredGuests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#fdf8f5] border-b border-[#e9e1e2] text-[11px] font-semibold uppercase tracking-wider text-[#5e5257]">
                    <th className="py-3 px-5">Guest / Family</th>
                    <th className="py-3 px-4">Ceremony</th>
                    <th className="py-3 px-4 text-right">Seats</th>
                    <th className="py-3 px-4">Dietary Requirement</th>
                    <th className="py-3 px-4">Table</th>
                    <th className="py-3 px-4">RSVP Status</th>
                    <th className="py-3 px-5 text-right">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9e1e2] text-sm">
                  {filteredGuests.map((guest) => (
                    <tr
                      key={guest.id}
                      className="hover:bg-[#fdf8f5]/80 transition-colors"
                    >
                      <td className="py-3 px-5">
                        <div className="font-semibold text-[#211a1c]">{guest.name}</div>
                        <div className="text-xs text-[#5e5257]">
                          {guest.familySide} &middot; {guest.updatedAt}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs font-medium text-[#211a1c]">
                        {guest.ceremony}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#211a1c] tabular-nums">
                        {guest.seats}
                      </td>

                      <td className="py-3 px-4">
                        <select
                          value={guest.dietary}
                          onChange={(e) =>
                            handleDietaryChange(guest.id, e.target.value as DietaryPreference)
                          }
                          aria-label={`Dietary preference for ${guest.name}`}
                          className={`text-xs font-medium bg-transparent border border-[#e9e1e2] rounded-md px-2 py-1 focus:outline-none focus:border-[#6d1220] cursor-pointer ${
                            guest.dietary === 'Standard Halal'
                              ? 'text-[#5e5257]'
                              : 'text-[#6d1220] font-semibold'
                          }`}
                        >
                          {DIETARY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-4 font-mono text-xs text-[#5e5257] tabular-nums">
                        {guest.tableNumber}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            guest.status === 'Confirmed'
                              ? 'text-[#0e7a5f]'
                              : guest.status === 'Pending'
                              ? 'text-[#b45309]'
                              : 'text-[#6d1220]'
                          }`}
                        >
                          {guest.status === 'Confirmed' && (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {guest.status === 'Pending' && (
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {guest.status === 'Declined' && (
                            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{guest.status}</span>
                        </span>
                      </td>

                      <td className="py-3 px-5 text-right">
                        <select
                          value={guest.status}
                          onChange={(e) =>
                            handleStatusChange(guest.id, e.target.value as RsvpStatus)
                          }
                          aria-label={`Update RSVP status for ${guest.name}`}
                          className="text-xs font-semibold bg-[#fdf8f5] border border-[#e9e1e2] rounded-md px-2.5 py-1 text-[#211a1c] focus:outline-none focus:border-[#6d1220] cursor-pointer"
                        >
                          <option value="Confirmed">Confirm</option>
                          <option value="Pending">Pending</option>
                          <option value="Declined">Decline</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 px-6 text-center">
              <div className="font-serif text-lg font-bold text-[#211a1c]">
                No guest entries match your current filter
              </div>
              <p className="mt-1 text-sm text-[#5e5257]">
                Try clearing the search query or switching back to all RSVP statuses.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#6d1220] rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Clean Summary Footer Bar */}
          <div className="px-5 py-3 bg-[#fdf8f5] border-t border-[#e9e1e2] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5e5257] tabular-nums">
            <span>
              Showing {filteredGuests.length} of {guests.length} invited guest parties
            </span>
            <span>
              Total Active Headcount (Confirmed + Pending):{' '}
              <strong className="text-[#211a1c]">
                {summary.confirmedSeats + summary.pendingSeats} Guests
              </strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
