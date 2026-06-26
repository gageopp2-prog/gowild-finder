/**
 * Estimated 1-stop self-connection finder.
 *
 * AeroDataBox returns single-leg (nonstop) departures only — it never returns
 * connecting itineraries. This module builds *estimated* self-connections by
 * pairing two SEPARATE live direct Frontier legs that we already fetched:
 *
 *     origin ──leg1──▶ hub ──leg2──▶ destination
 *
 * These are NOT verified single tickets. There is no guarantee of GoWild
 * eligibility, through-checked bags, missed-connection protection, or that both
 * legs are even sellable on one booking. Every candidate is built only from real
 * F9 flights present in the live feed — nothing is fabricated or seeded.
 *
 * Pure logic only: this file does no fetching. The API route supplies the live
 * flight lists; we just pair, filter, score, and rank them.
 */

import { Connection, LiveFlight } from './types';
import { getAirportByCode } from './seedAirports';

// ── Tunables (commented so the API-cost vs. coverage tradeoff is explicit) ──────

/** Shortest acceptable layover. Below this a self-connection is too risky. */
export const MIN_LAYOVER_MIN = 90;
/** Longest acceptable layover. Above this it stops being a sensible same-day trip. */
export const MAX_LAYOVER_MIN = 8 * 60; // 480
/** Overnight self-connections are intentionally unsupported (we only fetch one date). */
export const ALLOW_OVERNIGHT = false;

/**
 * Connection candidates are built from EVERY airport in the database (see the API
 * route), pruned to the ones the origin actually flies to nonstop. The two limits
 * below stage how many of those candidates we actually fetch leg 2 for — each fetch
 * is two AeroDataBox calls (AM/PM windows), so this is the main lever on API spend.
 *
 *  - quick scan: first QUICK_HUB_LIMIT prioritized candidates (fast default)
 *  - deep search: up to DEEP_HUB_LIMIT candidates (user-triggered, batched)
 */
export const QUICK_HUB_LIMIT = 8;
export const DEEP_HUB_LIMIT = 40;
/** Hubs fetched per batch in deep search — bounds concurrency against the API. */
export const HUB_CONCURRENCY = 4;
export type ConnectionMode = 'quick' | 'deep';

/** Cap rendered connections so the UI isn't flooded (your 10–20 target). */
export const MAX_CONNECTIONS = 15;
/** Ideal layover used only as a soft ranking preference (not a hard filter). */
const IDEAL_LAYOVER_MIN = 120;

/**
 * Major Frontier hubs, roughly by significance. NOT a hard filter — any database
 * airport can be a connection point. This list only PRIORITIZES which reachable
 * candidates the quick scan checks first (and breaks ranking ties), so the most
 * likely connections surface fastest. A hub still only yields results if the live
 * feed actually has origin→hub and hub→destination Frontier flights on the date.
 */
export const PRIORITY_HUBS = [
  'DEN', 'LAS', 'MCO', 'ATL', 'DFW', 'PHX',
  'TPA', 'FLL', 'RSW', 'MDW', 'ORD',
  'PHL', 'BWI', 'CLE', 'CVG', 'SJU',
] as const;

/**
 * Order reachable candidate hubs: priority hubs first (in list order), then the
 * rest alphabetically. The API route slices this for quick vs. deep scans.
 */
export function orderCandidateHubs(hubs: string[]): string[] {
  const priority = PRIORITY_HUBS as readonly string[];
  return [...hubs].sort((a, b) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);
    if (ia !== -1 || ib !== -1) {
      return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
    }
    return a.localeCompare(b);
  });
}

// ── Timezone-aware time math ────────────────────────────────────────────────────

/**
 * Offset (ms) of `tz` at the given UTC instant. Single-pass; can be off by an hour
 * only for a flight scheduled inside a DST transition gap — acceptable for layover
 * and total-duration estimates, and far better than naive HH:MM subtraction.
 */
function tzOffsetMs(utcMs: number, tz: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts = dtf.formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const p of parts) if (p.type !== 'literal') map[p.type] = Number(p.value);
  const asUTC = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
  return asUTC - utcMs;
}

/** Convert a wall-clock "HH:MM" on `date` in airport `tz` to an epoch (ms). */
function zonedToEpoch(date: string, time: string, tz: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const wallAsUTC = Date.UTC(y, mo - 1, d, h, mi);
  const offset = tzOffsetMs(wallAsUTC, tz);
  return wallAsUTC - offset;
}

function tzFor(code: string): string | null {
  return getAirportByCode(code)?.timezone ?? null;
}

// ── Builder ─────────────────────────────────────────────────────────────────────

function isUsableLeg(f: LiveFlight): boolean {
  return f.isFrontier && !!f.departure.scheduledTime && !!f.arrival.scheduledTime;
}

/**
 * Pair live origin→hub legs with live hub→destination legs into estimated
 * self-connections. `hubFlights` maps each queried hub IATA to its live Frontier
 * departures for the date.
 */
export function buildConnections(
  originCode: string,
  destCode: string,
  date: string,
  originFlights: LiveFlight[],
  hubFlights: Record<string, LiveFlight[]>,
): Connection[] {
  const origin = originCode.toUpperCase();
  const dest = destCode.toUpperCase();
  const originTz = tzFor(origin);
  const destTz = tzFor(dest);
  if (!originTz || !destTz) return [];

  const out: Connection[] = [];

  for (const [hubRaw, legs] of Object.entries(hubFlights)) {
    const hub = hubRaw.toUpperCase();
    if (hub === origin || hub === dest) continue;
    const hubTz = tzFor(hub);
    if (!hubTz) continue;

    // leg1: origin → hub  (from the origin's own live feed)
    const leg1s = originFlights.filter(f => isUsableLeg(f) && f.arrival.airport === hub);
    // leg2: hub → destination  (from this hub's live feed)
    const leg2s = legs.filter(f => isUsableLeg(f) && f.arrival.airport === dest);
    if (leg1s.length === 0 || leg2s.length === 0) continue;

    for (const leg1 of leg1s) {
      const hubArr = zonedToEpoch(date, leg1.arrival.scheduledTime!, hubTz);
      const originDep = zonedToEpoch(date, leg1.departure.scheduledTime!, originTz);
      if (hubArr === null || originDep === null) continue;

      for (const leg2 of leg2s) {
        // Same flight can't connect to itself; skip identical flight numbers.
        if (leg2.flightNumber && leg2.flightNumber === leg1.flightNumber) continue;

        const hubDep = zonedToEpoch(date, leg2.departure.scheduledTime!, hubTz);
        const destArr = zonedToEpoch(date, leg2.arrival.scheduledTime!, destTz);
        if (hubDep === null || destArr === null) continue;

        const layoverMinutes = Math.round((hubDep - hubArr) / 60000);
        // Same-day only: a negative layover means leg2 departs before leg1 lands,
        // which (since both come from the same date's feed) is not a real connection.
        if (layoverMinutes < MIN_LAYOVER_MIN || layoverMinutes > MAX_LAYOVER_MIN) continue;

        const totalMinutes = Math.round((destArr - originDep) / 60000);
        if (totalMinutes <= 0 || totalMinutes > 24 * 60) continue; // sanity guard

        out.push({ hub, leg1, leg2, layoverMinutes, totalMinutes, overnight: false });
      }
    }
  }

  return rankAndLimit(out);
}

// ── Ranking ─────────────────────────────────────────────────────────────────────

function hubPreference(hub: string): number {
  const i = (PRIORITY_HUBS as readonly string[]).indexOf(hub);
  return i === -1 ? PRIORITY_HUBS.length : i; // lower = preferred (bigger hub)
}

/**
 * Rank by: (1) shortest total travel time, (2) layover closest to the sweet spot,
 * (3) earlier origin departure, (4) preferred (lower-risk) hub. Then de-dupe and cap.
 */
function rankAndLimit(connections: Connection[]): Connection[] {
  connections.sort((a, b) => {
    if (a.totalMinutes !== b.totalMinutes) return a.totalMinutes - b.totalMinutes;
    const la = Math.abs(a.layoverMinutes - IDEAL_LAYOVER_MIN);
    const lb = Math.abs(b.layoverMinutes - IDEAL_LAYOVER_MIN);
    if (la !== lb) return la - lb;
    const depA = a.leg1.departure.scheduledTime ?? '99:99';
    const depB = b.leg1.departure.scheduledTime ?? '99:99';
    if (depA !== depB) return depA.localeCompare(depB);
    return hubPreference(a.hub) - hubPreference(b.hub);
  });

  // De-duplicate identical leg pairings (same two flight numbers).
  const seen = new Set<string>();
  const unique: Connection[] = [];
  for (const c of connections) {
    const key = `${c.leg1.flightNumber}|${c.leg2.flightNumber}|${c.hub}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(c);
  }

  return unique.slice(0, MAX_CONNECTIONS);
}
