'use client';

const SAVED_KEY = 'gowild_saved_airports';

export function getSavedAirports(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAirport(code: string): string[] {
  const current = getSavedAirports();
  if (current.includes(code)) return current;
  const next = [...current, code];
  localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  return next;
}

export function removeSavedAirport(code: string): string[] {
  const next = getSavedAirports().filter(c => c !== code);
  localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  return next;
}

export function isSavedAirport(code: string): boolean {
  return getSavedAirports().includes(code);
}
