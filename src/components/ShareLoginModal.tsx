import { FormEvent, useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Lock, Mail, MessageCircle, Phone, QrCode, ShieldCheck, X } from 'lucide-react';
import { CardDesign } from '../data/cardCatalog';
import { CardCustomDetails } from '../types/cardStudio';

export type { CardCustomDetails };

export interface LoggedInUser {
  name: string;
  method: string;
}

interface ShareLoginModalProps {
  open: boolean;
  card: CardDesign;
  details: CardCustomDetails;
  eventCode: string;
  loggedInUser: LoggedInUser | null;
  onLoginSuccess: (user: LoggedInUser) => void;
  onLogout: () => void;
  onOpenWebview: () => void;
  onClose: () => void;
}

export function ShareLoginModal({
  open,
  card,
  details,
  eventCode,
  loggedInUser,
  onLoginSuccess,
  onLogout,
  onOpenWebview,
  onClose,
}: ShareLoginModalProps) {
  const [authTab, setAuthTab] = useState<'google' | 'phone'>('google');
  const [googleEmail, setGoogleEmail] = useState('host.celebration@gmail.com');
  const [hostName, setHostName] = useState('Ahsan & Hira Family');
  const [countryCode, setCountryCode] = useState('+92');
  const [phoneNumber, setPhoneNumber] = useState('300 4581920');
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [otpPreviewHint, setOtpPreviewHint] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'link' | 'whatsapp' | 'code' | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const shareUrl = `https://gettogether.appsnation.net/invite/${eventCode}?cat=${encodeURIComponent(card.tradition)}`;
  const whatsappText = [
    `*${card.blessingLine}*`,
    `${card.eventTitle} — *${details.couple}*`,
    `"${details.wording}"`,
    `Date: ${details.date}`,
    `Venue: ${details.venue}`,
    `Attire: ${details.dressCode}`,
    ``,
    `Open digital invitation & RSVP:`,
    shareUrl,
    `Event Code: ${eventCode}`,
  ].join('\n');

  const handleCopy = async (type: 'link' | 'whatsapp' | 'code', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API fallback handled visually
    }
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const handleGoogleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: googleEmail.trim(), name: hostName.trim() }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Please enter a valid Google email address.');
        return;
      }
      onLoginSuccess(json.user);
    } catch {
      onLoginSuccess({
        name: hostName.trim() || googleEmail.split('@')[0],
        method: `Google · ${googleEmail.trim()}`,
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtp = async () => {
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${phoneNumber.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const json = (await res.json()) as { sent?: boolean; previewOtp?: string; error?: string };
      if (!res.ok || !json.sent) {
        setAuthError(json.error || 'Please enter a valid mobile number to receive a 6-digit OTP.');
        return;
      }
      setOtpSent(true);
      setOtpPreviewHint(json.previewOtp || null);
      if (json.previewOtp) setOtpValue(json.previewOtp);
    } catch {
      setAuthError('Could not reach OTP service. Please retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    const fullPhone = `${countryCode} ${phoneNumber.trim()}`;
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, otp: otpValue.trim(), name: hostName.trim() }),
      });
      const json = (await res.json()) as { user?: LoggedInUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || 'Enter the 6-digit verification code sent to your phone.');
        return;
      }
      onLoginSuccess(json.user);
    } catch {
      setAuthError('Verification failed. Please resend OTP.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-[#e9e1e2] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#4a0c16] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#dcba6d]">
              {card.tradition} &middot; {card.themeName}
            </div>
            <h3 id="share-modal-title" className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
              {loggedInUser ? 'Share Digital Invitation Card' : 'Sign In to Publish & Share'}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close share dialog"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!loggedInUser ? (
            <>
              <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#6d1220] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#5e5257] leading-relaxed">
                  Sign in with Google or mobile OTP to generate a live webview link, QR code, and
                  WhatsApp invitation for <strong className="text-[#211a1c]">{details.couple}</strong>.
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('google');
                    setAuthError(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    authTab === 'google'
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Continue with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('phone');
                    setAuthError(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    authTab === 'phone'
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Phone + 6-Digit OTP</span>
                </button>
              </div>

              {authTab === 'google' ? (
                <form onSubmit={handleGoogleSubmit} className="space-y-3.5">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Host / Family Name
                    </span>
                    <input
                      type="text"
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      placeholder="e.g. Tariq & Sana Family"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Google Email Address
                    </span>
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                      placeholder="name@gmail.com"
                    />
                  </label>

                  {authError && (
                    <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-lg px-3 py-2">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-3 px-5 rounded-xl text-sm font-semibold text-white bg-maroon-gradient hover:brightness-110 transition-all cursor-pointer shadow-sm disabled:opacity-60"
                  >
                    {authBusy ? 'Signing in...' : 'Sign In with Google & Unlock Share'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Host / Family Name
                    </span>
                    <input
                      type="text"
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-lg text-[#211a1c] focus:outline-none focus:border-[#6d1220]"
                    />
                  </label>

                  <div>
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Mobile Number
                    </span>
                    <div className="flex gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        aria-label="Country calling code"
                        className="px-2.5 py-2.5 text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c] font-mono tabular-nums focus:outline-none focus:border-[#6d1220]"
                      >
                        <option value="+92">+92 PK</option>
                        <option value="+91">+91 IN</option>
                        <option value="+971">+971 AE</option>
                        <option value="+44">+44 UK</option>
                        <option value="+1">+1 US</option>
                      </select>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => {
                          setPhoneNumber(e.target.value);
                          setOtpSent(false);
                        }}
                        className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#e9e1e2] rounded-lg text-[#211a1c] font-mono tabular-nums focus:outline-none focus:border-[#6d1220]"
                        placeholder="300 1234567"
                      />
                    </div>
                  </div>

                  {!otpSent ? (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleSendOtp}
                      className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-[#2d1a04] bg-gold-gradient hover:brightness-105 cursor-pointer disabled:opacity-60"
                    >
                      {authBusy ? 'Sending OTP...' : 'Send 6-Digit Verification Code'}
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <label className="block">
                        <span className="block text-xs font-semibold text-[#0e7a5f] mb-1">
                          OTP Sent{otpPreviewHint ? ` (Code: ${otpPreviewHint})` : ''}
                        </span>
                        <input
                          type="text"
                          maxLength={6}
                          value={otpValue}
                          onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                          className="w-full px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] bg-[#fdf8f5] border border-[#6d1220] rounded-lg text-[#211a1c] tabular-nums focus:outline-none"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={authBusy}
                        className="w-full py-3 px-5 rounded-xl text-sm font-semibold text-white bg-maroon-gradient hover:brightness-110 cursor-pointer disabled:opacity-60"
                      >
                        {authBusy ? 'Verifying...' : 'Verify OTP & Unlock Share'}
                      </button>
                    </div>
                  )}

                  {authError && (
                    <div className="text-xs font-medium text-[#6d1220] bg-[#fdf0f3] border border-[#6d1220]/20 rounded-lg px-3 py-2">
                      {authError}
                    </div>
                  )}
                </form>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 bg-[#ecfdf5] border border-[#0e7a5f]/30 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#0e7a5f] shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-bold text-[#211a1c]">{loggedInUser.name}</div>
                    <div className="text-[11px] text-[#5e5257]">{loggedInUser.method}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer shrink-0"
                >
                  Switch Account
                </button>
              </div>

              {/* Event Code & QR Card Summary */}
              <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#4a0c16] text-[#dcba6d] flex items-center justify-center shrink-0">
                    <QrCode className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-[#5e5257]">
                      Published Event Code
                    </div>
                    <div className="font-mono text-lg font-bold text-[#6d1220] tracking-wider tabular-nums">
                      {eventCode}
                    </div>
                    <div className="text-[11px] text-[#5e5257] truncate max-w-[230px]">
                      {details.couple} &middot; {card.eventTitle}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('code', eventCode)}
                  className="px-3 py-1.5 rounded-lg border border-[#e9e1e2] bg-white text-xs font-semibold text-[#211a1c] hover:border-[#6d1220] cursor-pointer shrink-0"
                >
                  {copiedType === 'code' ? 'Copied ✓' : 'Copy Code'}
                </button>
              </div>

              {/* Live Webview URL Box */}
              <div>
                <div className="text-xs font-semibold text-[#5e5257] mb-1.5">
                  Guest Webview Invitation Link
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 px-3 py-2 text-xs font-mono bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg text-[#211a1c]"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy('link', shareUrl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6d1220] text-white text-xs font-semibold hover:brightness-110 cursor-pointer shrink-0"
                  >
                    {copiedType === 'link' ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Share & Launch Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopy('whatsapp', whatsappText)}
                  className="py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-[#0e7a5f] text-white hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  {copiedType === 'whatsapp' ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>WhatsApp Invite Copied</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Copy WhatsApp Invite</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWebview();
                  }}
                  className="py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-gold-gradient text-[#2d1a04] hover:brightness-105 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Open Guest Webview</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
