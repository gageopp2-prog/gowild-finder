import { BlackoutDate } from './types';
import { SEED_BLACKOUTS, BLACKOUT_LAST_UPDATED, BLACKOUT_SOURCE, isBlackoutDate, getBlackoutInfo } from './seedBlackouts';

export { BLACKOUT_LAST_UPDATED, BLACKOUT_SOURCE, isBlackoutDate, getBlackoutInfo };

export function getAllBlackouts(): BlackoutDate[] {
  return SEED_BLACKOUTS;
}

export function getBlackoutsForYear(year: number): BlackoutDate[] {
  return SEED_BLACKOUTS.filter(b => b.year === year);
}

export function getBlackoutDatesForMonth(year: number, month: number): Set<string> {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return new Set(SEED_BLACKOUTS.filter(b => b.date.startsWith(prefix)).map(b => b.date));
}

export function isDateBlackedOut(dateStr: string): BlackoutDate | null {
  return SEED_BLACKOUTS.find(b => b.date === dateStr) ?? null;
}

export function getUpcomingBlackouts(fromDate: string, limit = 15): BlackoutDate[] {
  return SEED_BLACKOUTS
    .filter(b => b.date >= fromDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

export function formatBlackoutDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
