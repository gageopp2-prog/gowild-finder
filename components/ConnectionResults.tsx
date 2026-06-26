'use client';
import { Connection } from '@/lib/types';
import { getAirportByCode } from '@/lib/seedAirports';
import { formatFlightTime, formatDuration } from '@/lib/scheduleUtils';
import { normalizeFrontierFlightNumber } from '@/lib/flightNumber';

export type ConnectionStatus = 'idle' | 'loading' | 'ok' | 'error';

export interface ConnectionState {
  status: ConnectionStatus;
  connections: Connection[];
  hubsChecked: string[];
  hubsTotal: number;
  mode: 'quick' | 'deep';
  error?: string;
}

function cityFor(code: string): string {
  return getAirportByCode(code)?.city ?? code;
}

function flightNo(num: string, code: string | null): string {
  return normalizeFrontierFlightNumber(num, code) ?? num ?? 'F9';
}

// ── One leg row inside a connection card ────────────────────────────────────────
function LegRow({
  badge,
  flight,
}: {
  badge: string;
  flight: Connection['leg1'];
}) {
  const dep = flight.departure.scheduledTime;
  const arr = flight.arrival.scheduledTime;
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wide w-10 shrink-0">{badge}</span>
      <span className="text-xs font-mono font-bold text-[#0F6744] bg-[#E8F3EE] border border-[#0F6744]/15 px-2 py-0.5 rounded shrink-0">
        {flightNo(flight.flightNumber, flight.airlineCode)}
      </span>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="text-left shrink-0">
          <div className="text-sm font-black text-[#1F2933] leading-none whitespace-nowrap">{dep ? formatFlightTime(dep) : '—'}</div>
          <div className="text-[10px] font-mono text-[#0F6744]">{flight.departure.airport}</div>
        </div>
        <div className="flex-1 h-px bg-[#D9DEDC] min-w-[1rem]" />
        <div className="text-right shrink-0">
          <div className="text-sm font-black text-[#1F2933] leading-none whitespace-nowrap">{arr ? formatFlightTime(arr) : '—'}</div>
          <div className="text-[10px] font-mono text-[#0F6744]">{flight.arrival.airport}</div>
        </div>
      </div>
    </div>
  );
}

function ConnectionCard({ conn }: { conn: Connection }) {
  return (
    <div className="border border-[#D9DEDC] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 bg-white hover:shadow-md hover:border-[#0F6744]/30 transition-all">
      {/* Estimate label */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B54708] bg-[#FFF7ED] border border-[#B54708]/20 rounded-full px-2.5 py-1">
          <svg viewBox="0 0 20 20" className="w-3 h-3" fill="currentColor" aria-hidden="true">
            <path d="M10 1.5 1 18h18L10 1.5Zm0 6.5a.9.9 0 0 1 .9.9v3a.9.9 0 1 1-1.8 0v-3a.9.9 0 0 1 .9-.9Zm0 7.2a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
          </svg>
          Estimated self-connection — built from two live Frontier flight legs
        </span>
        <span className="text-xs font-bold text-[#1F2933]">
          Total {formatDuration(conn.totalMinutes)}
        </span>
      </div>

      {/* Leg 1 */}
      <LegRow badge="Leg 1" flight={conn.leg1} />

      {/* Layover */}
      <div className="flex items-center gap-2 pl-10">
        <div className="flex-1 border-t border-dashed border-[#D9DEDC]" />
        <span className="text-[11px] font-medium text-[#6B7280] bg-[#F4F6F5] border border-[#D9DEDC] rounded-full px-2.5 py-0.5 shrink-0">
          {formatDuration(conn.layoverMinutes)} layover · {conn.hub} {cityFor(conn.hub)}
        </span>
        <div className="flex-1 border-t border-dashed border-[#D9DEDC]" />
      </div>

      {/* Leg 2 */}
      <LegRow badge="Leg 2" flight={conn.leg2} />

      {/* Verify warning */}
      <p className="text-[10px] text-[#6B7280] leading-snug border-t border-[#D9DEDC] pt-2.5">
        Two separate Frontier flights — <span className="font-semibold text-[#1F2933]">not a confirmed single ticket.</span>{' '}
        GoWild availability, baggage transfer, missed-connection protection, and whether these can be booked together
        must be verified on{' '}
        <a href="https://www.flyfrontier.com/" target="_blank" rel="noopener noreferrer" className="text-[#0F6744] hover:underline">flyfrontier.com</a>.
      </p>
    </div>
  );
}

export default function ConnectionResults({
  state,
  onDeepSearch,
}: {
  state: ConnectionState;
  onDeepSearch?: () => void;
}) {
  if (state.status === 'idle') return null;

  const remaining = Math.max(0, state.hubsTotal - state.hubsChecked.length);
  const canDeepen = state.status === 'ok' && state.mode === 'quick' && remaining > 0;

  // Coverage explainer — does the user know whether we checked all airports?
  const coverage =
    state.status === 'ok'
      ? state.mode === 'deep'
        ? `Deep search — checked all ${state.hubsTotal} reachable connection airport${state.hubsTotal === 1 ? '' : 's'} in the database.`
        : `Quick scan — checked ${state.hubsChecked.length} of ${state.hubsTotal} reachable connection airport${state.hubsTotal === 1 ? '' : 's'}.`
      : null;

  return (
    <div className="bg-white border border-[#D9DEDC] rounded-2xl overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#D9DEDC] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-[#1F2933] font-semibold text-sm">Possible 1-stop self-connections</span>
          {state.status === 'ok' && state.connections.length > 0 && (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FFF7ED] text-[#B54708] border border-[#B54708]/20 font-medium">
              {state.connections.length} estimated
            </span>
          )}
        </div>
        {coverage && <span className="text-[11px] text-[#6B7280]">{coverage}</span>}
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-3">
        {state.status === 'loading' && (
          <p className="text-[#6B7280] text-xs text-center py-4">
            Checking Frontier hubs across the airport database for estimated 1-stop self-connections…
          </p>
        )}

        {state.status === 'error' && (
          <p className="text-[#6B7280] text-xs text-center py-4">
            Couldn&apos;t check self-connections right now. Direct flights above are unaffected.
          </p>
        )}

        {state.status === 'ok' && state.connections.length === 0 && (
          <p className="text-[#6B7280] text-xs text-center py-4">
            No estimated self-connections found{state.hubsChecked.length > 0 ? ` via the ${state.hubsChecked.length} airport${state.hubsChecked.length === 1 ? '' : 's'} checked` : ''}.
            {canDeepen && ' Try a deeper search below.'}
          </p>
        )}

        {state.status === 'ok' && state.connections.length > 0 && (
          <>
            {state.connections.map((c, i) => (
              <ConnectionCard key={`${c.leg1.flightNumber}-${c.leg2.flightNumber}-${c.hub}-${i}`} conn={c} />
            ))}
          </>
        )}

        {/* Deep-search control: only when a quick scan left airports unchecked */}
        {canDeepen && onDeepSearch && (
          <button
            onClick={onDeepSearch}
            className="self-center mt-1 text-xs font-semibold text-[#0F6744] border border-[#0F6744]/30 hover:bg-[#E8F3EE] rounded-lg px-4 py-2 transition-colors"
          >
            Search all {state.hubsTotal} airports (deep search)
          </button>
        )}

        {/* Required disclaimer */}
        {state.status === 'ok' && (
          <p className="text-[10px] text-[#6B7280] leading-snug pt-1 border-t border-[#D9DEDC] mt-1">
            Self-connections are not guaranteed as one ticket. GoWild availability, baggage transfer, delays, and
            booking protection must be verified directly with{' '}
            <a href="https://www.flyfrontier.com/" target="_blank" rel="noopener noreferrer" className="text-[#0F6744] hover:underline">Frontier</a>.
          </p>
        )}
      </div>
    </div>
  );
}
