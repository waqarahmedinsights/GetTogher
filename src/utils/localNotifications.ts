export interface ScheduledMilestoneAlert {
  id: string;
  eventId: string;
  eventTitle: string;
  title: string;
  body: string;
  scheduledAtIso: string;
  fired: boolean;
}

const STORAGE_KEY = 'gt_milestone_reminders_v1';

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function fireServiceWorkerNotification(
  title: string,
  body: string,
  tag = `gt-${Date.now()}`,
  url = '/app'
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if ('Notification' in window && Notification.permission !== 'granted') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return false;
    }

    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: '/assets/aistudio/GetTogether-logo-white-bg_09b6adb1.png',
          badge: '/assets/aistudio/GetTogether-logo-white-bg_09b6adb1.png',
          tag,
          data: { url },
        });
        return true;
      }
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/assets/aistudio/GetTogether-logo-white-bg_09b6adb1.png',
        tag,
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function loadScheduledAlerts(): ScheduledMilestoneAlert[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScheduledMilestoneAlert[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScheduledAlerts(list: ScheduledMilestoneAlert[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function scheduleAlertDelay(
  alert: ScheduledMilestoneAlert,
  onFired?: (firedId: string) => void
): number | null {
  if (typeof window === 'undefined') return null;
  const targetMs = new Date(alert.scheduledAtIso).getTime();
  if (Number.isNaN(targetMs)) return null;
  const delay = Math.max(500, targetMs - Date.now());
  if (delay > 2147483647) return null; // Beyond setTimeout 32-bit cap
  return window.setTimeout(() => {
    void fireServiceWorkerNotification(alert.title, `${alert.eventTitle} · ${alert.body}`, alert.id);
    const curr = loadScheduledAlerts().map((a) =>
      a.id === alert.id ? { ...a, fired: true } : a
    );
    saveScheduledAlerts(curr);
    onFired?.(alert.id);
  }, delay);
}
