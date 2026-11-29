import { PinterestDesignStyle } from '../types/cardStudio';
import { hexToRgba, isHexDark } from '../utils/contrastTheme';

interface CoutureCardBackdropProps {
  isDark: boolean;
  accentColor: string;
  bgHex?: string;
  bgImageUrl?: string;
  designStyle?: PinterestDesignStyle;
  tradition?: string;
  compact?: boolean;
}

function resolveStationeryGradient(
  isDark: boolean,
  bgHex: string | undefined,
  tradition: string | undefined,
  designStyle: PinterestDesignStyle | undefined
): string {
  if (bgHex && !isDark) {
    return `radial-gradient(circle at 18% 12%, rgba(220,186,109,0.22) 0%, transparent 48%), radial-gradient(circle at 86% 90%, rgba(109,18,32,0.08) 0%, transparent 52%), linear-gradient(155deg, #fffdf9 0%, ${bgHex} 60%, ${bgHex} 100%)`;
  }
  if (bgHex && isDark) {
    return `radial-gradient(circle at 85% 15%, rgba(220,186,109,0.20) 0%, transparent 45%), radial-gradient(circle at 15% 88%, rgba(164,19,60,0.22) 0%, transparent 50%), linear-gradient(155deg, ${bgHex} 0%, ${bgHex} 58%, #140307 100%)`;
  }

  if (designStyle === 'kids-storybook') {
    return 'radial-gradient(circle at 20% 20%, rgba(220,186,109,0.24) 0%, transparent 48%), radial-gradient(circle at 80% 80%, rgba(164,19,60,0.14) 0%, transparent 50%), linear-gradient(160deg, #fff9f2 0%, #fdf0f3 54%, #f8efdb 100%)';
  }

  if (tradition === 'Corporate') {
    return isDark
      ? 'radial-gradient(circle at 85% 15%, rgba(220,186,109,0.18) 0%, transparent 46%), linear-gradient(155deg, #1b2234 0%, #0f172a 60%, #090e1a 100%)'
      : 'radial-gradient(circle at 85% 15%, rgba(193,154,75,0.18) 0%, transparent 46%), linear-gradient(155deg, #ffffff 0%, #f5f6f8 62%, #eceef2 100%)';
  }

  if (tradition === 'Hindu' || tradition === 'Sikh') {
    return isDark
      ? 'radial-gradient(circle at 85% 18%, rgba(251,191,36,0.22) 0%, transparent 46%), radial-gradient(circle at 15% 85%, rgba(180,83,9,0.28) 0%, transparent 52%), linear-gradient(155deg, #5c131d 0%, #3a0910 60%, #220408 100%)'
      : 'radial-gradient(circle at 82% 16%, rgba(245,158,11,0.16) 0%, transparent 48%), radial-gradient(circle at 16% 86%, rgba(193,154,75,0.16) 0%, transparent 52%), linear-gradient(155deg, #fffdf7 0%, #fdf4e3 58%, #f8e8cb 100%)';
  }

  if (isDark) {
    return 'radial-gradient(circle at 88% 12%, rgba(220,186,109,0.20) 0%, transparent 46%), radial-gradient(circle at 12% 88%, rgba(164,19,60,0.26) 0%, transparent 50%), linear-gradient(155deg, #6d1220 0%, #420913 55%, #23040a 100%)';
  }

  return 'radial-gradient(circle at 18% 12%, rgba(220,186,109,0.22) 0%, transparent 48%), radial-gradient(circle at 88% 88%, rgba(109,18,32,0.08) 0%, transparent 50%), linear-gradient(155deg, #fffefb 0%, #faf3ed 55%, #f3e6dd 100%)';
}

export function CoutureCardBackdrop({
  isDark,
  accentColor,
  bgHex,
  bgImageUrl,
  designStyle = 'arch-foil',
  tradition,
  compact = false,
}: CoutureCardBackdropProps) {
  const effectiveDark = bgHex ? isHexDark(bgHex, isDark) : isDark;
  const background = resolveStationeryGradient(effectiveDark, bgHex, tradition, designStyle);
  const strokeColor = accentColor || (effectiveDark ? '#dcba6d' : '#8a6116');
  const insetOuter = compact ? 'inset-1.5' : 'inset-2.5';
  const insetInner = compact ? 'inset-2.5' : 'inset-4';

  const isTextFreePinterestCanvas =
    Boolean(bgImageUrl) &&
    (bgImageUrl!.includes('pinterest_ivory_botanical_arch') ||
      bgImageUrl!.includes('pinterest_emerald_velvet_arch') ||
      bgImageUrl!.includes('pinterest_maroon_foil_crest') ||
      bgImageUrl!.includes('pinterest_blush_watercolor_gold'));

  const scrimCenter = bgHex
    ? hexToRgba(bgHex, effectiveDark ? 0.62 : 0.72)
    : effectiveDark
    ? 'rgba(22,4,9,0.62)'
    : 'rgba(255,253,249,0.74)';
  const scrimEdge = bgHex
    ? hexToRgba(bgHex, effectiveDark ? 0.84 : 0.88)
    : effectiveDark
    ? 'rgba(22,4,9,0.82)'
    : 'rgba(250,243,237,0.90)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{ background }}
    >
      {/* Bespoke Botanical / Foil Stationery Background Image when provided */}
      {bgImageUrl && (
        <>
          <img
            src={bgImageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover ${
              isTextFreePinterestCanvas ? 'opacity-95 scale-[1.01]' : 'opacity-65 scale-[1.03]'
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isTextFreePinterestCanvas
                ? bgHex
                  ? `radial-gradient(circle at 50% 48%, ${hexToRgba(bgHex, effectiveDark ? 0.52 : 0.58)} 0%, ${hexToRgba(bgHex, 0.16)} 68%, transparent 100%)`
                  : effectiveDark
                  ? 'radial-gradient(circle at 50% 50%, rgba(12,4,8,0.34) 0%, transparent 72%)'
                  : 'radial-gradient(circle at 50% 50%, rgba(255,253,249,0.46) 0%, transparent 72%)'
                : `radial-gradient(circle at 50% 48%, ${scrimCenter} 0%, ${scrimEdge} 100%)`,
            }}
          />
        </>
      )}

      {/* Subtle stationery diagonal satin weave sheen (skipped over crisp paper art) */}
      {!isTextFreePinterestCanvas && (
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 10px)',
          }}
        />
      )}

      {/* Architectural double inner border conditioned on designStyle */}
      {designStyle === 'arch-foil' && (
        <>
          <div
            className={`absolute ${insetOuter} rounded-t-[88px] rounded-b-xl border`}
            style={{ borderColor: `${strokeColor}75` }}
          />
          <div
            className={`absolute ${insetInner} rounded-t-[80px] rounded-b-lg border border-dashed`}
            style={{ borderColor: `${strokeColor}48` }}
          />
        </>
      )}

      {designStyle === 'monogram-crest' && (
        <>
          <div
            className={`absolute ${insetOuter} rounded-xl border`}
            style={{ borderColor: `${strokeColor}75` }}
          />
          <div
            className={`absolute ${insetInner} rounded-lg border`}
            style={{ borderColor: `${strokeColor}3a` }}
          />
        </>
      )}

      {designStyle === 'moody-luxe' && (
        <>
          <div
            className={`absolute ${insetOuter} rounded-xl border-2`}
            style={{ borderColor: `${strokeColor}70` }}
          />
          <div
            className={`absolute ${insetInner} rounded-md border`}
            style={{ borderColor: `${strokeColor}44` }}
          />
        </>
      )}

      {designStyle === 'passport-itinerary' && (
        <div
          className={`absolute ${insetOuter} rounded-xl border border-dashed`}
          style={{ borderColor: `${strokeColor}80` }}
        />
      )}

      {designStyle === 'kids-storybook' && (
        <div
          className={`absolute ${insetOuter} rounded-2xl border-2 border-dotted`}
          style={{ borderColor: `${strokeColor}77` }}
        />
      )}

      {/* Corner Geometric Gold Filigree Motifs */}
      {!compact && (
        <>
          <svg
            viewBox="0 0 40 40"
            className="absolute top-3 left-3 w-7 h-7 opacity-75"
            fill="none"
          >
            <path
              d="M2 24V6C2 3.8 3.8 2 6 2H24M2 12C8 12 12 8 12 2"
              stroke={strokeColor}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 40 40"
            className="absolute top-3 right-3 w-7 h-7 opacity-75 rotate-90"
            fill="none"
          >
            <path
              d="M2 24V6C2 3.8 3.8 2 6 2H24M2 12C8 12 12 8 12 2"
              stroke={strokeColor}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 40 40"
            className="absolute bottom-3 left-3 w-7 h-7 opacity-75 -rotate-90"
            fill="none"
          >
            <path
              d="M2 24V6C2 3.8 3.8 2 6 2H24M2 12C8 12 12 8 12 2"
              stroke={strokeColor}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 40 40"
            className="absolute bottom-3 right-3 w-7 h-7 opacity-75 rotate-180"
            fill="none"
          >
            <path
              d="M2 24V6C2 3.8 3.8 2 6 2H24M2 12C8 12 12 8 12 2"
              stroke={strokeColor}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}
    </div>
  );
}
