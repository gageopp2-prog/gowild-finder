import { NextRequest, NextResponse } from 'next/server';
import { fetchFrontierDepartures } from '@/lib/aerodataboxClient';
import { getFromCache, setInCache } from '@/lib/liveScheduleCache';
import { SchedulesApiResponse } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = (searchParams.get('origin') ?? '').toUpperCase().trim();
  const date   = (searchParams.get('date')   ?? '').trim();

  if (!origin || !/^[A-Z]{3}$/.test(origin)) {
    return NextResponse.json<SchedulesApiResponse>({
      ok: false, source: 'Fallback', origin, date,
      flights: [], httpStatus: 400, cached: false,
      error: 'origin must be a 3-letter IATA code',
    }, { status: 400 });
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json<SchedulesApiResponse>({
      ok: false, source: 'Fallback', origin, date,
      flights: [], httpStatus: 400, cached: false,
      error: 'date must be YYYY-MM-DD',
    }, { status: 400 });
  }

  const apiKey = process.env.AERODATABOX_API_KEY;
  if (!apiKey) {
    return NextResponse.json<SchedulesApiResponse>({
      ok: false, source: 'Fallback', origin, date,
      flights: [], httpStatus: 500, cached: false,
      error: 'AERODATABOX_API_KEY not configured',
    }, { status: 500 });
  }

  // Serve from cache if fresh
  const cached = getFromCache(origin, date);
  if (cached !== null) {
    return NextResponse.json<SchedulesApiResponse>({
      ok: true, source: 'AeroDataBox', origin, date,
      flights: cached, httpStatus: 200, cached: true,
      debug: { totalReturned: cached.length, frontierCount: cached.length },
    });
  }

  try {
    const { flights, totalReturned, frontierCount } = await fetchFrontierDepartures(origin, date, apiKey);
    setInCache(origin, date, flights);

    return NextResponse.json<SchedulesApiResponse>({
      ok: true, source: 'AeroDataBox', origin, date,
      flights, httpStatus: 200, cached: false,
      debug: { totalReturned, frontierCount },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json<SchedulesApiResponse>({
      ok: false, source: 'Fallback', origin, date,
      flights: [], httpStatus: null, cached: false,
      error: msg,
    }, { status: 502 });
  }
}
