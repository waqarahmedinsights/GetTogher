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
      ? 'w-7 h-7 rounded-lg p-0.5'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl p-1'
      : size === 'lg'
      ? 'w-14 h-14 rounded-2xl p-1.5'
      : 'w-10 h-10 rounded-xl p-1';
  return (
    <span
      className={`inline-flex items-center justify-center bg-white border border-[#dcba6d]/60 shadow-xs shrink-0 overflow-hidden ${dimClass} ${className}`}
    >
      <img
        src={LOGO_PATHS.whiteBg}
        alt="GetTogether app icon"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain"
      />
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
