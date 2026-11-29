import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Link2,
  Plus,
  QrCode,
  Search,
  Share2,
  Sparkles,
  Store,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  AppEventRecord,
  AppVendorModeration,
  GiftRegistryItem,
} from '../types/appWorkspace';
import { EventQrMatrix } from './EventQrMatrix';

interface HostGiftRegistryViewProps {
  event: AppEventRecord;
  vendors: AppVendorModeration[];
  onPatchEvent: (ev: AppEventRecord, patch: Partial<AppEventRecord>, msg: string) => Promise<void>;
  onToggleOptionalModule: (
    ev: AppEventRecord,
    key: 'dressCode' | 'mealPreference' | 'salami' | 'giftRegistry'
  ) => Promise<void>;
  onToast: (msg: string) => void;
  compact?: boolean;
}

const REGISTRY_CATEGORIES = [
  'Vendor Experience',
  'Home & Dining',
  'Kitchen & Appliances',
  'Bridal & Wardrobe',
  'Honeymoon Fund',
];

export function HostGiftRegistryView({
  event,
  vendors,
  onPatchEvent,
  onToggleOptionalModule,
  onToast,
  compact = false,
}: HostGiftRegistryViewProps) {
  const [curatorTab, setCuratorTab] = useState<'vendors' | 'custom'>('vendors');
  const [selectedVendorId, setSelectedVendorId] = useState<string>('all');
  const [vendorSearch, setVendorSearch] = useState('');
  const [showShareQr, setShowShareQr] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Custom item fields
  const [customTitle, setCustomTitle] = useState('');
  const [customVendorId, setCustomVendorId] = useState<string>('custom');
  const [customCategory, setCustomCategory] = useState('Home & Dining');
  const [customPrice, setCustomPrice] = useState(25000);
  const [customUrl, setCustomUrl] = useState('');

  // Salami account edit
  const [salamiDraft, setSalamiDraft] = useState(event.salamiAccount || '');

  const opts = event.enabledOptions ?? {
    dressCode: false,
    mealPreference: false,
    salami: false,
    giftRegistry: false,
  };

  const items = event.giftRegistryItems ?? [];
  const claimedCount = items.filter((i) => Boolean(i.claimedBy)).length;
  const totalValuePkr = items.reduce((acc, i) => acc + (i.pricePkr || 0), 0);
  const claimedValuePkr = items
    .filter((i) => Boolean(i.claimedBy))
    .reduce((acc, i) => acc + (i.pricePkr || 0), 0);
  const completionPct =
    items.length > 0 ? Math.round((claimedCount / items.length) * 100) : 0;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://gettogether.appsnation.net';
  const shareRegistryUrl = `${origin}/e/${event.eventCode}?tab=registry`;

  // Flatten all preferred vendors' packages + signature experiences for 1-click curation
  const vendorCatalogItems = useMemo(() => {
    const q = vendorSearch.trim().toLowerCase();
    const approvedOrAll = vendors.filter((v) => v.status !== 'Suspended');
    return approvedOrAll
      .filter((v) => selectedVendorId === 'all' || v.id === selectedVendorId)
      .flatMap((v) => {
        const pkgs = v.servicePackages ?? [];
        if (pkgs.length > 0) {
          return pkgs.map((pkg) => ({
            sourceKey: `${v.id}-${pkg.id}`,
            vendorId: v.id,
            vendorName: v.name,
            vendorCategory: v.category,
            vendorCity: v.city,
            title: pkg.name,
            category: `${v.category} Gift`,
            pricePkr: pkg.discountedPricePkr || pkg.originalPricePkr || 25000,
            imageUrl: pkg.imageUrl || v.imageUrl,
            description: pkg.description,
          }));
        }
        return [
          {
            sourceKey: `${v.id}-voucher`,
            vendorId: v.id,
            vendorName: v.name,
            vendorCategory: v.category,
            vendorCity: v.city,
            title: `${v.name} Celebration Gift Contribution`,
            category: `${v.category} Gift`,
            pricePkr: 35000,
            imageUrl: v.imageUrl,
            description: v.description || `Gift voucher curated from ${v.name}`,
          },
        ];
      })
      .filter((entry) => {
        if (!q) return true;
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.vendorName.toLowerCase().includes(q) ||
          entry.category.toLowerCase().includes(q) ||
          entry.vendorCity.toLowerCase().includes(q)
        );
      });
  }, [vendors, selectedVendorId, vendorSearch]);

  const handleCopyRegistryLink = () => {
    navigator.clipboard?.writeText(shareRegistryUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
    onToast(`Shareable Gift Registry link copied for ${event.couple}.`);
  };

  const handleShareWhatsApp = () => {
    const text = `You're invited to ${event.couple} (${event.eventTypeLabel})! View our curated Gift Registry & wishlist here: ${shareRegistryUrl}`;
    if (typeof window !== 'undefined') {
      const a = document.createElement('a');
      a.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
    }
  };

  const handleAddFromVendor = async (entry: (typeof vendorCatalogItems)[number]) => {
    const nextItem: GiftRegistryItem = {
      id: `reg-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      title: entry.title,
      category: entry.category,
      pricePkr: entry.pricePkr,
      vendorId: entry.vendorId,
      vendorName: entry.vendorName,
      imageUrl: entry.imageUrl,
      purchaseUrl: shareRegistryUrl,
    };
    await onPatchEvent(
      event,
      {
        enabledOptions: { ...opts, giftRegistry: true },
        giftRegistryItems: [nextItem, ...items],
      },
      `Added "${entry.title}" from ${entry.vendorName} to Gift Registry!`
    );
  };

  const handleAddCustomItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const pickedVendor = vendors.find((v) => v.id === customVendorId);
    const nextItem: GiftRegistryItem = {
      id: `reg-${Date.now()}`,
      title: customTitle.trim(),
      category: customCategory,
      pricePkr: Math.max(500, Number(customPrice) || 15000),
      vendorId: pickedVendor?.id,
      vendorName: pickedVendor?.name || 'Custom Preferred Store',
      imageUrl: pickedVendor?.imageUrl,
      purchaseUrl: customUrl.trim() || undefined,
    };
    await onPatchEvent(
      event,
      {
        enabledOptions: { ...opts, giftRegistry: true },
        giftRegistryItems: [nextItem, ...items],
      },
      `Added "${nextItem.title}" to Gift Registry!`
    );
    setCustomTitle('');
    setCustomUrl('');
  };

  const handleToggleClaimedManual = async (itemId: string) => {
    const updated = items.map((item) => {
      if (item.id !== itemId) return item;
      return {
        ...item,
        claimedBy: item.claimedBy ? undefined : 'Reserved by Family Guest',
      };
    });
    await onPatchEvent(event, { giftRegistryItems: updated }, 'Gift reservation status updated.');
  };

  const handleDeleteGift = async (itemId: string) => {
    const updated = items.filter((item) => item.id !== itemId);
    await onPatchEvent(event, { giftRegistryItems: updated }, 'Gift item removed from registry.');
  };

  const handleSaveSalamiAccount = async (e: FormEvent) => {
    e.preventDefault();
    await onPatchEvent(
      event,
      { salamiAccount: salamiDraft.trim() },
      'Digital Salami transfer details updated.'
    );
  };

  return (
    <div className="space-y-4">
      {/* Header + Module Switches + Summary Metrics */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#c19a4b]">
              <Gift className="w-3.5 h-3.5 text-[#6d1220]" aria-hidden="true" />
              <span>Digital Gift Registry &amp; Vendor Curation</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1e1719] mt-0.5">
              {event.couple} &mdash; Curated Wishlist
            </h2>
            <p className="text-xs text-[#5c5054] mt-0.5">
              Curate gifts and experiences from preferred vendors, then share one guest link for instant reservation or purchase.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void onToggleOptionalModule(event, 'giftRegistry')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                opts.giftRegistry
                  ? 'bg-[#0e7a5f] text-white'
                  : 'bg-[#faf6f4] border border-[#e8dfe0] text-[#5c5054]'
              }`}
            >
              Registry: {opts.giftRegistry ? 'Live ON' : 'Hidden OFF'}
            </button>

            <button
              type="button"
              onClick={() => void onToggleOptionalModule(event, 'salami')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                opts.salami
                  ? 'bg-[#6d1220] text-white'
                  : 'bg-[#faf6f4] border border-[#e8dfe0] text-[#5c5054]'
              }`}
            >
              Salami Box: {opts.salami ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'} gap-3`}>
          <div className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0]">
            <div className="text-[11px] font-semibold text-[#5c5054]">Curated Items</div>
            <div className="font-serif text-xl font-bold text-[#6d1220] tabular-nums mt-0.5">
              {items.length}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0]">
            <div className="text-[11px] font-semibold text-[#5c5054]">Purchased / Reserved</div>
            <div className="font-serif text-xl font-bold text-[#0e7a5f] tabular-nums mt-0.5">
              {claimedCount} ({completionPct}%)
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0]">
            <div className="text-[11px] font-semibold text-[#5c5054]">Registry Value</div>
            <div className="font-mono text-sm sm:text-base font-bold text-[#1e1719] tabular-nums mt-1">
              PKR {totalValuePkr.toLocaleString()}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0]">
            <div className="text-[11px] font-semibold text-[#5c5054]">Gifted So Far</div>
            <div className="font-mono text-sm sm:text-base font-bold text-[#0e7a5f] tabular-nums mt-1">
              PKR {claimedValuePkr.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Shareable Guest Registry Link Bar */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#4a0c16] text-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Link2 className="w-4 h-4 text-[#dcba6d] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#dcba6d]">
                  Shareable Guest Registry Link
                </div>
                <div className="font-mono text-xs text-white/95 truncate">
                  {shareRegistryUrl}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyRegistryLink}
                className="min-h-[34px] px-3 py-1.5 rounded-full bg-white text-[#4a0c16] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#fdf8f5]"
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 text-[#0e7a5f]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="min-h-[34px] px-3 py-1.5 rounded-full bg-[#dcba6d] text-[#2b1904] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-105"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setShowShareQr((p) => !p)}
                className="min-h-[34px] px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-white/25"
              >
                <QrCode className="w-3.5 h-3.5 text-[#dcba6d]" />
                <span>{showShareQr ? 'Hide QR' : 'QR'}</span>
              </button>
            </div>
          </div>

          {showShareQr && (
            <div className="p-3 rounded-xl bg-white text-[#1e1719] flex flex-col sm:flex-row items-center gap-3">
              <EventQrMatrix value={shareRegistryUrl} size={96} />
              <div className="text-xs text-center sm:text-left space-y-1">
                <div className="font-bold text-[#6d1220]">
                  Scan to Open {event.couple} Gift Registry
                </div>
                <p className="text-[#5c5054]">
                  Print on table welcome cards or share digitally so guests can purchase or reserve gifts cleanly.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Digital Salami Box Editor (when Salami enabled) */}
        {opts.salami && (
          <form
            onSubmit={handleSaveSalamiAccount}
            className="p-3.5 rounded-2xl bg-[#fdf8f5] border border-[#e8dfe0] flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5"
          >
            <label className="flex-1 block">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220] mb-1">
                <Wallet className="w-3.5 h-3.5" />
                <span>Digital Salami Wallet / IBAN Account</span>
              </span>
              <input
                type="text"
                value={salamiDraft}
                onChange={(e) => setSalamiDraft(e.target.value)}
                placeholder="e.g. JazzCash / SadaPay · 0300-4128901"
                className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono"
              />
            </label>
            <button
              type="submit"
              className="min-h-[38px] px-4 py-2 rounded-xl bg-[#6d1220] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Save Salami Account
            </button>
          </form>
        )}
      </div>

      {/* Curate Gift Items: Preferred Vendors vs Custom Item */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-bold text-[#1e1719]">
            Add Gifts to Registry
          </h3>
          <div className="inline-flex p-1 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-bold">
            <button
              type="button"
              onClick={() => setCuratorTab('vendors')}
              className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
                curatorTab === 'vendors'
                  ? 'bg-[#6d1220] text-white'
                  : 'text-[#5c5054] hover:text-[#1e1719]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>From Preferred Vendors</span>
            </button>
            <button
              type="button"
              onClick={() => setCuratorTab('custom')}
              className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
                curatorTab === 'custom'
                  ? 'bg-[#6d1220] text-white'
                  : 'text-[#5c5054] hover:text-[#1e1719]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Custom Gift Item</span>
            </button>
          </div>
        </div>

        {curatorTab === 'vendors' ? (
          <div className="space-y-3">
            {/* Vendor Filter Strip + Search */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#5c5054] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={vendorSearch}
                  onChange={(e) => setVendorSearch(e.target.value)}
                  placeholder="Search vendor gifts, dining packages, bridal vouchers..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                />
              </div>

              <select
                value={selectedVendorId}
                onChange={(e) => setSelectedVendorId(e.target.value)}
                aria-label="Filter by preferred vendor"
                className="px-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-semibold text-[#1e1719]"
              >
                <option value="all">All Preferred Vendors</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Vendor Package & Experience Grid */}
            <div
              className={`grid ${
                compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              } gap-3 max-h-[340px] overflow-y-auto pr-1`}
            >
              {vendorCatalogItems.map((entry) => {
                const alreadyAdded = items.some(
                  (i) => i.title.toLowerCase() === entry.title.toLowerCase()
                );
                return (
                  <div
                    key={entry.sourceKey}
                    className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex gap-2.5 items-start">
                      {entry.imageUrl && (
                        <img
                          src={entry.imageUrl}
                          alt={entry.title}
                          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#e8dfe0]"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold text-[#6d1220] truncate">
                          {entry.vendorName} &middot; {entry.vendorCity}
                        </div>
                        <div className="font-serif text-sm font-bold text-[#1e1719] leading-snug line-clamp-2">
                          {entry.title}
                        </div>
                        <div className="font-mono text-xs font-bold text-[#0e7a5f] mt-0.5">
                          PKR {entry.pricePkr.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => void handleAddFromVendor(entry)}
                      className={`w-full min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        alreadyAdded
                          ? 'bg-[#ecfdf5] text-[#0e7a5f] border border-[#0e7a5f]/25 cursor-default'
                          : 'bg-maroon-gradient text-white hover:brightness-110'
                      }`}
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to Registry</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#dcba6d]" />
                          <span>Add from {entry.vendorName.split(' ')[0]}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleAddCustomItem}
            className="p-4 bg-[#faf6f4] rounded-2xl border border-[#e8dfe0] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <label className="block sm:col-span-4">
              <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                Gift Item Title *
              </span>
              <input
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Royal Dinnerware Set"
                className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl"
              />
            </label>

            <label className="block sm:col-span-3">
              <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                Preferred Vendor
              </span>
              <select
                value={customVendorId}
                onChange={(e) => setCustomVendorId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl"
              >
                <option value="custom">Custom / Boutique Store</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-3">
              <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                Category
              </span>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl"
              >
                {REGISTRY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                Price (PKR)
              </span>
              <input
                type="number"
                value={customPrice}
                onChange={(e) => setCustomPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono tabular-nums"
              />
            </label>

            <label className="block sm:col-span-9">
              <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                Optional Store Purchase URL (for guests)
              </span>
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://store.example.com/product"
                className="w-full px-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl"
              />
            </label>

            <button
              type="submit"
              className="sm:col-span-3 min-h-[38px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110"
            >
              <Plus className="w-3.5 h-3.5 text-[#dcba6d]" />
              <span>Add to Registry</span>
            </button>
          </form>
        )}
      </div>

      {/* Curated Registry Items List */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-6 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-bold text-[#1e1719] inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#c19a4b]" aria-hidden="true" />
            <span>Your Curated Guest Wishlist ({items.length})</span>
          </h3>
          {!opts.giftRegistry && items.length > 0 && (
            <button
              type="button"
              onClick={() => void onToggleOptionalModule(event, 'giftRegistry')}
              className="text-xs font-bold text-[#0e7a5f] hover:underline cursor-pointer"
            >
              Turn Registry ON for Guests &rarr;
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#5c5054] bg-[#faf6f4] rounded-2xl border border-dashed border-[#e8dfe0]">
            No items curated yet. Pick gifts or experiences from your preferred vendors above.
          </div>
        ) : (
          <div
            className={`grid ${
              compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            } gap-3`}
          >
            {items.map((item) => {
              const isClaimed = Boolean(item.claimedBy);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 text-xs ${
                    isClaimed
                      ? 'bg-[#ecfdf5]/40 border-[#0e7a5f]/30'
                      : 'bg-[#faf6f4] border-[#e8dfe0]'
                  }`}
                >
                  <div className="flex gap-3 items-start">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#e8dfe0]"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold text-[#6d1220] truncate">
                        {item.vendorName || item.category}
                      </div>
                      <div className="font-serif text-base font-bold text-[#1e1719] mt-0.5 leading-snug">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#5c5054]">{item.category}</div>
                      <div className="font-mono font-bold text-[#1e1719] mt-1 tabular-nums">
                        PKR {item.pricePkr.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#e8dfe0] flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold truncate ${
                        isClaimed ? 'text-[#0e7a5f]' : 'text-[#b45309]'
                      }`}
                    >
                      {isClaimed ? `Purchased · ${item.claimedBy}` : 'Available for guests'}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.purchaseUrl && item.purchaseUrl.startsWith('http') && (
                        <a
                          href={item.purchaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open link for ${item.title}`}
                          className="p-1.5 rounded-lg bg-white border border-[#e8dfe0] text-[#6d1220] hover:border-[#6d1220]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleToggleClaimedManual(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfe0] hover:border-[#6d1220] text-[11px] font-semibold text-[#1e1719] cursor-pointer"
                      >
                        {isClaimed ? 'Reopen' : 'Mark Purchased'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteGift(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1.5 rounded-lg bg-white border border-[#e8dfe0] text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
