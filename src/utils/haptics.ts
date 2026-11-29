export type HapticKind = 'light' | 'medium' | 'success';

export function triggerHaptic(kind: HapticKind = 'light'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (kind === 'light') {
      navigator.vibrate(10);
    } else if (kind === 'medium') {
      navigator.vibrate(22);
    } else {
      navigator.vibrate([14, 32, 20]);
    }
  } catch {
    // Ignore restricted haptic environments
  }
}
