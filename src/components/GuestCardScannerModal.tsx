import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Link2,
  QrCode,
  ScanLine,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { AppEventRecord } from '../types/appWorkspace';
import { EventQrMatrix } from './EventQrMatrix';

interface GuestCardScannerModalProps {
  open: boolean;
  availableEvents: AppEventRecord[];
  onClose: () => void;
  onAddByInput: (rawInput: string) => Promise<{ ok: boolean; message: string }>;
}

type ScanTab = 'link' | 'camera' | 'image';

export function GuestCardScannerModal({
  open,
  availableEvents,
  onClose,
  onAddByInput,
}: GuestCardScannerModalProps) {
  const [tab, setTab] = useState<ScanTab>('link');
  const [linkOrCode, setLinkOrCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  // Live Camera Scanning state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setStatusError(null);
      setStatusSuccess(null);
      setCameraError(null);
    }
    return () => {
      stopCamera();
    };
  }, [open]);

  const processDecodedValue = async (decoded: string) => {
    stopCamera();
    setBusy(true);
    setStatusError(null);
    const result = await onAddByInput(decoded);
    setBusy(false);
    if (result.ok) {
      setStatusSuccess(result.message);
      setLinkOrCode('');
      window.setTimeout(() => {
        onClose();
      }, 900);
    } else {
      setStatusError(result.message);
    }
  };

  const startCameraScanner = async () => {
    setCameraError(null);
    setStatusError(null);
    setStatusSuccess(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        'Camera access is unavailable in this browser window. Upload a QR screenshot or paste your invite link/code.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      const scanFrame = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (decoded?.data) {
              void processDecodedValue(decoded.data);
              return;
            }
          }
        }
        rafRef.current = window.requestAnimationFrame(scanFrame);
      };

      window.setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          void videoRef.current.play().catch(() => {});
          rafRef.current = window.requestAnimationFrame(scanFrame);
        }
      }, 80);
    } catch {
      setCameraError(
        'Camera permission declined or no camera hardware detected. You can upload a QR image file or tap a sample QR pass below.'
      );
    }
  };

  const handleImageFileScan = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusError(null);
    setStatusSuccess(null);
    setBusy(true);

    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setBusy(false);
        setStatusError('Could not process image canvas.');
        return;
      }
      ctx.drawImage(bitmap, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (!decoded?.data) {
        setBusy(false);
        setStatusError(
          'No valid QR code found in this image. Ensure the QR square is clear and well-lit.'
        );
        return;
      }
      await processDecodedValue(decoded.data);
    } catch {
      setBusy(false);
      setStatusError('Unable to read QR code from that image file.');
    }
  };

  const handleLinkSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!linkOrCode.trim()) return;
    await processDecodedValue(linkOrCode.trim());
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add invitation card via QR code, link, or code"
    >
      <div className="w-full max-w-xl bg-white border border-[#e8dfe0] rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-[#4a0c16] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#dcba6d]/20 border border-[#dcba6d]/40 flex items-center justify-center text-[#dcba6d]">
              <QrCode className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold leading-tight">
                Add Invitation Card
              </h2>
              <p className="text-[11px] text-[#ecd9e0]">
                Scan QR pass, upload QR image, or enter invite link / code
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close scanner dialog"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setTab('link');
                setStatusError(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                tab === 'link' ? 'bg-[#6d1220] text-white' : 'text-[#5c5054] hover:text-[#1e1719]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Link / Code</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('camera');
                setStatusError(null);
                void startCameraScanner();
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                tab === 'camera'
                  ? 'bg-[#6d1220] text-white'
                  : 'text-[#5c5054] hover:text-[#1e1719]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Scan QR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCamera();
                setTab('image');
                setStatusError(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                tab === 'image' ? 'bg-[#6d1220] text-white' : 'text-[#5c5054] hover:text-[#1e1719]'
              }`}
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>QR Image</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {statusSuccess && (
            <div className="bg-[#ecfdf5] border border-[#0e7a5f]/35 text-[#0e7a5f] rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusSuccess}</span>
            </div>
          )}

          {statusError && (
            <div className="bg-[#fdf0f3] border border-[#6d1220]/30 text-[#6d1220] rounded-2xl px-4 py-3 text-xs font-medium">
              {statusError}
            </div>
          )}

          {/* TAB 1: LINK OR INVITE CODE */}
          {tab === 'link' && (
            <form onSubmit={handleLinkSubmit} className="space-y-3">
              <label className="block">
                <span className="block text-xs font-semibold text-[#5c5054] mb-1.5">
                  Paste Event Link or Invite Code
                </span>
                <input
                  type="text"
                  required
                  value={linkOrCode}
                  onChange={(e) => setLinkOrCode(e.target.value)}
                  placeholder="e.g. https://gettogether.appsnation.net/e/GT-774120 or GT-774120"
                  className="w-full px-3.5 py-3 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl font-mono focus:outline-none focus:border-[#6d1220]"
                />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs sm:text-sm font-bold cursor-pointer hover:brightness-110 disabled:opacity-60"
              >
                {busy ? 'Finding Invitation Card...' : 'Find & Add Card to My Passes'}
              </button>
            </form>
          )}

          {/* TAB 2: LIVE CAMERA QR SCANNER */}
          {tab === 'camera' && (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-[#1e1719] aspect-video flex items-center justify-center border border-[#e8dfe0]">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
                />
                <canvas ref={canvasRef} className="hidden" />

                {cameraActive ? (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-44 h-44 rounded-2xl border-2 border-[#dcba6d] shadow-[0_0_0_999px_rgba(0,0,0,0.4)] flex items-center justify-center">
                      <ScanLine className="w-8 h-8 text-[#dcba6d] animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center space-y-3 text-white max-w-sm">
                    <Camera className="w-9 h-9 text-[#dcba6d] mx-auto" />
                    <div className="text-xs text-[#ecd9e0]">
                      {cameraError || 'Starting camera QR viewfinder...'}
                    </div>
                    <button
                      type="button"
                      onClick={() => void startCameraScanner()}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#dcba6d] text-[#2b1904] text-xs font-bold cursor-pointer"
                    >
                      Retry Camera Access
                    </button>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-[#5c5054] text-center">
                Point your camera at any GetTogether invitation QR pass. Card adds automatically upon
                detection.
              </p>
            </div>
          )}

          {/* TAB 3: UPLOAD / DROP QR PASS IMAGE */}
          {tab === 'image' && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageFileScan}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
                className="w-full py-8 px-4 rounded-2xl border-2 border-dashed border-[#c19a4b] bg-[#faf6f4] hover:bg-[#f4eded] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#6d1220] text-[#dcba6d] flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-[#1e1719]">
                  {busy ? 'Decoding QR Pass...' : 'Upload or Choose QR Pass Image'}
                </div>
                <div className="text-xs text-[#5c5054]">
                  Supports WhatsApp screenshots or downloaded PNG QR cards
                </div>
              </button>
            </div>
          )}

          {/* Quick QR Pass Samples for Instant Testing & Scanning */}
          {availableEvents.length > 0 && (
            <div className="pt-3 border-t border-[#e8dfe0] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5c5054]">
                <Sparkles className="w-3.5 h-3.5 text-[#c19a4b]" />
                <span>Quick Test: Tap a QR Pass to Scan &amp; Add Instantly</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableEvents.slice(0, 4).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void processDecodedValue(`https://gettogether.appsnation.net/e/${ev.eventCode}`)
                    }
                    className="p-2.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-left flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <div className="shrink-0">
                      <EventQrMatrix
                        value={`https://gettogether.appsnation.net/e/${ev.eventCode}`}
                        size={48}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] font-bold text-[#6d1220]">
                        {ev.eventCode}
                      </div>
                      <div className="font-serif text-xs font-bold text-[#1e1719] truncate">
                        {ev.couple}
                      </div>
                      <div className="text-[11px] text-[#5c5054] truncate">{ev.title}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
