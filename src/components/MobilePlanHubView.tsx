import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Clock,
  MessageCircle,
  Plus,
  QrCode,
  Tag,
  Trash2,
  CheckSquare,
  Utensils,
} from 'lucide-react';
import {
  AppEventRecord,
  AppGuestRecord,
  AppVendorModeration,
  BudgetItemRecord,
  SmartGuestGroupTag,
  TodoItemRecord,
  VendorChatMessage,
} from '../types/appWorkspace';
import { buildGuestCheckInCode } from './EventQrMatrix';
import { HostAnalyticsAndReminders } from './HostAnalyticsAndReminders';
import { HostGiftRegistryView } from './HostGiftRegistryView';
import { VendorDirectoryAndChat } from './VendorDirectoryAndChat';

export type MobilePlanSubTab =
  | 'budget'
  | 'todo'
  | 'jobs'
  | 'menu'
  | 'schedule'
  | 'offers'
  | 'guests'
  | 'alerts';

interface MobilePlanHubViewProps {
  event: AppEventRecord;
  budgets: BudgetItemRecord[];
  todos: TodoItemRecord[];
  guests: AppGuestRecord[];
  vendors: AppVendorModeration[];
  chats: VendorChatMessage[];
  activeSubTab: MobilePlanSubTab;
  onChangeSubTab: (tab: MobilePlanSubTab) => void;
  onBackHome: () => void;
  onAddBudget: (payload: {
    category: string;
    title: string;
    estimatedPkr: number;
    paidPkr: number;
  }) => Promise<void>;
  onDeleteBudget: (id: string) => Promise<void>;
  onAddTodo: (payload: {
    title: string;
    assignee: string;
    priority: 'High' | 'Normal';
  }) => Promise<void>;
  onToggleTodo: (id: string) => Promise<void>;
  onDeleteTodo: (id: string) => Promise<void>;
  onToggleFunction: (ev: AppEventRecord, fnId: string) => Promise<void>;
  onToggleOptionalModule: (
    ev: AppEventRecord,
    key: 'dressCode' | 'mealPreference' | 'salami' | 'giftRegistry'
  ) => Promise<void>;
  onPatchEvent?: (
    ev: AppEventRecord,
    patch: Partial<AppEventRecord>,
    msg: string
  ) => Promise<void>;
  onOpenCheckInQr: (guestId?: string) => void;
  onRefreshState: () => Promise<void>;
  onToast: (msg: string) => void;
}

const PLAN_TABS: { id: MobilePlanSubTab; label: string }[] = [
  { id: 'budget', label: 'Budget' },
  { id: 'todo', label: 'To-Do' },
  { id: 'guests', label: 'Guests' },
  { id: 'alerts', label: 'Alerts & Stats' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'menu', label: 'Menu' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'offers', label: 'Offers' },
];

export function MobilePlanHubView({
  event,
  budgets,
  todos,
  guests,
  vendors,
  chats,
  activeSubTab,
  onChangeSubTab,
  onBackHome,
  onAddBudget,
  onDeleteBudget,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onToggleFunction,
  onToggleOptionalModule,
  onPatchEvent,
  onOpenCheckInQr,
  onRefreshState,
  onToast,
}: MobilePlanHubViewProps) {
  // Focused scope for Budget per Event card
  const [focusedScope, setFocusedScope] = useState<string>('whole');
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [bdgCategory, setBdgCategory] = useState('Venue & Banquet');
  const [bdgTitle, setBdgTitle] = useState('');
  const [bdgEst, setBdgEst] = useState(50000);
  const [bdgPaid, setBdgPaid] = useState(15000);

  // To-Do form
  const [todoTitle, setTodoTitle] = useState('');
  const [todoAssignee, setTodoAssignee] = useState('Family Lead');

  // Menu planner items (client session curated menu per event)
  const [menuCourses, setMenuCourses] = useState<
    { id: string; course: string; dish: string; ceremony: string }[]
  >([
    { id: 'm1', course: 'Welcome Drink', dish: 'Mint Kashmiri Chai & Lychee Sparkler', ceremony: event.functions[0]?.title || 'Main Event' },
    { id: 'm2', course: 'Main Feast', dish: 'Mutton Dum Biryani & Live Chicken Tikka BBQ', ceremony: event.functions[0]?.title || 'Main Event' },
    { id: 'm3', course: 'Dessert', dish: 'Warm Gajar Halwa with Pistachio Cream', ceremony: event.functions[0]?.title || 'Main Event' },
  ]);
  const [newDish, setNewDish] = useState('');
  const [newCourse, setNewCourse] = useState('Main Course');

  // Filter chips for To-Do & Guests
  const [todoFilter, setTodoFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [guestFilter, setGuestFilter] = useState<'all' | 'Confirmed' | 'Pending'>('all');
  const [mobileGroupFilter, setMobileGroupFilter] = useState<SmartGuestGroupTag | 'All'>('All');

  const totalEstimated = useMemo(
    () => budgets.reduce((s, b) => s + b.estimatedPkr, 0),
    [budgets]
  );
  const totalSpent = useMemo(
    () => budgets.reduce((s, b) => s + b.paidPkr, 0),
    [budgets]
  );
  const totalRemaining = totalEstimated - totalSpent;
  const budgetPct = totalEstimated > 0 ? Math.min(100, Math.round((totalSpent / totalEstimated) * 100)) : 0;
  const confirmedSeatsCount = useMemo(
    () => guests.filter((g) => g.status === 'Confirmed').reduce((s, g) => s + g.seats, 0),
    [guests]
  );
  const perGuestCost = useMemo(() => {
    const headcount = Math.max(confirmedSeatsCount || event.confirmedGuests, 1);
    return Math.round(totalEstimated / headcount);
  }, [confirmedSeatsCount, event.confirmedGuests, totalEstimated]);
  const filteredTodos = useMemo(() => {
    if (todoFilter === 'pending') return todos.filter((t) => !t.completed);
    if (todoFilter === 'done') return todos.filter((t) => t.completed);
    return todos;
  }, [todos, todoFilter]);
  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      if (guestFilter !== 'all' && g.status !== guestFilter) return false;
      if (mobileGroupFilter !== 'All' && (g.groupTag || 'Friend Circle') !== mobileGroupFilter) {
        return false;
      }
      return true;
    });
  }, [guests, guestFilter, mobileGroupFilter]);

  const opts = event.enabledOptions ?? {
    dressCode: false,
    mealPreference: false,
    salami: false,
    giftRegistry: false,
  };

  const handleBudgetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!bdgTitle.trim()) return;
    await onAddBudget({
      category: bdgCategory,
      title: bdgTitle.trim(),
      estimatedPkr: bdgEst,
      paidPkr: bdgPaid,
    });
    setBdgTitle('');
    setShowBudgetForm(false);
  };

  const handleTodoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!todoTitle.trim()) return;
    await onAddTodo({
      title: todoTitle.trim(),
      assignee: todoAssignee.trim() || 'Family Lead',
      priority: 'High',
    });
    setTodoTitle('');
  };

  const focusedFn = event.functions.find((f) => f.id === focusedScope);
  const focusedLabel = focusedFn ? focusedFn.title : 'Whole event';

  return (
    <div className="space-y-4">
      {/* Header matching "Plan — Waqar" */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h1 className="font-serif text-2xl font-bold text-[#6d1220] truncate">
          Plan &mdash; {event.couple}
        </h1>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {PLAN_TABS.map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSubTab(tab.id)}
                className={`relative min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                  active ? 'text-white' : 'bg-white text-[#5c5054] border border-[#e8dfe0]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="planSubTabIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#6d1220] -z-0"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
      {/* ================= BUDGET SUB-TAB ================= */}
      {activeSubTab === 'budget' && (
        <div className="space-y-4">
          {/* Totals Card + Per-Guest Cost & Spend Meter */}
          <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 divide-y divide-[#f1e9ea] text-xs sm:text-sm gt-shadow-card">
            <div className="pb-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#5c5054]">
                <span>Payment Progress</span>
                <span className="font-mono text-[#6d1220] tabular-nums">{budgetPct}% paid</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#f4ebed] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6d1220] to-[#c19a4b] transition-all duration-300"
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#5c5054]">
                Estimated total &mdash; {budgets.length} items
              </span>
              <span className="font-bold text-[#1e1719] tabular-nums shrink-0">
                PKR {totalEstimated.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#5c5054]">Actual spent</span>
              <span className="font-bold text-[#1e1719] tabular-nums shrink-0">
                PKR {totalSpent.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#5c5054]">Est. Cost per Guest</span>
              <span className="font-bold text-[#6d1220] tabular-nums shrink-0">
                PKR {perGuestCost.toLocaleString()} / guest
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#5c5054]">Remaining</span>
              <span
                className={`font-bold tabular-nums shrink-0 ${
                  totalRemaining < 0 ? 'text-[#b91c1c]' : 'text-[#0e7a5f]'
                }`}
              >
                PKR {totalRemaining.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Budget per event Card */}
          <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-2">
            <h2 className="font-serif text-base font-bold text-[#1e1719]">Budget per event</h2>
            <div className="divide-y divide-[#f1e9ea] text-xs">
              <button
                type="button"
                onClick={() => setFocusedScope('whole')}
                className={`w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer ${
                  focusedScope === 'whole' ? 'text-[#6d1220] font-bold' : 'text-[#1e1719]'
                }`}
              >
                <span>Whole event ({budgets.length} items)</span>
                <span className="tabular-nums text-[#5c5054]">
                  PKR {totalEstimated.toLocaleString()} est &middot; PKR {totalSpent.toLocaleString()} spent
                </span>
              </button>

              {event.functions.map((fn) => {
                const count = Math.max(0, Math.floor(budgets.length / Math.max(1, event.functions.length)));
                return (
                  <button
                    key={fn.id}
                    type="button"
                    onClick={() => setFocusedScope(fn.id)}
                    className={`w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer ${
                      focusedScope === fn.id ? 'text-[#6d1220] font-bold' : 'text-[#1e1719]'
                    }`}
                  >
                    <span className="truncate">
                      {fn.title} ({count} items)
                    </span>
                    <span className="tabular-nums text-[#5c5054] shrink-0">
                      {fn.time}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#7b6c70] pt-1">
              Tap an event to focus its budget. The totals above cover all events.
            </p>
          </div>

          {/* Focused Event / Whole Event Breakdown Card */}
          <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-[#1e1719]">{focusedLabel}</h2>
              <button
                type="button"
                onClick={() => setShowBudgetForm((p) => !p)}
                className="min-h-[34px] px-3.5 py-1 rounded-full bg-[#6d1220] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showBudgetForm ? 'Close' : 'Add cost'}</span>
              </button>
            </div>

            {showBudgetForm && (
              <form
                onSubmit={handleBudgetSubmit}
                className="p-3.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] space-y-2.5"
              >
                <input
                  type="text"
                  required
                  value={bdgTitle}
                  onChange={(e) => setBdgTitle(e.target.value)}
                  placeholder="Expense item (e.g. Floral Arch & Stage)"
                  className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={bdgCategory}
                    onChange={(e) => setBdgCategory(e.target.value)}
                    className="px-2 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl"
                  >
                    <option>Venue &amp; Banquet</option>
                    <option>Decor &amp; Stage</option>
                    <option>Catering</option>
                    <option>Photography</option>
                  </select>
                  <input
                    type="number"
                    value={bdgEst}
                    onChange={(e) => setBdgEst(Number(e.target.value))}
                    placeholder="Est PKR"
                    className="px-2.5 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono"
                  />
                  <input
                    type="number"
                    value={bdgPaid}
                    onChange={(e) => setBdgPaid(Number(e.target.value))}
                    placeholder="Paid PKR"
                    className="px-2.5 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[38px] py-2 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Save Cost Item
                </button>
              </form>
            )}

            {budgets.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#faf6f4] border border-dashed border-[#e8dfe0] text-center text-xs text-[#5c5054]">
                No budget items for {focusedLabel} yet. Tap &ldquo;Add cost&rdquo; to log your first expense.
              </div>
            ) : (
              <div className="divide-y divide-[#f1e9ea]">
                {budgets.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#1e1719] truncate">{b.title}</div>
                      <div className="text-[11px] text-[#5c5054] truncate">
                        {b.category} &middot; Paid PKR {b.paidPkr.toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-[#6d1220] tabular-nums">
                        PKR {b.estimatedPkr.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => void onDeleteBudget(b.id)}
                        aria-label={`Remove ${b.title}`}
                        className="p-1.5 text-[#6d1220] hover:bg-[#fdf0f3] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TO-DO SUB-TAB ================= */}
      {activeSubTab === 'todo' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-3 gt-shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-[#1e1719]">
              Checklist ({todos.filter((t) => t.completed).length}/{todos.length})
            </h2>
            <div className="flex items-center gap-1">
              {(['all', 'pending', 'done'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTodoFilter(f)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                    todoFilter === f
                      ? 'bg-[#6d1220] text-white'
                      : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleTodoSubmit} className="flex gap-2">
            <input
              type="text"
              required
              value={todoTitle}
              onChange={(e) => setTodoTitle(e.target.value)}
              placeholder="Add task (e.g. Confirm valet & stage)"
              className="flex-1 px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
            />
            <input
              type="text"
              value={todoAssignee}
              onChange={(e) => setTodoAssignee(e.target.value)}
              placeholder="Lead"
              className="w-24 px-2.5 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
            />
            <button
              type="submit"
              className="min-h-[38px] px-4 rounded-xl bg-[#6d1220] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Add
            </button>
          </form>

          {filteredTodos.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#5c5054] bg-[#faf6f4] rounded-2xl">
              No tasks match this filter yet.
            </div>
          ) : (
            <div className="divide-y divide-[#f1e9ea]">
              {filteredTodos.map((t) => (
                <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => void onToggleTodo(t.id)}
                    className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
                  >
                    <CheckSquare
                      className={`w-4 h-4 shrink-0 ${
                        t.completed ? 'text-[#0e7a5f]' : 'text-[#8a7c80]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div
                        className={`font-semibold truncate ${
                          t.completed ? 'line-through text-[#8a7c80]' : 'text-[#1e1719]'
                        }`}
                      >
                        {t.title}
                      </div>
                      <div className="text-[11px] text-[#5c5054]">
                        {t.assignee} &middot; {t.priority}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteTodo(t.id)}
                    aria-label={`Delete ${t.title}`}
                    className="p-1.5 text-[#6d1220] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= GUESTS & QR PASSES SUB-TAB ================= */}
      {activeSubTab === 'guests' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-3 gt-shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1e1719]">
                Guests ({guests.length})
              </h2>
              <p className="text-[11px] text-[#5c5054]">
                Confirmed: {confirmedSeatsCount} seats
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckInQr()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#6d1220] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-[#dcba6d]" />
              <span>Check-In QR</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(['all', 'Confirmed', 'Pending'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setGuestFilter(status)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                  guestFilter === status
                    ? 'bg-[#6d1220] text-white'
                    : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                'All',
                'Bride Family',
                'Groom Family',
                'Friend Circle',
                'Cultural Affinity',
                'Corporate VIP',
              ] as const
            ).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setMobileGroupFilter(grp)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  mobileGroupFilter === grp
                    ? 'bg-[#dcba6d] text-[#2b1904]'
                    : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          {filteredGuests.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#5c5054] bg-[#faf6f4] rounded-2xl">
              No guests in this view yet — invite guests using your event link or QR code.
            </div>
          ) : (
            <div className="divide-y divide-[#f1e9ea]">
              {filteredGuests.map((g) => {
                const whatsappReminder = `https://wa.me/?text=${encodeURIComponent(
                  `Assalam-o-Alaikum ${g.name}! Warm reminder for ${event.couple} (${event.date} at ${event.venue}). Please confirm your ${g.seats} seats with code ${event.eventCode}.`
                )}`;
                return (
                  <div key={g.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#1e1719] truncate">{g.name}</div>
                      <div className="text-[11px] text-[#5c5054]">
                        {g.seats} seats &middot; {g.status} &middot;{' '}
                        <span className="font-mono text-[#6d1220]">
                          {g.checkInCode || buildGuestCheckInCode(event.eventCode, g.id)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {g.status !== 'Confirmed' && (
                        <a
                          href={whatsappReminder}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Send WhatsApp reminder to ${g.name}`}
                          className="min-h-[34px] px-2.5 py-1 rounded-full bg-[#ecfdf5] border border-[#0e7a5f]/30 text-[11px] font-bold text-[#0e7a5f] inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Remind</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenCheckInQr(g.id)}
                        className="min-h-[34px] px-3 py-1 rounded-full bg-[#faf6f4] border border-[#e8dfe0] text-[11px] font-bold text-[#6d1220] shrink-0 cursor-pointer"
                      >
                        QR Pass
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= JOBS (VENDORS & CHAT) SUB-TAB ================= */}
      {activeSubTab === 'jobs' && (
        <VendorDirectoryAndChat
          vendors={vendors}
          chats={chats}
          activeEvent={event}
          onRefreshState={onRefreshState}
          onToast={onToast}
        />
      )}

      {/* ================= MENU PLANNER SUB-TAB ================= */}
      {activeSubTab === 'menu' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#6d1220]" />
            <h2 className="font-serif text-lg font-bold text-[#1e1719]">Banquet Menu Planner</h2>
          </div>

          <div className="flex gap-2">
            <select
              value={newCourse}
              onChange={(e) => setNewCourse(e.target.value)}
              className="px-2.5 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
            >
              <option>Starter</option>
              <option>Main Course</option>
              <option>Live BBQ</option>
              <option>Dessert</option>
            </select>
            <input
              type="text"
              value={newDish}
              onChange={(e) => setNewDish(e.target.value)}
              placeholder="Dish name (e.g. Zafrani Pulao)"
              className="flex-1 px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
            />
            <button
              type="button"
              onClick={() => {
                if (!newDish.trim()) return;
                setMenuCourses((prev) => [
                  ...prev,
                  {
                    id: `m-${Date.now()}`,
                    course: newCourse,
                    dish: newDish.trim(),
                    ceremony: event.functions[0]?.title || event.eventTypeLabel,
                  },
                ]);
                setNewDish('');
                onToast('Dish saved to celebration menu.');
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#6d1220] text-white text-xs font-bold cursor-pointer"
            >
              + Add
            </button>
          </div>

          <div className="divide-y divide-[#f1e9ea]">
            {menuCourses.map((m) => (
              <div key={m.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#6d1220]">{m.course}</span>
                  <div className="font-semibold text-[#1e1719]">{m.dish}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuCourses((p) => p.filter((x) => x.id !== m.id))}
                  className="p-1.5 text-[#8a7c80] hover:text-[#6d1220] cursor-pointer"
                  aria-label={`Remove ${m.dish}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= SCHEDULE SUB-TAB ================= */}
      {activeSubTab === 'schedule' && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#6d1220]" />
            <h2 className="font-serif text-lg font-bold text-[#1e1719]">Ceremony Schedule</h2>
          </div>

          <div className="space-y-2.5">
            {event.functions.map((fn) => (
              <div
                key={fn.id}
                className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#1e1719] truncate">{fn.title}</div>
                  <div className="text-[11px] text-[#5c5054]">
                    {fn.time} &middot; {fn.gate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void onToggleFunction(event, fn.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer shrink-0 ${
                    fn.enabled ? 'bg-[#0e7a5f] text-white' : 'bg-white border border-[#e8dfe0] text-[#5c5054]'
                  }`}
                >
                  {fn.enabled ? 'Visible ON' : 'Hidden OFF'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= OFFERS & SALAMI/GIFTS SUB-TAB ================= */}
      {activeSubTab === 'offers' && (
        <div className="space-y-3">
          {onPatchEvent && (
            <HostGiftRegistryView
              event={event}
              vendors={vendors}
              onPatchEvent={onPatchEvent}
              onToggleOptionalModule={onToggleOptionalModule}
              onToast={onToast}
              compact
            />
          )}

          <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#6d1220]">
              <Tag className="w-3.5 h-3.5" />
              <span>Exclusive Partner Offers for {event.city}</span>
            </div>
            {vendors.slice(0, 3).map((v, i) => (
              <div
                key={v.id}
                className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#1e1719] truncate">{v.name}</div>
                  <div className="text-[11px] text-[#0e7a5f] font-semibold">
                    {i === 0 ? '15% Early-Bird Discount' : 'Complimentary Decor Lighting Upgrade'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeSubTab('jobs')}
                  className="px-3 py-1.5 rounded-full bg-[#6d1220] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Claim
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* ================= ALERTS & ANALYTICS SUB-TAB ================= */}
      {activeSubTab === 'alerts' && (
        <HostAnalyticsAndReminders
          activeEvent={event}
          guests={guests}
          budgets={budgets}
        />
      )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
