import { useRef, useState } from 'react';
import {
  Clock,
  Heart,
  MapPin,
  Mic,
  Palette,
  Plus,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { queryCardDatabase } from '../data/largeCatalogDb';
import {
  AppEventRecord,
  GuestbookEntry,
  MoodboardPin,
  StagePin,
  TimelineItem,
} from '../types/appWorkspace';
import { triggerHaptic } from '../utils/haptics';

interface HostInteractiveSpacesProps {
  activeEvent: AppEventRecord;
  guestbook: GuestbookEntry[];
  moodboard: MoodboardPin[];
  onPatchEvent: (eventId: string, patch: Partial<AppEventRecord>) => Promise<void>;
  onAddGuestbookEntry: (entry: GuestbookEntry) => void;
  onAddMoodboardPin: (pin: MoodboardPin) => void;
  onRemoveMoodboardPin: (pinId: string) => void;
}

type SpaceTab = 'timeline' | 'stage-pins' | 'moodboard' | 'guestbook';

export function HostInteractiveSpaces({
  activeEvent,
  guestbook,
  moodboard,
  onPatchEvent,
  onAddGuestbookEntry,
  onAddMoodboardPin,
  onRemoveMoodboardPin,
}: HostInteractiveSpacesProps) {
  const [spaceTab, setSpaceTab] = useState<SpaceTab>('timeline');

  // Timeline state
  const [tlTime, setTlTime] = useState('07:45 PM');
  const [tlTitle, setTlTitle] = useState('');
  const [tlOwner, setTlOwner] = useState('');
  const [tlLocation, setTlLocation] = useState('');

  // Stage Pin state
  const [pinLabel, setPinLabel] = useState('Bridal & Stage Backdrop');
  const [pinZone, setPinZone] = useState('North Crystal Wing');
  const [venueMapInput, setVenueMapInput] = useState(
    activeEvent.venueMapImageUrl || activeEvent.bgImageUrl || ''
  );

  // Moodboard state
  const [pinNote, setPinNote] = useState('Chandelier & gold table runner match');

  // Guestbook & Voice Note state
  const [gbName, setGbName] = useState('');
  const [gbMessage, setGbMessage] = useState('');
  const [gbSaving, setGbSaving] = useState(false);
  const [recording, setRecording] = useState(false);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const timelineItems: TimelineItem[] = activeEvent.timelineItems ?? [];
  const stagePins: StagePin[] = activeEvent.stagePins ?? [];
  const eventWishes = guestbook.filter((w) => w.eventCode === activeEvent.eventCode);
  const eventMoodboard = moodboard.filter((m) => m.eventId === activeEvent.id);
  const suggestedCards = queryCardDatabase({
    category: activeEvent.tradition,
    offset: 0,
    limit: 6,
  }).cards;

  const handleAddTimelineItem = async () => {
    if (!tlTitle.trim()) return;
    triggerHaptic('medium');
    const nextItem: TimelineItem = {
      id: `tl-${Date.now()}`,
      time: tlTime.trim() || '08:00 PM',
      title: tlTitle.trim(),
      owner: tlOwner.trim() || 'Host Team',
      location: tlLocation.trim() || activeEvent.venue,
    };
    await onPatchEvent(activeEvent.id, {
      timelineItems: [...timelineItems, nextItem],
    });
    setTlTitle('');
    setTlOwner('');
    setTlLocation('');
  };

  const handleRemoveTimelineItem = async (id: string) => {
    await onPatchEvent(activeEvent.id, {
      timelineItems: timelineItems.filter((item) => item.id !== id),
    });
  };

  const handlePlaceStagePin = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pinLabel.trim()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    triggerHaptic('medium');
    const created: StagePin = {
      id: `pin-${Date.now()}`,
      label: pinLabel.trim(),
      zone: pinZone.trim() || 'Main Hall',
      xPct: Math.max(6, Math.min(94, xPct)),
      yPct: Math.max(8, Math.min(92, yPct)),
    };
    await onPatchEvent(activeEvent.id, {
      stagePins: [...stagePins, created],
    });
  };

  const handleRemovePin = async (pinId: string) => {
    await onPatchEvent(activeEvent.id, {
      stagePins: stagePins.filter((p) => p.id !== pinId),
    });
  };

  const handleSaveVenueMapImage = async () => {
    await onPatchEvent(activeEvent.id, { venueMapImageUrl: venueMapInput.trim() });
  };

  const handlePinTheme = async (card: { id: string; themeName: string; canvasImage: string }) => {
    triggerHaptic('medium');
    try {
      const res = await fetch(`/api/app/events/${encodeURIComponent(activeEvent.id)}/moodboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: card.id,
          themeName: card.themeName,
          imageUrl: card.canvasImage,
          note: pinNote.trim() || 'Shortlisted aesthetic inspiration',
          addedBy: 'Host Team',
        }),
      });
      const data = (await res.json()) as { pin?: MoodboardPin };
      if (res.ok && data.pin) onAddMoodboardPin(data.pin);
    } catch {
      // ignore network issue
    }
  };

  const handleDeletePin = async (pinId: string) => {
    try {
      await fetch(`/api/app/moodboard/${encodeURIComponent(pinId)}`, { method: 'DELETE' });
      onRemoveMoodboardPin(pinId);
    } catch {
      // ignore network issue
    }
  };

  const startVoiceRecording = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setAudioDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((tr) => tr.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
      triggerHaptic('light');
    } catch {
      setRecording(false);
    }
  };

  const stopVoiceRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    triggerHaptic('medium');
  };

  const handleSaveGuestbook = async () => {
    if (!gbMessage.trim() && !audioDataUrl) return;
    setGbSaving(true);
    triggerHaptic('success');
    try {
      const res = await fetch(
        `/api/app/events/${encodeURIComponent(activeEvent.id)}/guestbook`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guestName: gbName.trim() || 'Family Host',
            message: gbMessage.trim(),
            audioDataUrl: audioDataUrl || undefined,
          }),
        }
      );
      const data = (await res.json()) as { entry?: GuestbookEntry };
      if (res.ok && data.entry) {
        onAddGuestbookEntry(data.entry);
        setGbName('');
        setGbMessage('');
        setAudioDataUrl(null);
      }
    } finally {
      setGbSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Space Switcher */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-2xl bg-white border border-[#e8dfe0]">
        {[
          { id: 'timeline', label: 'Day-of Timeline', icon: Clock },
          { id: 'stage-pins', label: 'Venue Stage Map Pins', icon: MapPin },
          { id: 'moodboard', label: 'Aesthetic Moodboard', icon: Palette },
          { id: 'guestbook', label: 'Audio & Wishes Guestbook', icon: Heart },
        ].map((item) => {
          const Icon = item.icon;
          const active = spaceTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSpaceTab(item.id as SpaceTab)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active ? 'bg-[#6d1220] text-white' : 'text-[#5c5054] hover:bg-[#faf6f4]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Day-of Event Timeline */}
      {spaceTab === 'timeline' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card space-y-5">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1e1719]">
              Master Day-of Ceremony Runsheet &middot; {activeEvent.couple}
            </h3>
            <p className="text-xs text-[#5c5054] mt-0.5">
              Assign family coordinators, time slots, and entrance zones synced with the Dedicated Event Page.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={tlTime}
              onChange={(e) => setTlTime(e.target.value)}
              placeholder="Time (e.g. 07:30 PM)"
              className="px-3 py-2.5 rounded-xl border border-[#e8dfe0] text-xs"
            />
            <input
              type="text"
              value={tlTitle}
              onChange={(e) => setTlTitle(e.target.value)}
              placeholder="Milestone / Cue Title"
              className="px-3 py-2.5 rounded-xl border border-[#e8dfe0] text-xs sm:col-span-2"
            />
            <input
              type="text"
              value={tlOwner}
              onChange={(e) => setTlOwner(e.target.value)}
              placeholder="Coordinator Name"
              className="px-3 py-2.5 rounded-xl border border-[#e8dfe0] text-xs"
            />
            <input
              type="text"
              value={tlLocation}
              onChange={(e) => setTlLocation(e.target.value)}
              placeholder="Stage / Courtyard Zone"
              className="px-3 py-2.5 rounded-xl border border-[#e8dfe0] text-xs sm:col-span-3"
            />
            <button
              type="button"
              onClick={() => void handleAddTimelineItem()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#dcba6d]" />
              <span>Add Cue</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {timelineItems.map((item, idx) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#6d1220] text-[#dcba6d] text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#6d1220] font-mono">{item.time}</div>
                    <div className="font-serif text-base font-bold text-[#1e1719]">{item.title}</div>
                    <div className="text-xs text-[#5c5054]">
                      Lead: {item.owner} &middot; Zone: {item.location}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRemoveTimelineItem(item.id)}
                  aria-label="Remove timeline cue"
                  className="p-2 rounded-lg text-[#5c5054] hover:text-[#6d1220] hover:bg-white cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Interactive Venue Site Map & Stage Pins */}
      {spaceTab === 'stage-pins' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card space-y-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1e1719]">
              Interactive Venue Blueprint &amp; Stage Pins
            </h3>
            <p className="text-xs text-[#5c5054] mt-0.5">
              Set the pin label below and tap anywhere on the venue floorplan canvas to place interactive guest waypoints.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={pinLabel}
              onChange={(e) => setPinLabel(e.target.value)}
              placeholder="Pin label (e.g. Nikah Canopy)"
              className="px-3 py-2.5 rounded-xl border border-[#e8dfe0] text-xs"
            />
            <input
              type="text"
              value={pinZone}
              onChange={(e) => setPinZone(e.target.value)}
              placeholder="Hall / Gate name"
              className="px-3 py-2.5 rounded-xl border border-[#e8dfe0] text-xs"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={venueMapInput}
                onChange={(e) => setVenueMapInput(e.target.value)}
                placeholder="Floorplan URL (optional)"
                className="flex-1 px-3 py-2 rounded-xl border border-[#e8dfe0] text-xs"
              />
              <button
                type="button"
                onClick={() => void handleSaveVenueMapImage()}
                className="px-3 py-2 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-xs font-bold text-[#6d1220] cursor-pointer"
              >
                Set Bg
              </button>
            </div>
          </div>

          <div
            onClick={(e) => void handlePlaceStagePin(e)}
            role="button"
            tabIndex={0}
            className="relative h-72 sm:h-80 w-full rounded-2xl overflow-hidden border-2 border-[#c19a4b]/50 bg-[#2b0910] cursor-crosshair select-none"
          >
            <img
              src={
                activeEvent.venueMapImageUrl ||
                '/src/assets/images/vendor_marquee_hall_1795762602462.jpg'
              }
              alt="Venue floorplan canvas"
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/40" />
            <div className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-black/60 text-white text-[11px] font-semibold">
              Click anywhere on the layout to drop &ldquo;{pinLabel}&rdquo;
            </div>

            {stagePins.map((p) => (
              <div
                key={p.id}
                onClick={(ev) => ev.stopPropagation()}
                style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group"
              >
                <div className="px-2.5 py-1 rounded-xl bg-[#6d1220] border border-[#dcba6d] text-white text-[11px] font-bold shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                  <MapPin className="w-3.5 h-3.5 text-[#dcba6d]" />
                  <span>{p.label}</span>
                  <button
                    type="button"
                    onClick={() => void handleRemovePin(p.id)}
                    aria-label={`Remove pin ${p.label}`}
                    className="ml-1 text-white/70 hover:text-white cursor-pointer"
                  >
                    &times;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Collaborative Moodboard */}
      {spaceTab === 'moodboard' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card space-y-5">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1e1719]">
              Collaborative Aesthetic Moodboard
            </h3>
            <p className="text-xs text-[#5c5054] mt-0.5">
              Pin stationery themes &amp; floral palettes for planners and family elders to vote on.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="text"
              value={pinNote}
              onChange={(e) => setPinNote(e.target.value)}
              placeholder="Inspiration note for pinned template"
              className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl border border-[#e8dfe0] text-xs"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {suggestedCards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => void handlePinTheme(c)}
                className="p-2 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] hover:border-[#6d1220] text-left cursor-pointer transition-all"
              >
                <div className="h-20 rounded-lg overflow-hidden mb-1.5 bg-[#24060c]">
                  <img
                    src={c.canvasImage}
                    alt={c.themeName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-[11px] font-bold text-[#1e1719] truncate">{c.themeName}</div>
                <div className="text-[10px] font-semibold text-[#6d1220]">+ Pin to Board</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {eventMoodboard.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl overflow-hidden border border-[#e8dfe0] bg-[#faf6f4]"
              >
                <div className="h-36 overflow-hidden">
                  <img src={m.imageUrl} alt={m.themeName} className="w-full h-full object-cover" />
                </div>
                <div className="p-3.5 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-serif text-base font-bold text-[#1e1719]">
                      {m.themeName}
                    </div>
                    <p className="text-xs text-[#5c5054] mt-0.5">{m.note}</p>
                    <div className="text-[10px] text-[#6d1220] font-semibold mt-1">
                      Added by {m.addedBy}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeletePin(m.id)}
                    aria-label="Remove moodboard pin"
                    className="p-1.5 text-[#5c5054] hover:text-[#6d1220] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Digital Guestbook (Text Wishes + Voice Notes) */}
      {spaceTab === 'guestbook' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e8dfe0] gt-shadow-card space-y-5">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1e1719]">
              Digital Blessings &amp; Audio Voice Guestbook
            </h3>
            <p className="text-xs text-[#5c5054] mt-0.5">
              Collect written duaa &amp; congratulation notes plus live browser-recorded voice blessings for {activeEvent.couple}.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={gbName}
                onChange={(e) => setGbName(e.target.value)}
                placeholder="Your Name / Family"
                className="px-3.5 py-2.5 rounded-xl border border-[#e8dfe0] bg-white text-xs"
              />
              <input
                type="text"
                value={gbMessage}
                onChange={(e) => setGbMessage(e.target.value)}
                placeholder="Write a warm blessing note..."
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#e8dfe0] bg-white text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {!recording ? (
                  <button
                    type="button"
                    onClick={() => void startVoiceRecording()}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>{audioDataUrl ? 'Re-record Voice Note' : 'Record Voice Blessing'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#a4133c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer animate-pulse"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Recording</span>
                  </button>
                )}

                {audioDataUrl && !recording && (
                  <audio controls src={audioDataUrl} className="h-9 max-w-[210px]" />
                )}
              </div>

              <button
                type="button"
                disabled={gbSaving}
                onClick={() => void handleSaveGuestbook()}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5 text-[#dcba6d]" />
                <span>{gbSaving ? 'Saving...' : 'Post to Guestbook'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {eventWishes.map((w) => (
              <div
                key={w.id}
                className="p-4 rounded-2xl border border-[#e8dfe0] bg-[#faf6f4] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-base font-bold text-[#1e1719]">
                    {w.guestName}
                  </span>
                  <span className="text-[11px] text-[#5c5054]">{w.createdAt}</span>
                </div>
                <p className="text-xs text-[#5c5054] leading-relaxed">&ldquo;{w.message}&rdquo;</p>
                {w.audioDataUrl && <audio controls src={w.audioDataUrl} className="w-full h-9 mt-1" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
