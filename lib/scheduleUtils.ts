import { FlightSchedule, RouteLeg } from './types';
import { getScheduleForLeg } from './seedSchedules';

export function findScheduleForLeg(origin: string, destination: string, _selectedDate?: string): FlightSchedule | null {
  // In future: filter by selectedDate against days_of_week + date range
  // For now: return first matching schedule (seed data)
  return getScheduleForLeg(origin, destination);
}

export function getSchedulesForRoute(path: string[], selectedDate?: string): RouteLeg[] {
  const legs: RouteLeg[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    legs.push({
      origin: path[i],
      destination: path[i + 1],
      schedule: findScheduleForLeg(path[i], path[i + 1], selectedDate),
    });
  }
  return legs;
}

export function hasCompleteScheduleForRoute(path: string[], selectedDate?: string): boolean {
  const legs = getSchedulesForRoute(path, selectedDate);
  return legs.length > 0 && legs.every(l => l.schedule !== null);
}

export function formatFlightTime(time: string): string {
  // Convert "HH:MM" 24h to "h:MM AM/PM"
  const [hStr, mStr] = time.split(':');
  let h = parseInt(hStr);
  const m = mStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${h}:${m} ${ampm}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatDaysOfWeek(days: number[]): string {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (days.length === 7) return 'Daily';
  return days.map(d => names[d]).join(', ');
}
