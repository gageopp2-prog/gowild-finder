import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// ─── Types ───────────────────────────────────────────────────────────────────

interface EndpointResult {
  name: string;
  gateway: string;
  path: string;        // full URL minus the API key — safe to send to client
  httpStatus: number | null;
  label: string;       // human-readable verdict
  ok: boolean;
  error: string | null;
  rawPreview: unknown;
  durationMs: number;
}

interface EndpointDef {
  name: string;
  gateway: 'rapidapi' | 'magicapi';
  buildUrl: (p: Params) => string;
  buildHeaders: (key: string) => Record<string, string>;
}

interface Params {
  origin: string;
  destination: string;
  date: string;
}

// ─── Gateway base URLs ────────────────────────────────────────────────────────

const RAPID_BASE  = 'https://aerodatabox.p.rapidapi.com';
const MAGIC_BASE  = 'https://api.magicapi.dev/api/v1/aedbx/aerodatabox';

function rapidHeaders(key: string) {
  return {
    'X-RapidAPI-Key':  key,
    'X-RapidAPI-Host': 'aerodatabox.p.rapidapi.com',
    Accept: 'application/json',
  };
}

function magicHeaders(key: string) {
  return {
    'x-magicapi-key': key,
    Accept: 'application/json',
  };
}

// ─── Endpoint definitions ─────────────────────────────────────────────────────
// Both gateways are tested for each category so we can see which one the
// subscription actually uses.

const ENDPOINTS: EndpointDef[] = [
  // ── Health / ping ──────────────────────────────────────────────────────────
  {
    name: 'Health ping (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: () => `${RAPID_BASE}/health/ping`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Health ping (API.Market)',
    gateway: 'magicapi',
    buildUrl: () => `${MAGIC_BASE}/health/ping`,
    buildHeaders: magicHeaders,
  },

  // ── Airport info by IATA ───────────────────────────────────────────────────
  {
    name: 'Airport info — MSP (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: ({ origin }) => `${RAPID_BASE}/airports/iata/${origin}`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Airport info — MSP (API.Market)',
    gateway: 'magicapi',
    buildUrl: ({ origin }) => `${MAGIC_BASE}/airports/iata/${origin}`,
    buildHeaders: magicHeaders,
  },

  // ── Airport search / autocomplete ──────────────────────────────────────────
  {
    name: 'Airport search autocomplete (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: () => `${RAPID_BASE}/airports/search/term/Minneapolis?limit=3`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Airport search autocomplete (API.Market)',
    gateway: 'magicapi',
    buildUrl: () => `${MAGIC_BASE}/airports/search/term/Minneapolis?limit=3`,
    buildHeaders: magicHeaders,
  },

  // ── Airline info — Frontier (F9) ───────────────────────────────────────────
  {
    name: 'Airline info — Frontier F9 (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: () => `${RAPID_BASE}/airlines/iata/F9`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Airline info — Frontier F9 (API.Market)',
    gateway: 'magicapi',
    buildUrl: () => `${MAGIC_BASE}/airlines/iata/F9`,
    buildHeaders: magicHeaders,
  },

  // ── Airport departures (morning window) ───────────────────────────────────
  {
    name: 'Departures MSP morning window (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: ({ origin, date }) =>
      `${RAPID_BASE}/flights/airports/iata/${origin}/${date}T06:00/${date}T12:00?direction=Departure&withLeg=true&withCancelled=false&withCodeshared=true&withCargo=false&withPrivate=false`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Departures MSP morning window (API.Market)',
    gateway: 'magicapi',
    buildUrl: ({ origin, date }) =>
      `${MAGIC_BASE}/flights/airports/iata/${origin}/${date}T06:00/${date}T12:00?direction=Departure&withLeg=true&withCancelled=false&withCodeshared=true&withCargo=false&withPrivate=false`,
    buildHeaders: magicHeaders,
  },

  // ── Airport arrivals ───────────────────────────────────────────────────────
  {
    name: 'Arrivals DEN morning window (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: ({ destination, date }) =>
      `${RAPID_BASE}/flights/airports/iata/${destination}/${date}T06:00/${date}T14:00?direction=Arrival&withLeg=true&withCancelled=false`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Arrivals DEN morning window (API.Market)',
    gateway: 'magicapi',
    buildUrl: ({ destination, date }) =>
      `${MAGIC_BASE}/flights/airports/iata/${destination}/${date}T06:00/${date}T14:00?direction=Arrival&withLeg=true&withCancelled=false`,
    buildHeaders: magicHeaders,
  },

  // ── Flight by number (Frontier F9 702 — MSP→DEN, a plausible number) ──────
  {
    name: 'Flight by number — F9702 (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: ({ date }) => `${RAPID_BASE}/flights/number/F9702/${date}`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Flight by number — F9702 (API.Market)',
    gateway: 'magicapi',
    buildUrl: ({ date }) => `${MAGIC_BASE}/flights/number/F9702/${date}`,
    buildHeaders: magicHeaders,
  },

  // ── Flights between two airports ───────────────────────────────────────────
  // AeroDataBox has an endpoint for direct route lookup (if on plan)
  {
    name: 'Flights between MSP and DEN (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: ({ origin, destination, date }) =>
      `${RAPID_BASE}/flights/between/${origin}/${destination}/${date}T00:00/${date}T23:59`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Flights between MSP and DEN (API.Market)',
    gateway: 'magicapi',
    buildUrl: ({ origin, destination, date }) =>
      `${MAGIC_BASE}/flights/between/${origin}/${destination}/${date}T00:00/${date}T23:59`,
    buildHeaders: magicHeaders,
  },

  // ── Aircraft types (useful for plan capability check) ─────────────────────
  {
    name: 'Aircraft types list (RapidAPI)',
    gateway: 'rapidapi',
    buildUrl: () => `${RAPID_BASE}/aircraftTypes?limit=3`,
    buildHeaders: rapidHeaders,
  },
  {
    name: 'Aircraft types list (API.Market)',
    gateway: 'magicapi',
    buildUrl: () => `${MAGIC_BASE}/aircraftTypes?limit=3`,
    buildHeaders: magicHeaders,
  },
];

// ─── Label helper ─────────────────────────────────────────────────────────────

function labelForStatus(status: number, bodyPreview: unknown): string {
  if (status === 200) {
    const preview = JSON.stringify(bodyPreview ?? '');
    if (preview === '{}' || preview === '[]' || preview === 'null' || preview === '""')
      return 'Available — no matching data returned';
    return 'Available ✓';
  }
  if (status === 204) return 'Available — no content (flight number may not exist on this date)';
  if (status === 400) return 'Bad request (400) — path may be wrong for this gateway';
  if (status === 401) return 'Auth / key issue (401)';
  if (status === 403) return 'Not included in current plan (403)';
  if (status === 404) return 'Wrong endpoint path (404)';
  if (status === 422) return 'Invalid request parameters (422)';
  if (status === 429) return 'Rate limit exceeded — wrong gateway or key not valid here (429)';
  return `HTTP ${status}`;
}

// ─── Run one endpoint test ────────────────────────────────────────────────────

async function testEndpoint(
  def: EndpointDef,
  params: Params,
  apiKey: string,
): Promise<EndpointResult> {
  const fullUrl = def.buildUrl(params);
  // Strip the key from the URL shown to the client (key is only in headers here,
  // but strip it from any accidental query-param usage too)
  const safeUrl = fullUrl.replace(apiKey, '[REDACTED]');
  const start = Date.now();

  let httpStatus: number | null = null;
  let rawPreview: unknown = null;
  let error: string | null = null;
  let ok = false;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const resp = await fetch(fullUrl, {
      method: 'GET',
      headers: def.buildHeaders(apiKey),
      cache: 'no-store',
      signal: controller.signal,
    });

    clearTimeout(timeout);
    httpStatus = resp.status;

    const text = await resp.text();
    try {
      const parsed = JSON.parse(text);
      // Truncate arrays/objects to keep the payload small
      rawPreview = truncate(parsed);
    } catch {
      rawPreview = text.slice(0, 300) || null;
    }

    ok = resp.ok;
    if (!resp.ok) {
      const msg = typeof rawPreview === 'object' && rawPreview !== null
        ? ((rawPreview as Record<string, unknown>).message ?? JSON.stringify(rawPreview).slice(0, 120))
        : String(rawPreview ?? '').slice(0, 120);
      error = String(msg);
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      error = 'Request timed out after 10 s';
    } else {
      error = err instanceof Error ? err.message : String(err);
    }
  }

  const label = httpStatus !== null ? labelForStatus(httpStatus, rawPreview) : `Network error: ${error}`;

  return {
    name: def.name,
    gateway: def.gateway,
    path: safeUrl,
    httpStatus,
    label,
    ok,
    error,
    rawPreview,
    durationMs: Date.now() - start,
  };
}

// ─── Truncate helper — keep raw previews small ────────────────────────────────

function truncate(value: unknown, depth = 0): unknown {
  if (depth > 2) return '…';
  if (Array.isArray(value)) {
    return value.slice(0, 2).map(v => truncate(v, depth + 1));
  }
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).slice(0, 8);
    const result: Record<string, unknown> = {};
    for (const k of keys) result[k] = truncate(obj[k], depth + 1);
    return result;
  }
  return value;
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin      = (searchParams.get('origin')      ?? 'MSP').toUpperCase().trim();
  const destination = (searchParams.get('destination') ?? 'DEN').toUpperCase().trim();
  const date        = (searchParams.get('date')        ?? '2026-06-19').trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ ok: false, error: 'Invalid date format. Use YYYY-MM-DD.' }, { status: 400 });
  }

  const apiKey = process.env.AERODATABOX_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      ok: false,
      error: 'AERODATABOX_API_KEY not set in .env.local. Restart the dev server after adding it.',
    }, { status: 500 });
  }

  const params: Params = { origin, destination, date };

  // Run tests sequentially — parallel would risk rate-limiting on a single key
  const results: EndpointResult[] = [];
  for (const def of ENDPOINTS) {
    const result = await testEndpoint(def, params, apiKey);
    results.push(result);
  }

  const successCount = results.filter(r => r.ok).length;
  const summary = {
    total:   results.length,
    success: successCount,
    failed:  results.length - successCount,
    query:   params,
  };

  return NextResponse.json({ summary, results });
}
