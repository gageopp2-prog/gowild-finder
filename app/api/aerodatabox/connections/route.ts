import { NextRequest, NextResponse } from 'next/server';
import { fetchFrontierDepartures } from '@/lib/aerodataboxClient';
import { getFromCache, setInCache } from '@/lib/liveScheduleCache';
import {
  buildConnections,
  orderCandidateHubs,
  QUICK_HUB_LIMIT,
  DEEP_HUB_LIMIT,
  HUB_CONCURRENCY,
  ConnectionMode,
} from '@/lib/connectionFinder';
import { SEED_AIRPORTS } from '@/lib/seedAirports';
import { ConnectionsApiResponse, LiveFlight } from '@/lib/types';

export const runtime = 'nodejs';

/**
 * Estimated 1-stop self-connection search across the whole airport database.
 *
 * Candidate connection points = EVERY airport code in lib/seedAirports.ts, minus
 * the origin and destination. We then prune to the airports the origin actually
 * flies to nonstop (known for free from the origin's own live feed) — there's no
 * point fetching a hub the origin can't reach for leg 1. This uses the full
 * database as the candidate source while never blindly querying all 40+ airports.
 *
 * Staging keeps API usage responsible:
 *   - mode=quick (default): fetch leg 2 for the first QUICK_HUB_LIMIT prioritized
 *     candidates. Fast, low API cost.
 *   - mode=deep: fetch up to DEEP_HUB_LIMIT candidates, in batches of
 *     HUB_CONCURRENCY (sequential batches, parallel within) so we never fan out
 *     dozens of requests at once.
 * Every fetch is cache-backed (1h TTL), so repeat/deep searches reuse prior work.
 */
async function getDeparturesCached(
  origin: string,
  date: string,
  apiKey: string,
): Promise<{ flights: LiveFlight[]; cached: boolean }> {
  const cached = getFromCache(origin, date);
  if (cached !== null) return { flights: cached, cached: true };
  const { flights } = await fetchFrontierDepartures(origin, date, apiKey);
  setInCache(origin, date, flights);
  return { flights, cached: false };
}

/** Run an async fn over items in sequential batches of `size` (parallel within a batch). */
async function inBatches<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    const batch = items.slice(i, i + size);
    out.push(...(await Promise.all(batch.map(fn))));
  }
  return out;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = (searchParams.get('origin') ?? '').toUpperCase().trim();
  const destination = (searchParams.get('destination') ?? '').toUpperCase().trim();
  const date = (searchParams.get('date') ?? '').trim();
  const mode: ConnectionMode = searchParams.get('mode') === 'deep' ? 'deep' : 'quick';

  const fail = (error: string, status: number): NextResponse =>
    NextResponse.json<ConnectionsApiResponse>(
      { ok: false, origin, destination, date, connections: [], mode, hubsChecked: [], hubsTotal: 0, cached: false, error },
      { status },
    );

  if (!/^[A-Z]{3}$/.test(origin)) return fail('origin must be a 3-letter IATA code', 400);
  if (!/^[A-Z]{3}$/.test(destination)) return fail('destination must be a 3-letter IATA code', 400);
  if (origin === destination) return fail('origin and destination must differ', 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('date must be YYYY-MM-DD', 400);

  const apiKey = process.env.AERODATABOX_API_KEY;
  if (!apiKey) return fail('AERODATABOX_API_KEY not configured', 500);

  try {
    // 1. Origin departures (usually already cached by the direct search).
    const originResult = await getDeparturesCached(origin, date, apiKey);
    const originFlights = originResult.flights;

    // 2. Candidate hubs = every DB airport ∩ origin's live nonstop reach,
    //    minus origin/destination. Then prioritize (big hubs first).
    const dbCodes = new Set(SEED_AIRPORTS.map(a => a.code.toUpperCase()));
    const reachable = new Set(
      originFlights
        .filter(f => f.isFrontier)
        .map(f => f.arrival.airport.toUpperCase())
        .filter(code => dbCodes.has(code) && code !== origin && code !== destination),
    );
    const allCandidates = orderCandidateHubs([...reachable]);
    const hubsTotal = allCandidates.length;

    // 3. Stage how many we actually fetch leg 2 for.
    const limit = mode === 'deep' ? DEEP_HUB_LIMIT : QUICK_HUB_LIMIT;
    const hubs = allCandidates.slice(0, limit);

    // 4. Fetch leg-2 feeds in controlled batches (cache-backed).
    const hubResults = await inBatches(hubs, HUB_CONCURRENCY, async hub => {
      const r = await getDeparturesCached(hub, date, apiKey);
      return [hub, r.flights] as const;
    });
    const hubFlights: Record<string, LiveFlight[]> = {};
    for (const [hub, flights] of hubResults) hubFlights[hub] = flights;

    // 5. Pair + rank.
    const connections = buildConnections(origin, destination, date, originFlights, hubFlights);

    return NextResponse.json<ConnectionsApiResponse>({
      ok: true,
      origin,
      destination,
      date,
      connections,
      mode,
      hubsChecked: hubs,
      hubsTotal,
      cached: originResult.cached,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return fail(msg, 502);
  }
}
