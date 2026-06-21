import { LiveFlight } from '@/lib/types';
import { getAirportByCode } from '@/lib/seedAirports';
import { formatFlightTime } from '@/lib/scheduleUtils';
import { normalizeFrontierFlightNumber } from '@/lib/flightNumber';

function cityFor(code: string): string {
  return getAirportByCode(code)?.city ?? code;
}

function formatDateLabel(date?: string): string | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const d = new Date(`${date}T00:00:00`);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/**
 * Renders one REAL flight returned by the flight data API. Only fields the API
 * actually returns are shown — no invented duration, price, stops, or GoWild flag.
 * The live feed returns single-leg (nonstop) flights, so every card is nonstop.
 */
export default function FlightCard({ flight, date }: { flight: LiveFlight; date?: string }) {
  const dep = flight.departure.scheduledTime;
  const arr = flight.arrival.scheduledTime;
  const origin = flight.departure.airport;
  const dest = flight.arrival.airport;

  const airline = flight.airline ?? (flight.isFrontier ? 'Frontier' : 'Airline');
  const carrierTag = (flight.airlineCode ?? (flight.isFrontier ? 'F9' : '')).toUpperCase();
  // Re-normalize at display time so even stale/cached values render cleanly.
  const flightNo = normalizeFrontierFlightNumber(flight.flightNumber, flight.airlineCode);
  const dateLabel = formatDateLabel(date);

  return (
    <div className="border border-[#D9DEDC] rounded-2xl p-4 sm:p-5 flex flex-col gap-4 bg-white hover:shadow-md hover:border-[#0F6744]/30 transition-all">
      {/* Header: airline + prominent flight number */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {carrierTag && (
            <span className="w-8 h-8 rounded-lg bg-[#0F6744] text-white text-[11px] font-black flex items-center justify-center shrink-0">
              {carrierTag}
            </span>
          )}
          <div className="leading-tight">
            <p className="text-[#1F2933] font-semibold text-sm">{airline}</p>
            <p className="text-[#6B7280] text-[11px]">Nonstop · scheduled</p>
          </div>
        </div>
        {flightNo ? (
          <span className="text-sm font-mono font-bold text-[#0F6744] bg-[#E8F3EE] border border-[#0F6744]/15 px-2.5 py-1 rounded-lg shrink-0">
            {flightNo}
          </span>
        ) : (
          <span className="text-[11px] text-[#6B7280] italic shrink-0">Flight number unavailable</span>
        )}
      </div>

      {/* Route timeline */}
      <div className="flex items-stretch gap-3">
        <div className="text-left min-w-[3.5rem]">
          <div className="text-xl font-black text-[#1F2933] leading-none">{dep ? formatFlightTime(dep) : '—'}</div>
          <div className="text-xs font-mono font-semibold text-[#0F6744] mt-1.5">{origin}</div>
          <div className="text-[10px] text-[#6B7280] leading-tight">{cityFor(origin)}</div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-1.5 px-1">
          <span className="text-[10px] text-[#6B7280] uppercase tracking-wider font-medium">Nonstop</span>
          <div className="w-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F6744]" />
            <div className="h-px flex-1 bg-[#D9DEDC]" />
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#0F6744] rotate-90" fill="currentColor" aria-hidden="true">
              <path d="M2 16l20-6-7 11-2-6-9-1z" />
            </svg>
            <div className="h-px flex-1 bg-[#D9DEDC]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F6744]" />
          </div>
        </div>

        <div className="text-right min-w-[3.5rem]">
          <div className="text-xl font-black text-[#1F2933] leading-none">{arr ? formatFlightTime(arr) : '—'}</div>
          <div className="text-xs font-mono font-semibold text-[#0F6744] mt-1.5">{dest}</div>
          <div className="text-[10px] text-[#6B7280] leading-tight">{cityFor(dest)}</div>
        </div>
      </div>

      {/* Footer meta — only fields the API actually returns */}
      {(dateLabel || flight.departure.terminal) && (
        <div className="flex items-center gap-2 flex-wrap text-[11px] text-[#6B7280] border-t border-[#D9DEDC] pt-3">
          {dateLabel && <span>{dateLabel}</span>}
          {dateLabel && flight.departure.terminal && <span className="text-[#D9DEDC]">·</span>}
          {flight.departure.terminal && <span>Terminal {flight.departure.terminal}</span>}
        </div>
      )}
    </div>
  );
}
