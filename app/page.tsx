'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import AirportSearch from '@/components/AirportSearch';
import SavedAirports from '@/components/SavedAirports';
import BlackoutCalendar from '@/components/BlackoutCalendar';
import { isDateBlackedOut } from '@/lib/blackoutUtils';
import { getAirportByCode } from '@/lib/seedAirports';
import { pickRandomBackground } from '@/lib/backgrounds';
import { MaxStops } from '@/lib/types';

type TripType = 'oneway' | 'roundtrip';

export default function HomePage() {
  const router = useRouter();
  const [tripType, setTripType] = useState<TripType>('oneway');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [maxStops, setMaxStops] = useState<MaxStops>(2);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pick a random full-bleed background on the client (after mount) so it rotates
  // on every refresh without causing an SSR/CSR hydration mismatch.
  const [bg, setBg] = useState<string | null>(null);
  useEffect(() => { setBg(pickRandomBackground()); }, []);

  const dateBlackout = date ? isDateBlackedOut(date) : null;
  const returnDateBlackout = returnDate ? isDateBlackedOut(returnDate) : null;

  function validate() {
    const errs: Record<string, string> = {};
    let ok = true;

    if (!origin.trim()) {
      errs.origin = 'Enter an origin airport code.';
      ok = false;
    } else if (!getAirportByCode(origin)) {
      ok = false; // AirportSearch shows the invalid-code message inline
    }

    if (!date) {
      errs.date = 'Choose a departure date to search live flights.';
      ok = false;
    }

    if (origin && destination && origin.toUpperCase() === destination.toUpperCase()) {
      errs.destination = 'Origin and destination cannot be the same airport.';
      ok = false;
    } else if (destination.trim() && !getAirportByCode(destination)) {
      ok = false; // AirportSearch shows the invalid-code message inline
    }

    if (tripType === 'roundtrip') {
      if (!destination.trim() || !getAirportByCode(destination)) {
        errs.destination = errs.destination || 'Choose a destination for a round-trip search.';
        ok = false;
      }
      if (!returnDate) {
        errs.returnDate = 'Choose a return date.';
        ok = false;
      } else if (date && returnDate <= date) {
        errs.returnDate = 'Return date must be after the departure date.';
        ok = false;
      }
    }

    setErrors(errs);
    return ok;
  }

  function handleSearch() {
    if (!validate()) return;
    const params = new URLSearchParams({
      origin: origin.toUpperCase(),
      maxStops: String(maxStops),
      tripType,
      date,
    });
    if (destination && getAirportByCode(destination)) params.set('destination', destination.toUpperCase());
    if (tripType === 'roundtrip' && returnDate) params.set('returnDate', returnDate);
    router.push(`/results?${params.toString()}`);
  }

  return (
    <div className="relative min-h-screen bg-[#F4F6F5]">
      <Nav />

      {/* Full-bleed travel background behind the hero + search card. Layered so it
          degrades gracefully: a brand-green gradient always renders underneath, the
          rotating photo sits on top (CSS background — no broken-image icon if it
          fails to load), and a dark overlay keeps the hero text + card readable. */}
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {/* Fallback gradient (also the base if an image fails) */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a4f34] via-[#0F6744] to-[#0a4f34]" />
          {/* Rotating photo */}
          {bg && (
            <div
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
              style={{ backgroundImage: `url('${bg}')` }}
            />
          )}
          {/* Legibility overlay — darker at top, fading into the page tint at the bottom */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a4f34]/80 via-[#0a4f34]/55 to-[#F4F6F5]" />
        </div>

        {/* Hero copy + search card sit over the image */}
        <div className="relative max-w-3xl mx-auto px-4 pt-16 pb-12 sm:pb-16">
          <div className="text-center flex flex-col gap-3 mb-8">
            <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-md">
              Find your next GoWild trip.
            </h1>
            <p className="text-white/90 text-base sm:text-lg max-w-xl mx-auto drop-shadow-sm">
              Search real scheduled Frontier flights from any airport, and check GoWild blackout dates before you book.
            </p>
          </div>

          {/* Search widget — elevated glass card */}
          <div className="relative bg-white/95 backdrop-blur-sm border border-white/40 rounded-2xl shadow-2xl shadow-[#0a4f34]/30 p-6 sm:p-7 flex flex-col gap-5">

            {/* Trip type selector */}
            <div className="flex gap-1 bg-[#F4F6F5] rounded-lg p-1 self-center w-full sm:w-auto sm:min-w-[280px]">
              {(['oneway', 'roundtrip'] as TripType[]).map(t => (
                <button
                  key={t}
                  onClick={() => { setTripType(t); setErrors({}); }}
                  className={`flex-1 py-2 px-5 rounded text-sm font-semibold transition-colors ${
                    tripType === t
                      ? 'bg-white text-[#0F6744] shadow-sm'
                      : 'text-[#6B7280] hover:text-[#1F2933]'
                  }`}
                >
                  {t === 'oneway' ? 'One-way' : 'Round-trip'}
                </button>
              ))}
            </div>

            <AirportSearch
              value={origin}
              onChange={v => { setOrigin(v); setErrors(e => ({ ...e, origin: undefined as unknown as string })); }}
              placeholder="MSP, DEN, DFW..."
              label="From"
              required
              error={errors.origin}
            />

            <AirportSearch
              value={destination}
              onChange={v => { setDestination(v); setErrors(e => ({ ...e, destination: undefined as unknown as string })); }}
              placeholder={tripType === 'roundtrip' ? 'Required for round-trip' : 'Any destination (optional)'}
              label={tripType === 'roundtrip' ? 'To' : 'To (optional)'}
              required={tripType === 'roundtrip'}
              error={errors.destination}
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">
                  Departure date<span className="text-[#B42318] ml-0.5">*</span>
                </label>
                <input
                  type="date"
                  className={`w-full bg-white border rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F6744] focus:border-transparent transition-all text-[#1F2933] ${errors.date ? 'border-[#B42318] bg-[#FEF3F2]' : 'border-[#D9DEDC]'}`}
                  value={date}
                  onChange={e => { setDate(e.target.value); setErrors(ex => ({ ...ex, date: undefined as unknown as string })); }}
                />
                {errors.date && <p className="text-[#B42318] text-xs">{errors.date}</p>}
                {dateBlackout && !errors.date && (
                  <p className="text-[#B54708] text-xs font-medium mt-0.5">
                    Possible blackout: {dateBlackout.notes} ({dateBlackout.pass_type})
                  </p>
                )}
              </div>

              {tripType === 'roundtrip' ? (
                <div className="flex flex-col gap-1 min-w-0">
                  <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">
                    Return date<span className="text-[#B42318] ml-0.5">*</span>
                  </label>
                  <input
                    type="date"
                    className={`w-full bg-white border rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F6744] focus:border-transparent transition-all text-[#1F2933] ${errors.returnDate ? 'border-[#B42318] bg-[#FEF3F2]' : 'border-[#D9DEDC]'}`}
                    value={returnDate}
                    onChange={e => { setReturnDate(e.target.value); setErrors(ex => ({ ...ex, returnDate: undefined as unknown as string })); }}
                    min={date || undefined}
                  />
                  {errors.returnDate && <p className="text-[#B42318] text-xs">{errors.returnDate}</p>}
                  {returnDateBlackout && !errors.returnDate && (
                    <p className="text-[#B54708] text-xs font-medium mt-0.5">
                      Possible blackout: {returnDateBlackout.notes} ({returnDateBlackout.pass_type})
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-1 min-w-0">
                  <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">Max stops</label>
                  <select
                    className="w-full bg-white border border-[#D9DEDC] rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F6744] focus:border-transparent transition-all text-[#1F2933]"
                    value={maxStops}
                    onChange={e => setMaxStops(Number(e.target.value) as MaxStops)}
                  >
                    <option value={0}>Direct only</option>
                    <option value={1}>Up to 1 stop</option>
                    <option value={2}>Up to 2 stops</option>
                  </select>
                </div>
              )}
            </div>

            {tripType === 'roundtrip' && (
              <div className="flex flex-col gap-1">
                <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">Max stops</label>
                <select
                  className="w-full bg-white border border-[#D9DEDC] rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F6744] focus:border-transparent transition-all text-[#1F2933]"
                  value={maxStops}
                  onChange={e => setMaxStops(Number(e.target.value) as MaxStops)}
                >
                  <option value={0}>Direct only</option>
                  <option value={1}>Up to 1 stop</option>
                  <option value={2}>Up to 2 stops</option>
                </select>
              </div>
            )}

            <button
              onClick={handleSearch}
              className="w-full bg-[#0F6744] hover:bg-[#0a4f34] text-white font-bold py-3.5 rounded-xl text-base transition-colors shadow-sm"
            >
              Search Flights
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 pt-8 pb-16 flex flex-col gap-8">
        {/* Saved / Suggested airports */}
        <SavedAirports onSelect={code => setOrigin(code)} />

        {/* Honest imagery band — decorative travel collage, no fake route links */}
        <div className="relative rounded-2xl overflow-hidden border border-[#D9DEDC]">
          <div className="absolute inset-0 grid grid-cols-4" aria-hidden="true">
            <img src="/images/beaches.jpg" alt="" className="w-full h-full object-cover" />
            <img src="/images/mountains.jpg" alt="" className="w-full h-full object-cover" />
            <img src="/images/city.jpg" alt="" className="w-full h-full object-cover" />
            <img src="/images/parks.jpg" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a4f34]/92 via-[#0F6744]/85 to-[#0F6744]/92" aria-hidden="true" />
          <div className="relative px-6 sm:px-10 py-9 sm:py-11 max-w-2xl">
            <p className="text-white font-black text-xl sm:text-2xl tracking-tight leading-tight">
              Only real Frontier schedules — no guesswork.
            </p>
            <p className="text-white/85 text-sm mt-2 leading-relaxed">
              Every result is a live scheduled Frontier flight with a real flight number and time. We never invent
              routes or prices — always confirm GoWild seat availability on flyfrontier.com.
            </p>
          </div>
        </div>

        {/* Blackout calendar preview */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-[#1F2933] text-sm font-semibold">GoWild Blackout Calendar</p>
            <a href="/blackouts" className="text-[#0F6744] text-xs font-medium hover:underline">View all</a>
          </div>
          <BlackoutCalendar selectedDate={date} onSelectDate={d => setDate(d)} />
        </div>

        {/* How it works */}
        <div className="flex flex-col gap-3">
          <h2 className="text-[#1F2933] text-lg font-black tracking-tight">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <HowStep
              n={1}
              title="Pick your airport & date"
              desc="Choose where you're starting from and when you want to fly. Add a destination, or leave it open to explore."
            />
            <HowStep
              n={2}
              title="See real scheduled flights"
              desc="We pull live scheduled Frontier flights from a flight-data API — real flight numbers and times, never mock data."
            />
            <HowStep
              n={3}
              title="Check blackouts & book"
              desc="Cross-check GoWild blackout dates, then confirm seat availability and book directly on flyfrontier.com."
            />
          </div>
        </div>

        {/* Global disclaimer */}
        <div className="bg-[#F4F6F5] border border-[#D9DEDC] rounded-xl px-4 py-3">
          <p className="text-[10px] text-[#6B7280] leading-relaxed text-center">
            GoWild Finder shows live scheduled Frontier flights from a third-party flight data API.
            A scheduled flight is not a confirmed booking and does not guarantee GoWild availability.
            Blackout dates shown are estimates only — confirm everything at flyfrontier.com before booking.
          </p>
        </div>
      </div>
    </div>
  );
}

function HowStep({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="bg-white border border-[#D9DEDC] rounded-xl p-4 flex flex-col gap-2 hover:shadow-sm transition-shadow">
      <span className="w-8 h-8 rounded-lg bg-[#E8F3EE] text-[#0F6744] font-black text-sm flex items-center justify-center">
        {n}
      </span>
      <p className="text-[#1F2933] font-semibold text-sm">{title}</p>
      <p className="text-[#6B7280] text-xs leading-relaxed">{desc}</p>
    </div>
  );
}
