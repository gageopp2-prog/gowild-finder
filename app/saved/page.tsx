'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import AirportSearch from '@/components/AirportSearch';
import { getAirportByCode } from '@/lib/seedAirports';
import { getAllActiveRoutes } from '@/lib/seedRoutes';
import { getSavedAirports, saveAirport, removeSavedAirport } from '@/lib/storage';

const SUGGESTED = ['MSP', 'DFW', 'DEN', 'LAS', 'MCO', 'PHX', 'ATL', 'AUS'];

export default function SavedPage() {
  const router = useRouter();
  const [saved, setSaved] = useState<string[]>([]);
  const [addCode, setAddCode] = useState('');
  const [addError, setAddError] = useState('');
  const routes = getAllActiveRoutes();

  useEffect(() => {
    setSaved(getSavedAirports());
  }, []);

  function remove(code: string) {
    setSaved(removeSavedAirport(code));
  }

  function add() {
    const code = addCode.trim().toUpperCase();
    if (!code) { setAddError('Enter an airport code.'); return; }
    if (!getAirportByCode(code)) { setAddError(`"${code}" not found in our airport database.`); return; }
    if (saved.includes(code)) { setAddError(`${code} is already saved.`); return; }
    setSaved(saveAirport(code));
    setAddCode('');
    setAddError('');
  }

  function searchFrom(code: string) {
    router.push(`/results?origin=${code}&maxStops=2`);
  }

  function addSuggested(code: string) {
    if (!saved.includes(code)) setSaved(saveAirport(code));
  }

  return (
    <div className="min-h-screen bg-[#F4F6F5]">
      <Nav />

      <div className="bg-[#0F6744] px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-white font-black text-2xl">Saved Airports</h1>
          <p className="text-white/70 text-sm mt-1">Quick-access airports for route searches. Stored locally on this device.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Add airport */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl p-5 flex flex-col gap-3">
          <p className="text-[#1F2933] font-semibold text-sm">Add Airport</p>
          <div className="flex gap-2">
            <div className="flex-1">
              <AirportSearch
                value={addCode}
                onChange={v => { setAddCode(v); setAddError(''); }}
                placeholder="Airport code or city"
                error={addError}
              />
            </div>
            <button
              onClick={add}
              className="bg-[#0F6744] hover:bg-[#0a4f34] text-white font-semibold px-4 py-3 rounded-lg text-sm transition-colors shrink-0 self-start"
            >
              Add
            </button>
          </div>
        </div>

        {/* Saved airports */}
        {saved.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wide">Your Saved Airports ({saved.length})</p>
            <div className="flex flex-col gap-2">
              {saved.map(code => {
                const airport = getAirportByCode(code);
                const directCount = routes.filter(r => r.origin_code === code).length;
                return (
                  <div key={code} className="bg-white border border-[#D9DEDC] rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="bg-[#E8F3EE] text-[#0F6744] font-black text-base px-3 py-1.5 rounded font-mono shrink-0">
                        {code}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[#1F2933] font-semibold text-sm truncate">
                          {airport?.city ?? code}{airport?.state ? `, ${airport.state}` : ''}
                        </div>
                        <div className="text-[#6B7280] text-xs truncate">{airport?.name}</div>
                        <div className="text-[#6B7280] text-xs">{directCount} possible direct Frontier routes</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => searchFrom(code)}
                        className="bg-[#0F6744] hover:bg-[#0a4f34] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Search
                      </button>
                      <button
                        onClick={() => remove(code)}
                        className="text-[#6B7280] hover:text-[#B42318] text-xs px-2 py-1.5 rounded-lg border border-[#D9DEDC] hover:border-[#B42318]/30 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#D9DEDC] rounded-xl px-6 py-10 text-center flex flex-col gap-2">
            <p className="text-[#1F2933] font-medium text-sm">No saved airports yet.</p>
            <p className="text-[#6B7280] text-xs">Add airports above, or try saving from a search results page.</p>
          </div>
        )}

        {/* Suggested */}
        <div className="flex flex-col gap-2">
          <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wide">Suggested Airports</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED.map(code => {
              const a = getAirportByCode(code);
              const alreadySaved = saved.includes(code);
              return (
                <div key={code} className="flex items-center gap-1 bg-white border border-[#D9DEDC] rounded-lg overflow-hidden">
                  <button
                    onClick={() => searchFrom(code)}
                    className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-[#F4F6F5] transition-colors"
                  >
                    <span className="text-[#0F6744] font-bold text-sm font-mono">{code}</span>
                    {a && <span className="text-[#6B7280] text-xs hidden sm:inline">{a.city}</span>}
                  </button>
                  {!alreadySaved && (
                    <button
                      onClick={() => addSuggested(code)}
                      className="px-2 py-1.5 text-[#6B7280] hover:text-[#0F6744] hover:bg-[#E8F3EE] border-l border-[#D9DEDC] transition-colors text-xs"
                      title="Save"
                    >
                      +
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
