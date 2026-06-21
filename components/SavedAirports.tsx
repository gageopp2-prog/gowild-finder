'use client';
import { useEffect, useState } from 'react';
import { getAirportByCode } from '@/lib/seedAirports';
import { getSavedAirports, saveAirport, removeSavedAirport, isSavedAirport } from '@/lib/storage';

export function useSavedAirports() {
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    setSaved(getSavedAirports());
  }, []);

  function toggle(code: string) {
    if (isSavedAirport(code)) {
      setSaved(removeSavedAirport(code));
    } else {
      setSaved(saveAirport(code));
    }
  }

  return { saved, toggle, isSaved: (code: string) => saved.includes(code) };
}

interface Props {
  onSelect?: (code: string) => void;
}

const SUGGESTED = ['MSP', 'DFW', 'DEN', 'LAS', 'MCO', 'PHX', 'ATL', 'AUS'];

export default function SavedAirports({ onSelect }: Props) {
  const { saved, toggle } = useSavedAirports();
  const display = saved.length > 0 ? saved : SUGGESTED;
  const isCustom = saved.length > 0;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wide">
        {isCustom ? 'Saved Airports' : 'Popular Starting Points'}
      </p>
      <div className="flex flex-wrap gap-2">
        {display.map(code => {
          const a = getAirportByCode(code);
          return (
            <button
              key={code}
              onClick={() => onSelect?.(code)}
              className="flex items-center gap-1.5 bg-white border border-[#D9DEDC] hover:border-[#0F6744] hover:bg-[#E8F3EE] rounded-lg px-3 py-1.5 transition-all group"
            >
              <span className="text-[#0F6744] font-bold text-sm font-mono group-hover:text-[#0a4f34]">{code}</span>
              {a && <span className="text-[#6B7280] text-xs hidden sm:inline">{a.city}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SaveToggleButton({ code }: { code: string }) {
  const { toggle, isSaved } = useSavedAirports();
  const saved = isSaved(code);

  return (
    <button
      onClick={() => toggle(code)}
      className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
        saved
          ? 'bg-[#E8F3EE] border-[#0F6744]/30 text-[#0F6744] hover:bg-red-50 hover:border-[#B42318]/30 hover:text-[#B42318]'
          : 'bg-white border-[#D9DEDC] text-[#6B7280] hover:border-[#0F6744]/50 hover:text-[#0F6744]'
      }`}
    >
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 18.6 6.1 21.3l1.2-6.6L2.5 9.5l6.6-.9z" />
      </svg>
      <span>{saved ? 'Saved' : 'Save airport'}</span>
    </button>
  );
}
