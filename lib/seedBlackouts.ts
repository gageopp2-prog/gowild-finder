import { BlackoutDate } from './types';

/**
 * Explicit GoWild blackout dates for 2026.
 *
 * IMPORTANT: This list is EXPLICIT SEED DATA ONLY.
 * The app does NOT infer blackout dates from holidays, federal calendars,
 * or any other logic. A date is a blackout date if and only if it appears
 * in this list. Verify against flyfrontier.com before booking.
 *
 * Source: Frontier Airlines GoWild Pass blackout calendar (seed approximation)
 * Last updated: 2026-01-15
 */

export const BLACKOUT_LAST_UPDATED = '2026-01-15';
export const BLACKOUT_SOURCE = 'Frontier Airlines GoWild Pass — seed approximation. Verify at flyfrontier.com before booking.';

let _id = 1;
const bd = (date: string, pass_type: BlackoutDate['pass_type'], notes: string): BlackoutDate => ({
  id: String(_id++),
  date,
  pass_type,
  source: BLACKOUT_SOURCE,
  year: parseInt(date.slice(0, 4)),
  notes,
});

export const SEED_BLACKOUTS: BlackoutDate[] = [
  // New Year's — Jan 1–2
  bd('2026-01-01', 'All Passes', "New Year's Day"),
  bd('2026-01-02', 'All Passes', "New Year's Day (observed travel)"),

  // MLK Jr. Day weekend — Jan 16–19
  bd('2026-01-16', 'All Passes', 'MLK Jr. Day weekend'),
  bd('2026-01-17', 'All Passes', 'MLK Jr. Day weekend'),
  bd('2026-01-18', 'All Passes', 'MLK Jr. Day weekend'),
  bd('2026-01-19', 'All Passes', 'MLK Jr. Day'),

  // Presidents Day weekend — Feb 13–16
  bd('2026-02-13', 'All Passes', "Presidents' Day weekend"),
  bd('2026-02-14', 'All Passes', "Presidents' Day weekend"),
  bd('2026-02-15', 'All Passes', "Presidents' Day weekend"),
  bd('2026-02-16', 'All Passes', "Presidents' Day"),

  // Spring Break peak — Mar 14–22
  bd('2026-03-14', 'All Passes', 'Spring Break peak'),
  bd('2026-03-15', 'All Passes', 'Spring Break peak'),
  bd('2026-03-16', 'All Passes', 'Spring Break peak'),
  bd('2026-03-17', 'All Passes', 'Spring Break peak'),
  bd('2026-03-18', 'All Passes', 'Spring Break peak'),
  bd('2026-03-19', 'All Passes', 'Spring Break peak'),
  bd('2026-03-20', 'All Passes', 'Spring Break peak'),
  bd('2026-03-21', 'All Passes', 'Spring Break peak'),
  bd('2026-03-22', 'All Passes', 'Spring Break peak'),

  // Easter weekend — Apr 2–6
  bd('2026-04-02', 'All Passes', 'Holy Thursday'),
  bd('2026-04-03', 'All Passes', 'Good Friday'),
  bd('2026-04-04', 'All Passes', 'Easter Saturday'),
  bd('2026-04-05', 'All Passes', 'Easter Sunday'),
  bd('2026-04-06', 'All Passes', 'Easter Monday'),

  // Memorial Day weekend — May 22–26
  bd('2026-05-22', 'All Passes', 'Memorial Day weekend'),
  bd('2026-05-23', 'All Passes', 'Memorial Day weekend'),
  bd('2026-05-24', 'All Passes', 'Memorial Day weekend'),
  bd('2026-05-25', 'All Passes', 'Memorial Day'),
  bd('2026-05-26', 'All Passes', 'Memorial Day travel day'),

  // Summer peak — GoWild All-In only (June 25–28)
  // NOTE: Jun 19 (Juneteenth) is NOT a GoWild blackout date.
  bd('2026-06-25', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-06-26', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-06-27', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-06-28', 'GoWild All-In', 'Summer peak weekend'),

  // Independence Day — Jul 2–6
  bd('2026-07-02', 'All Passes', 'Independence Day travel'),
  bd('2026-07-03', 'All Passes', 'Independence Day eve'),
  bd('2026-07-04', 'All Passes', 'Independence Day'),
  bd('2026-07-05', 'All Passes', 'Independence Day weekend'),
  bd('2026-07-06', 'All Passes', 'Independence Day weekend'),

  // Summer peak — GoWild All-In only (Jul/Aug)
  bd('2026-07-17', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-07-18', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-07-19', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-08-01', 'GoWild All-In', 'Summer peak weekend'),
  bd('2026-08-02', 'GoWild All-In', 'Summer peak weekend'),

  // Labor Day weekend — Sep 4–7
  bd('2026-09-04', 'All Passes', 'Labor Day weekend'),
  bd('2026-09-05', 'All Passes', 'Labor Day weekend'),
  bd('2026-09-06', 'All Passes', 'Labor Day weekend'),
  bd('2026-09-07', 'All Passes', 'Labor Day'),

  // Columbus Day weekend — Oct 9–12
  bd('2026-10-09', 'GoWild All-In', 'Columbus Day weekend'),
  bd('2026-10-10', 'GoWild All-In', 'Columbus Day weekend'),
  bd('2026-10-11', 'GoWild All-In', 'Columbus Day weekend'),
  bd('2026-10-12', 'GoWild All-In', 'Columbus Day'),

  // Halloween weekend — Oct 30–31
  bd('2026-10-30', 'GoWild All-In', 'Halloween weekend'),
  bd('2026-10-31', 'GoWild All-In', 'Halloween'),

  // Thanksgiving week — Nov 21–29
  bd('2026-11-21', 'All Passes', 'Thanksgiving travel'),
  bd('2026-11-22', 'All Passes', 'Thanksgiving travel'),
  bd('2026-11-23', 'All Passes', 'Thanksgiving Eve'),
  bd('2026-11-24', 'All Passes', 'Thanksgiving Day'),
  bd('2026-11-25', 'All Passes', 'Thanksgiving weekend'),
  bd('2026-11-26', 'All Passes', 'Thanksgiving weekend'),
  bd('2026-11-27', 'All Passes', 'Thanksgiving weekend'),
  bd('2026-11-28', 'All Passes', 'Thanksgiving weekend'),
  bd('2026-11-29', 'All Passes', 'Thanksgiving travel return'),

  // Christmas / New Year's — Dec 18–31
  bd('2026-12-18', 'All Passes', 'Christmas holiday travel'),
  bd('2026-12-19', 'All Passes', 'Christmas holiday travel'),
  bd('2026-12-20', 'All Passes', 'Christmas holiday travel'),
  bd('2026-12-21', 'All Passes', 'Christmas week'),
  bd('2026-12-22', 'All Passes', 'Christmas week'),
  bd('2026-12-23', 'All Passes', 'Christmas week'),
  bd('2026-12-24', 'All Passes', 'Christmas Eve'),
  bd('2026-12-25', 'All Passes', 'Christmas Day'),
  bd('2026-12-26', 'All Passes', 'Christmas weekend'),
  bd('2026-12-27', 'All Passes', 'Christmas weekend'),
  bd('2026-12-28', 'All Passes', 'Christmas weekend'),
  bd('2026-12-29', 'All Passes', "New Year's travel"),
  bd('2026-12-30', 'All Passes', "New Year's Eve travel"),
  bd('2026-12-31', 'All Passes', "New Year's Eve"),
];

export function isBlackoutDate(dateStr: string): boolean {
  return SEED_BLACKOUTS.some(b => b.date === dateStr);
}

export function getBlackoutInfo(dateStr: string): BlackoutDate | undefined {
  return SEED_BLACKOUTS.find(b => b.date === dateStr);
}

export function getBlackoutsForMonth(year: number, month: number): BlackoutDate[] {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return SEED_BLACKOUTS.filter(b => b.date.startsWith(prefix));
}
