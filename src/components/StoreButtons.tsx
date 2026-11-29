import { Globe } from 'lucide-react';

export type StorePlatform = 'ios' | 'android' | 'web';

export function AppleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3" />
    </svg>
  );
}

export function GooglePlayIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.226-.994.61-1.335z"
      />
      <path
        fill="#34A853"
        d="M17.305 8.488L13.793 12l3.512 3.512 3.967-2.256c.97-.552.97-1.96 0-2.512l-3.967-2.256z"
      />
      <path
        fill="#FBBC05"
        d="M17.305 15.512L13.793 12 3.61 22.186c.42.37 1.04.46 1.61.136l12.085-6.81z"
      />
      <path
        fill="#EA4335"
        d="M3.61 1.814L13.793 12l3.512-3.512L5.22 1.678c-.57-.324-1.19-.234-1.61.136z"
      />
    </svg>
  );
}

interface StoreButtonsProps {
  onSelectPlatform: (platform: StorePlatform) => void;
  tone?: 'dark' | 'light';
  showWeb?: boolean;
  compact?: boolean;
}

export function StoreButtons({
  onSelectPlatform,
  tone = 'dark',
  showWeb = true,
  compact = false,
}: StoreButtonsProps) {
  const baseBtn =
    tone === 'dark'
      ? 'bg-[#1b080d] text-white border border-white/25 hover:border-[#dcba6d] hover:bg-[#2a0c14]'
      : 'bg-[#211a1c] text-white border border-[#211a1c] hover:bg-[#3a121c]';

  const pad = compact ? 'px-3.5 py-2' : 'px-4 py-2.5';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => onSelectPlatform('ios')}
        className={`inline-flex items-center gap-3 rounded-xl transition-editorial cursor-pointer whitespace-nowrap shrink-0 text-left ${baseBtn} ${pad}`}
      >
        <AppleIcon className={compact ? 'w-5 h-5 shrink-0' : 'w-6 h-6 shrink-0'} />
        <span className="leading-tight">
          <span className="block text-[10px] opacity-80 font-medium">Download on the</span>
          <span className="block text-sm font-semibold tracking-tight">App Store</span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectPlatform('android')}
        className={`inline-flex items-center gap-3 rounded-xl transition-editorial cursor-pointer whitespace-nowrap shrink-0 text-left ${baseBtn} ${pad}`}
      >
        <GooglePlayIcon className={compact ? 'w-5 h-5 shrink-0' : 'w-6 h-6 shrink-0'} />
        <span className="leading-tight">
          <span className="block text-[10px] opacity-80 font-medium">GET IT ON</span>
          <span className="block text-sm font-semibold tracking-tight">Google Play</span>
        </span>
      </button>

      {showWeb && (
        <button
          type="button"
          onClick={() => onSelectPlatform('web')}
          className={`inline-flex items-center gap-2.5 rounded-xl transition-editorial cursor-pointer whitespace-nowrap shrink-0 text-left ${
            tone === 'dark'
              ? 'bg-white/10 text-white border border-white/30 hover:bg-white/20'
              : 'bg-white text-[#211a1c] border border-[#e9e1e2] hover:border-[#6d1220]'
          } ${pad}`}
        >
          <Globe
            className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} ${
              tone === 'dark' ? 'text-[#dcba6d]' : 'text-[#6d1220]'
            } shrink-0`}
            aria-hidden="true"
          />
          <span className="leading-tight">
            <span className="block text-[10px] opacity-80 font-medium">Use instantly on</span>
            <span className="block text-sm font-semibold tracking-tight">Web Browser</span>
          </span>
        </button>
      )}
    </div>
  );
}
