/**
 * SERVER-SIDE ONLY — never import in client components or pages.
 * All AeroDataBox API calls are made here so the key stays on the server.
 */

import { LiveFlight } from './types';
import { normalizeFrontierFlightNumber } from './flightNumber';

const MAGIC_BASE = 'https://api.magicapi.dev/api/v1/aedbx/aerodatabox';
const TIMEOUT_MS = 12_000;

// ── Raw AeroDataBox departure item shape ─────────────────────────────────────

interface ADBDeparture {
  number?: string;
  iataNumber?: string;
  icaoNumber?: string;
  callSign?: string;
  status?: string;
  airline?: { name?: string; iata?: string; icao?: string };
  aircraft?: { reg?: string; modeS?: string };
  departure?: {
    airport?: { iata?: string };
    scheduledTime?: { local?: string; utc?: string };
    terminal?: string;
  };
  arrival?: {
    airport?: { iata?: string };
    scheduledTime?: { local?: string; utc?: string };
  };
  leg?: {
    arrival?: { airport?: { iata?: string }; scheduledTime?: { local?: string } };
  };
}

interface ADBResponse {
  departures?: ADBDeparture[];
  arrivals?: ADBDeparture[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function magicHeaders(key: string): Record<string, string> {
  return { 'x-magicapi-key': key, Accept: 'application/json' };
}

/**
 * AeroDataBox returns local times like "2026-06-19 06:40-05:00" or "2026-06-19T06:40:00".
 * Extract just the HH:MM portion in local time.
 */
export function extractLocalTime(raw: string | undefined | null): string | null {
  if (!raw) return null;
  // Match HH:MM anywhere in the string after the date
  const match = raw.match(/[T ](\d{2}:\d{2})/);
  return match ? match[1] : null;
}

function isFrontierFlight(raw: ADBDeparture): boolean {
  const code = raw.airline?.iata?.toUpperCase() ?? '';
  const name = raw.airline?.name?.toLowerCase() ?? '';
  const num  = (raw.number ?? raw.callSign ?? '').toUpperCase();
  return code === 'F9' || name.includes('frontier') || num.startsWith('F9');
}

/**
 * Parse one raw departure item. `origin` is the airport we queried departures
 * from — AeroDataBox's departures feed omits the departure airport on each item
 * (it's implied by the query), so we stamp it here. Without this the departure
 * IATA is empty and downstream "ORIG|DEST" matching silently fails.
 */
function parseDeparture(raw: ADBDeparture, origin: string): LiveFlight | null {
  const rawNumber = raw.number ?? raw.iataNumber ?? raw.icaoNumber ?? raw.callSign ?? null;
  const carrierCode = raw.airline?.iata ?? raw.airline?.icao ?? null;
  const flightNumber = normalizeFrontierFlightNumber(rawNumber, carrierCode);

  const arrivalIata =
    raw.leg?.arrival?.airport?.iata ??
    raw.arrival?.airport?.iata ??
    null;

  if (!arrivalIata) return null;

  const depTime =
    extractLocalTime(raw.departure?.scheduledTime?.local) ??
    extractLocalTime(raw.departure?.scheduledTime?.utc);

  const arrTime =
    extractLocalTime(raw.leg?.arrival?.scheduledTime?.local) ??
    extractLocalTime(raw.arrival?.scheduledTime?.local) ??
    extractLocalTime(raw.arrival?.scheduledTime?.utc);

  return {
    flightNumber: flightNumber ?? '',
    airline:     raw.airline?.name  ?? null,
    airlineCode: raw.airline?.iata  ?? null,
    isFrontier:  isFrontierFlight(raw),
    departure: {
      airport:       raw.departure?.airport?.iata || origin.toUpperCase(),
      scheduledTime: depTime,
      terminal:      raw.departure?.terminal      ?? null,
    },
    arrival: {
      airport:       arrivalIata,
      scheduledTime: arrTime,
    },
    source: 'AeroDataBox',
  };
}

// ── Fetch one time window ─────────────────────────────────────────────────────

async function fetchWindow(
  origin: string,
  from: string, // "YYYY-MM-DDTHH:MM"
  to:   string,
  apiKey: string,
): Promise<ADBDeparture[]> {
  const url =
    `${MAGIC_BASE}/flights/airports/iata/${origin}/${from}/${to}` +
    `?direction=Departure&withLeg=true&withCancelled=false&withCodeshared=true&withCargo=false&withPrivate=false`;

  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const resp = await fetch(url, {
      headers: magicHeaders(apiKey),
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(tid);

    if (!resp.ok) return [];

    const body: ADBResponse = await resp.json();
    return body.departures ?? [];
  } catch {
    clearTimeout(tid);
    return [];
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface DeparturesResult {
  flights: LiveFlight[];
  /** Total raw departures returned across both windows, before any filtering */
  totalReturned: number;
  /** How many raw departures were Frontier (F9) before parse/dedupe */
  frontierCount: number;
}

/**
 * Fetch all Frontier departures from `origin` on `date`.
 * Makes two API calls (AM and PM windows) to cover the full day,
 * since AeroDataBox allows a maximum 12-hour window per request.
 */
export async function fetchFrontierDepartures(
  origin: string,
  date: string, // YYYY-MM-DD
  apiKey: string,
): Promise<DeparturesResult> {
  const [amRaw, pmRaw] = await Promise.all([
    fetchWindow(origin, `${date}T00:00`, `${date}T11:59`, apiKey),
    fetchWindow(origin, `${date}T12:00`, `${date}T23:59`, apiKey),
  ]);

  const allRaw = [...amRaw, ...pmRaw];
  const frontierRaw = allRaw.filter(isFrontierFlight);

  // Keep only Frontier; deduplicate by flight number + departure time
  const seen = new Set<string>();
  const flights: LiveFlight[] = [];

  for (const raw of frontierRaw) {
    const parsed = parseDeparture(raw, origin);
    if (!parsed) continue;
    const key = `${parsed.flightNumber}|${parsed.departure.scheduledTime}`;
    if (seen.has(key)) continue;
    seen.add(key);
    flights.push(parsed);
  }

  // Sort by departure time so the UI lists flights chronologically
  flights.sort((a, b) =>
    (a.departure.scheduledTime ?? '').localeCompare(b.departure.scheduledTime ?? '')
  );

  return {
    flights,
    totalReturned: allRaw.length,
    frontierCount: frontierRaw.length,
  };
}
