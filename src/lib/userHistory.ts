const STORAGE_KEY = 'icedn-acg:user-history';
const MAX_HISTORY = 8;

export function getUserHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
  } catch {
    return [];
  }
}

export function saveUserHistory(username: string): string[] {
  const trimmed = username.trim();
  if (!trimmed || typeof window === 'undefined') return getUserHistory();
  const next = [trimmed, ...getUserHistory().filter((item) => item !== trimmed)].slice(0, MAX_HISTORY);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 忽略隐私模式或配额异常
  }
  return next;
}

export function removeUserHistory(username: string): string[] {
  if (typeof window === 'undefined') return [];
  const next = getUserHistory().filter((item) => item !== username);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 忽略异常
  }
  return next;
}
