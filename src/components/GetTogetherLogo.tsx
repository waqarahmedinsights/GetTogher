export const LOGO_PATHS = {
  whiteBg: '/assets/aistudio/GetTogether-logo-white-bg_09b6adb1.png',
  transparent: '/assets/aistudio/GetTogether-logo-transparent_1501dec8.png',
} as const;

interface GetTogetherLogoProps {
  variant?: 'maroon' | 'light';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function GetTogetherAppIcon({
  size = 'md',
  className = '',
}: {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const dimClass =
    size === 'xs'
      ? 'w-7 h-7 rounded-lg'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : 'w-10 h-10 rounded-xl';
  return (
    <span
      className={`inline-flex items-center justify-center bg-gradient-to-br from-[#fffaf2] via-[#f8efdb] to-[#ebd4a4] border border-[#dcba6d] shadow-xs shrink-0 overflow-hidden ${dimClass} ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="w-[78%] h-[78%]"
        fill="none"
        aria-label="GetTogether emblem"
      >
        <defs>
          <linearGradient id="gtSealRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9d1735" />
            <stop offset="100%" stopColor="#4a0c16" />
          </linearGradient>
        </defs>
        <circle
          cx="15.5"
          cy="20.5"
          r="9"
          stroke="url(#gtSealRing)"
          strokeWidth="2.4"
        />
        <circle
          cx="24.5"
          cy="20.5"
          r="9"
          stroke="#9b6f1e"
          strokeWidth="2.4"
        />
        <path
          d="M20 7.5L21.6 11.4L25.5 13L21.6 14.6L20 18.5L18.4 14.6L14.5 13L18.4 11.4L20 7.5Z"
          fill="#6d1220"
        />
      </svg>
    </span>
  );
}

export function GetTogetherLogo({
  variant = 'maroon',
  size = 'md',
}: GetTogetherLogoProps) {
  const isLight = variant === 'light';

  const heightClass =
    size === 'xs'
      ? 'h-8'
      : size === 'sm'
      ? 'h-11'
      : size === 'lg'
      ? 'h-20'
      : 'h-14';

  if (isLight) {
    return (
      <span className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm border border-[#e9e1e2] shrink-0">
        <img
          src={LOGO_PATHS.whiteBg}
          alt="GetTogether — Every Celebration, Together"
          referrerPolicy="no-referrer"
          className={`${heightClass} w-auto object-contain`}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center shrink-0">
      <img
        src={LOGO_PATHS.transparent}
        alt="GetTogether — Every Celebration, Together"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain`}
      />
    </span>
  );
}
