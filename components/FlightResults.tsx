'use client';
import { useMemo, useState } from 'react';
import { LiveFlight, ScheduleDebug } from '@/lib/types';
import { getAirportByCode } from '@/lib/seedAirports';
import FlightCard from './FlightCard';

export type LiveStatus = 'idle' | 'loading' | 'ok' | 'error';

export interface LiveScheduleState {
  status: LiveStatus;
  /** All Frontier departures from the queried origin (before destination filter) */
  flights: LiveFlight[];
  debug?: ScheduleDebug;
  cached?: boolean;
  error?: string;
}

type Tab = 'all' | 'direct' | 'one' | 'two' | 'where';

function SkeletonCard() {
  return (
    <div className="border border-[#D9DEDC] rounded-2xl p-5 flex flex-col gap-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#EAEFEC]" />
          <div className="flex flex-col gap-1.5">
            <div className="h-3 w-24 bg-[#EAEFEC] rounded" />
            <div className="h-2 w-16 bg-[#EAEFEC] rounded" />
          </div>
        </div>
        <div className="h-6 w-16 bg-[#EAEFEC] rounded-lg" />
      </div>
      <div className="flex items-center gap-3">
        <div className="h-8 w-14 bg-[#EAEFEC] rounded" />
        <div className="h-px flex-1 bg-[#EAEFEC]" />
        <div className="h-8 w-14 bg-[#EAEFEC] rounded" />
      </div>
    </div>
  );
}

function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="px-4 py-10 text-center flex flex-col gap-1.5">
      <p className="text-[#1F2933] text-sm font-semibold">{title}</p>
      <p className="text-[#6B7280] text-xs max-w-sm mx-auto">{hint}</p>
    </div>
  );
}

export default function FlightResults({
  origin,
  destination,
  date,
  state,
}: {
  origin: string;
  destination?: string;
  date?: string;
  state: LiveScheduleState;
}) {
  const [tab, setTab] = useState<Tab>('all');
  const [focusDest, setFocusDest] = useState<string | null>(null);

  // Real flights from the origin, narrowed to the searched destination if any.
  const matching = useMemo(() => {
    const base = destination
      ? state.flights.filter(f => f.arrival.airport === destination.toUpperCase())
      : state.flights;
    return focusDest ? base.filter(f => f.arrival.airport === focusDest) : base;
  }, [state.flights, destination, focusDest]);

  // The live feed returns single-leg (nonstop) flights only — there is no real
  // connection/segment data, so every real flight is Direct. We never fabricate
  // 1-stop / 2-stop itineraries to fill these tabs.
  const direct = matching;
  const oneStop: LiveFlight[] = [];
  const twoStop: LiveFlight[] = [];

  // "Where to?" — real nonstop destinations grouped from the API response.
  const destinations = useMemo(() => {
    const counts = new Map<string, number>();
    const source = destination
      ? state.flights.filter(f => f.arrival.airport === destination.toUpperCase())
      : state.flights;
    for (const f of source) counts.set(f.arrival.airport, (counts.get(f.arrival.airport) ?? 0) + 1);
    return [...counts.entries()]
      .map(([code, count]) => ({ code, city: getAirportByCode(code)?.city ?? code, count }))
      .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  }, [state.flights, destination]);

  const destLabel = destination ? `${origin} → ${destination}` : `${origin} → anywhere`;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: matching.length },
    { key: 'direct', label: 'Direct', count: direct.length },
    { key: 'one', label: '1 Stop', count: oneStop.length },
    { key: 'two', label: '2 Stops', count: twoStop.length },
    { key: 'where', label: 'Where to?', count: destinations.length },
  ];

  const showTabs = state.status === 'ok' && state.flights.length > 0;

  return (
    <div className="bg-white border border-[#D9DEDC] rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#D9DEDC] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-[#1F2933] font-semibold text-sm">Scheduled Frontier flights</span>
          <span className="text-[#6B7280] text-xs font-mono">{destLabel}</span>
        </div>
        {state.status === 'ok' && (
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E8F3EE] text-[#0F6744] border border-[#0F6744]/20 font-medium">
            {matching.length} real flight{matching.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {/* Tab bar */}
      {showTabs && (
        <div className="px-3 sm:px-4 pt-3">
          <div className="bg-[#F4F6F5] rounded-xl p-1 flex gap-1 overflow-x-auto">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex-1 min-w-[4.2rem] flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  tab === t.key ? 'bg-white text-[#0F6744] shadow-sm' : 'text-[#6B7280] hover:text-[#1F2933]'
                }`}
              >
                {t.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                  tab === t.key ? 'bg-[#E8F3EE] text-[#0F6744]' : 'bg-white text-[#6B7280]'
                }`}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 sm:p-5 flex flex-col gap-3">
        {/* Active focus-destination chip */}
        {focusDest && tab !== 'where' && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#E8F3EE] text-[#0F6744] border border-[#0F6744]/20 rounded-full pl-3 pr-2 py-1">
              To {focusDest} · {getAirportByCode(focusDest)?.city ?? focusDest}
              <button onClick={() => setFocusDest(null)} className="hover:text-[#0a4f34]" aria-label="Clear destination filter">
                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </span>
          </div>
        )}

        {/* Loading */}
        {state.status === 'loading' && (
          <div className="flex flex-col gap-3">
            <SkeletonCard /><SkeletonCard />
          </div>
        )}

        {/* Error */}
        {state.status === 'error' && (
          <EmptyState
            title="Couldn't load live Frontier flights right now."
            hint="The flight data service didn't respond. Try again in a moment, or adjust your date and try a new search."
          />
        )}

        {/* OK states */}
        {state.status === 'ok' && (
          <>
            {tab === 'where' ? (
              destinations.length === 0 ? (
                <EmptyState
                  title="No real Frontier flights found for this search."
                  hint="Try changing the date, destination, or number of stops."
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {destinations.map(d => (
                    <button
                      key={d.code}
                      onClick={() => { setFocusDest(d.code); setTab('all'); }}
                      className="flex items-center justify-between gap-3 border border-[#D9DEDC] rounded-xl px-4 py-3 text-left hover:border-[#0F6744]/40 hover:bg-[#F4F6F5] transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-[#0F6744]">{d.code}</span>
                          <span className="text-[#1F2933] text-sm font-medium">{d.city}</span>
                        </div>
                        <p className="text-[#6B7280] text-[11px] mt-0.5">{getAirportByCode(d.code)?.name ?? 'Nonstop destination'}</p>
                      </div>
                      <span className="text-xs text-[#0F6744] font-semibold bg-[#E8F3EE] rounded-full px-2.5 py-1 shrink-0">
                        {d.count} nonstop
                      </span>
                    </button>
                  ))}
                </div>
              )
            ) : tab === 'one' ? (
              <EmptyState
                title="No real one-stop Frontier flights for this search."
                hint="The live schedule feed lists nonstop flights only, so connecting itineraries aren't available here. Check the Direct tab, or verify multi-stop options on flyfrontier.com."
              />
            ) : tab === 'two' ? (
              <EmptyState
                title="No real two-stop Frontier flights for this search."
                hint="The live schedule feed lists nonstop flights only, so connecting itineraries aren't available here. Check the Direct tab, or verify multi-stop options on flyfrontier.com."
              />
            ) : matching.length === 0 ? (
              <EmptyState
                title="No real Frontier flights found for this search."
                hint="Try changing the date, destination, or number of stops."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {matching.map((f, i) => <FlightCard key={`${f.flightNumber}-${i}`} flight={f} date={date} />)}
              </div>
            )}

            {/* Honest source note */}
            {matching.length > 0 && tab !== 'where' && (
              <p className="text-[10px] text-[#6B7280] leading-snug pt-1">
                Real scheduled flight data from AeroDataBox. A scheduled flight is not proof of GoWild availability or
                bookability — the schedule feed does not include GoWild seat data, so confirm eligibility and book on{' '}
                <a href="https://www.flyfrontier.com/" target="_blank" rel="noopener noreferrer" className="text-[#0F6744] hover:underline">flyfrontier.com</a>.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
