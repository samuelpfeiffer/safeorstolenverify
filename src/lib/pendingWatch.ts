// Dec 8 2026: remembers which item a visitor wanted a stolen alert for when they tapped
// "Turn on alerts" and went to checkout, so /payment-success can switch the alert on for them
// instead of making them find the item again.
const KEY = 'sos_pending_watch';

export type PendingWatch = { identifier: string; itemType: string; at: number };

export function savePendingWatch(identifier: string, itemType: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ identifier, itemType, at: Date.now() } satisfies PendingWatch));
  } catch {
    /* storage blocked: the user can still tap the alert button again after paying */
  }
}

export function takePendingWatch(): PendingWatch | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    localStorage.removeItem(KEY);
    const v = JSON.parse(raw) as PendingWatch;
    // Only honour a recent checkout (2 hours).
    if (!v?.identifier || Date.now() - (v.at ?? 0) > 2 * 60 * 60 * 1000) return null;
    return v;
  } catch {
    return null;
  }
}
