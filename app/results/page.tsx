'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { SchedulesApiResponse, ConnectionsApiResponse, MaxStops } from '@/lib/types';
import Nav from '@/components/Nav';
import FlightResults, { LiveScheduleState } from '@/components/FlightResults';
import ConnectionResults, { ConnectionState } from '@/components/ConnectionResults';
import { SaveToggleButton } from '@/components/SavedAirports';
import { getAirportByCode } from '@/lib/seedAirports';
import { formatShortDate, isDateBlackedOut } from '@/lib/blackoutUtils';

const isDev = process.env.NODE_ENV === 'development';

/**
 * Fetch live Frontier departures for (origin, date). Returns a state machine —
 * never falls back to seed/mock data. If the API errors or returns nothing,
 * that is reported truthfully so the UI can show an honest empty/error state.
 */
function useLiveSchedule(origin: string, date: string | undefined): LiveScheduleState {
  const [state, setState] = useState<LiveScheduleState>({ status: 'idle', flights: [] });

  useEffect(() => {
    if (!date || !origin) {
      setState({ status: 'idle', flights: [] });
      return;
    }
    let cancelled = false;
    setState({ status: 'loading', flights: [] });
    if (isDev) console.log(`[schedule] Fetching schedule API for ${origin} on ${date}`);

    fetch(`/api/aerodatabox/schedules?origin=${origin}&date=${date}`)
      .then(r => r.json() as Promise<SchedulesApiResponse>)
      .then(data => {
        if (cancelled) return;
        if (!data.ok) {
          setState({ status: 'error', flights: [], error: data.error, debug: data.debug });
          return;
        }
        setState({ status: 'ok', flights: data.flights, debug: data.debug, cached: data.cached });
      })
      .catch(err => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        setState({ status: 'error', flights: [], error: msg });
      });

    return () => { cancelled = true; };
  }, [origin, date]);

  return state;
}

/**
 * Fetch ESTIMATED 1-stop self-connections for (origin → destination, date).
 * Only runs when a concrete destination is set — connections are meaningless for
 * an open "anywhere" search. Reuses the same cache as the direct search server-side.
 * Never fabricates results: an error or empty response is reported truthfully.
 */
const EMPTY_CONN: ConnectionState = { status: 'idle', connections: [], hubsChecked: [], hubsTotal: 0, mode: 'quick' };

function useConnections(
  origin: string,
  destination: string | undefined,
  date: string | undefined,
  mode: 'quick' | 'deep',
): ConnectionState {
  const [state, setState] = useState<ConnectionState>(EMPTY_CONN);

  useEffect(() => {
    if (!origin || !destination || !date) {
      setState(EMPTY_CONN);
      return;
    }
    let cancelled = false;
    setState({ ...EMPTY_CONN, status: 'loading', mode });
    if (isDev) console.log(`[connections] ${mode} search ${origin}→${destination} on ${date}`);

    fetch(`/api/aerodatabox/connections?origin=${origin}&destination=${destination}&date=${date}&mode=${mode}`)
      .then(r => r.json() as Promise<ConnectionsApiResponse>)
      .then(data => {
        if (cancelled) return;
        if (!data.ok) {
          setState({ status: 'error', connections: [], hubsChecked: data.hubsChecked ?? [], hubsTotal: data.hubsTotal ?? 0, mode, error: data.error });
          return;
        }
        setState({ status: 'ok', connections: data.connections, hubsChecked: data.hubsChecked, hubsTotal: data.hubsTotal, mode: data.mode });
      })
      .catch(err => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        setState({ status: 'error', connections: [], hubsChecked: [], hubsTotal: 0, mode, error: msg });
      });

    return () => { cancelled = true; };
  }, [origin, destination, date, mode]);

  return state;
}

function BlackoutNotice({ date, label }: { date: string; label?: string }) {
  const blackout = isDateBlackedOut(date);
  const prefix = label ? `${label}: ` : '';
  return (
    <div className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs border ${
      blackout ? 'bg-[#FEF3F2] border-[#B42318]/20 text-[#B42318]' : 'bg-[#E8F3EE] border-[#0F6744]/20 text-[#0F6744]'
    }`}>
      <span>
        {blackout
          ? <><strong>{prefix}{formatShortDate(date)}</strong> — appears in the current blackout estimate list. Verify Frontier&apos;s official blackout calendar before planning. ({blackout.notes} · {blackout.pass_type})</>
          : <><strong>{prefix}{formatShortDate(date)}</strong> — not in the current blackout estimate list. Verify Frontier&apos;s official blackout calendar before booking.</>
        }
      </span>
    </div>
  );
}

/**
 * One travel direction: live scheduled flights from the API only.
 * Used once for one-way, twice (outbound + return) for round-trip.
 */
function DirectionSection({
  label,
  dateLabel,
  origin,
  destination,
  date,
}: {
  label?: string;
  dateLabel?: string;
  origin: string;
  destination?: string;
  date?: string;
}) {
  const live = useLiveSchedule(origin, date);
  // Self-connections are only meaningful with a concrete destination.
  // Quick scan by default; the deep-search button flips this to 'deep'.
  const [connMode, setConnMode] = useState<'quick' | 'deep'>('quick');
  const connections = useConnections(origin, destination, date, connMode);

  // How many of the live nonstop flights actually reach the searched destination.
  const directCount =
    destination && live.status === 'ok'
      ? live.flights.filter(f => f.arrival.airport === destination.toUpperCase()).length
      : null;

  // Connection search has nothing more to offer: it returned zero AND either ran a
  // deep search or already covered every reachable hub (so a deep button wouldn't
  // help). Only then do we collapse into the combined empty state below.
  const connExhausted =
    connections.status === 'ok' &&
    connections.connections.length === 0 &&
    (connections.mode === 'deep' || connections.hubsTotal <= connections.hubsChecked.length);

  // Both the direct search and the connection search came back empty → show one
  // honest combined empty state instead of two separate "nothing found" cards.
  const bothEmpty =
    !!destination &&
    live.status === 'ok' && directCount === 0 &&
    connExhausted;

  return (
    <div className="flex flex-col gap-4">
      {label && (
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[#D9DEDC]" />
          <span className="text-[#1F2933] font-bold text-sm px-2">{label}</span>
          <div className="h-px flex-1 bg-[#D9DEDC]" />
        </div>
      )}
      {dateLabel && <p className="text-[#6B7280] text-xs -mt-1 text-center">{dateLabel}</p>}

      {date && <BlackoutNotice date={date} />}

      {date ? (
        bothEmpty ? (
          <div className="bg-white border border-[#D9DEDC] rounded-2xl px-6 py-10 text-center flex flex-col gap-1.5">
            <p className="text-[#1F2933] text-sm font-semibold">
              No verified direct flights or estimated self-connections found for this search.
            </p>
            <p className="text-[#6B7280] text-xs max-w-sm mx-auto">
              Try a different date or destination. We only show live Frontier flights — never seeded or sample data.
            </p>
          </div>
        ) : (
          <>
            <FlightResults origin={origin} destination={destination} date={date} state={live} />
            {/* Estimated 1-stop self-connections — only when a destination is set */}
            <ConnectionResults state={connections} onDeepSearch={() => setConnMode('deep')} />
          </>
        )
      ) : (
        <div className="bg-white border border-[#D9DEDC] rounded-xl px-6 py-8 text-center">
          <p className="text-[#1F2933] text-sm font-semibold">Select a date to load live Frontier flights.</p>
          <p className="text-[#6B7280] text-xs mt-1">Live scheduled flights are only available for a specific travel date.</p>
          <Link href="/" className="text-[#0F6744] text-sm mt-3 inline-block hover:underline">Back to search</Link>
        </div>
      )}
    </div>
  );
}

function ResultsHeader({
  originCode,
  destCode,
  date,
  returnDate,
  tripType,
  maxStops,
}: {
  originCode: string;
  destCode?: string;
  date?: string;
  returnDate?: string;
  tripType: 'oneway' | 'roundtrip';
  maxStops: MaxStops;
}) {
  const origin = getAirportByCode(originCode);
  return (
    <div className="bg-white border border-[#D9DEDC] rounded-xl overflow-hidden">
      <div className="bg-[#0F6744] px-5 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-white font-black text-xl font-mono">{originCode}</span>
          <span className="text-white/60 text-lg">{tripType === 'roundtrip' ? '⇄' : '→'}</span>
          <span className="text-white font-bold text-base">{destCode ?? 'Anywhere'}</span>
          {tripType === 'roundtrip' && (
            <span className="text-white/60 text-xs ml-1 font-medium">Round-trip</span>
          )}
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-white/70 text-xs">
            {date ? formatShortDate(date) : 'No date selected'}
            {tripType === 'roundtrip' && returnDate ? ` → ${formatShortDate(returnDate)}` : ''}
          </span>
          <span className="text-white/50 text-[10px]">
            Max {maxStops === 0 ? 'direct only' : `${maxStops} stop${maxStops > 1 ? 's' : ''}`}
          </span>
        </div>
      </div>
      {origin && (
        <div className="px-5 py-3">
          <p className="text-sm font-semibold text-[#1F2933]">{origin.name}</p>
          <p className="text-xs text-[#6B7280]">{origin.city}, {origin.state || origin.country}</p>
        </div>
      )}
    </div>
  );
}

function ResultsContent() {
  const params = useSearchParams();
  const router = useRouter();

  const origin = params.get('origin') ?? '';
  const destination = params.get('destination') ?? undefined;
  const date = params.get('date') ?? undefined;
  const returnDate = params.get('returnDate') ?? undefined;
  const maxStops = parseInt(params.get('maxStops') ?? '2') as MaxStops;
  const tripType = (params.get('tripType') ?? 'oneway') as 'oneway' | 'roundtrip';

  const originAirport = origin ? getAirportByCode(origin) : null;

  if (!origin) {
    return (
      <div className="bg-white border border-[#D9DEDC] rounded-xl px-6 py-12 text-center">
        <p className="text-[#1F2933] font-medium">No origin airport entered.</p>
        <Link href="/" className="text-[#0F6744] text-sm mt-2 inline-block hover:underline">Back to search</Link>
      </div>
    );
  }

  if (!originAirport) {
    return (
      <div className="bg-white border border-[#D9DEDC] rounded-xl px-6 py-12 text-center">
        <p className="text-[#1F2933] font-medium">
          Airport <span className="font-mono font-bold">{origin}</span> is not in the airport database.
        </p>
        <p className="text-[#6B7280] text-sm mt-1">Try a different airport code.</p>
        <Link href="/" className="text-[#0F6744] text-sm mt-3 inline-block hover:underline">Back to search</Link>
      </div>
    );
  }

  const isRoundTrip = tripType === 'roundtrip' && !!destination;

  return (
    <div className="flex flex-col gap-5">
      {/* Back + save */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-[#6B7280] hover:text-[#1F2933] text-sm transition-colors"
        >
          Back to search
        </button>
        <SaveToggleButton code={origin} />
      </div>

      <ResultsHeader
        originCode={origin}
        destCode={destination}
        date={date}
        returnDate={returnDate}
        tripType={tripType}
        maxStops={maxStops}
      />

      {isRoundTrip ? (
        <>
          <DirectionSection
            label="Outbound"
            dateLabel={date ? `Departing ${formatShortDate(date)}` : undefined}
            origin={origin}
            destination={destination}
            date={date}
          />
          <DirectionSection
            label="Return"
            dateLabel={returnDate ? `Returning ${formatShortDate(returnDate)}` : undefined}
            origin={destination!}
            destination={origin}
            date={returnDate}
          />
        </>
      ) : (
        <DirectionSection
          origin={origin}
          destination={destination}
          date={date}
        />
      )}

      {/* Footer */}
      <div className="bg-[#F4F6F5] border border-[#D9DEDC] rounded-xl px-4 py-3">
        <p className="text-[10px] text-[#6B7280] text-center leading-relaxed">
          Live scheduled flights are sourced from a third-party flight data API (AeroDataBox) and reflect scheduled
          movements only. A scheduled flight is not a confirmed booking and does not guarantee GoWild availability.
          Verify all flights, prices, and GoWild eligibility at flyfrontier.com.
        </p>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-[#F4F6F5]">
      <Nav />
      <div className="max-w-3xl mx-auto px-4 py-6">
        <Suspense fallback={
          <div className="bg-white border border-[#D9DEDC] rounded-xl px-6 py-12 text-center text-[#6B7280] text-sm">
            Loading…
          </div>
        }>
          <ResultsContent />
        </Suspense>
      </div>
    </div>
  );
}
