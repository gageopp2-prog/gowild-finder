'use client';
import { useState, useRef, useEffect } from 'react';
import { Airport } from '@/lib/types';
import { searchAirports, getAirportByCode } from '@/lib/seedAirports';

interface Props {
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  error?: string;
}

export default function AirportSearch({ value, onChange, placeholder = 'Airport code or city', label, required, error }: Props) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<Airport[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Sync when parent changes value externally
  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    if (query.length < 1) { setResults([]); return; }
    setResults(searchAirports(query));
  }, [query]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function select(airport: Airport) {
    setQuery(airport.code);
    onChange(airport.code);
    setResults([]);
    setOpen(false);
  }

  const trimmed = query.trim().toUpperCase();
  const recognized = trimmed.length === 3 ? getAirportByCode(trimmed) : null;
  // A full 3-letter code that resolves to nothing is an invalid entry.
  const showInvalid = !recognized && trimmed.length === 3 && !open;
  const region = recognized ? (recognized.state || recognized.country) : '';

  return (
    <div className="flex flex-col gap-1.5" ref={ref}>
      {label && (
        <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">
          {label}{required && <span className="text-[#B42318] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type="text"
          className={`w-full bg-white border rounded-lg px-4 py-3 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0F6744] focus:border-transparent transition-all placeholder-[#6B7280] text-[#1F2933] ${
            error ? 'border-[#B42318] bg-[#FEF3F2]' : 'border-[#D9DEDC]'
          }`}
          placeholder={placeholder}
          value={query}
          onChange={e => {
            const v = e.target.value.toUpperCase();
            setQuery(v);
            onChange(v);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          maxLength={30}
          autoComplete="off"
          spellCheck={false}
        />
        {recognized && !open && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <span className="text-[10px] text-[#0F6744] font-medium bg-[#E8F3EE] px-1.5 py-0.5 rounded">
              {recognized.city}
            </span>
          </div>
        )}
        {open && results.length > 0 && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-[#D9DEDC] rounded-xl shadow-lg overflow-hidden">
            {results.map(a => (
              <button
                key={a.code}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#F4F6F5] text-left transition-colors border-b border-[#D9DEDC] last:border-0"
                onMouseDown={() => select(a)}
              >
                <span className="bg-[#E8F3EE] text-[#0F6744] font-bold text-sm px-2 py-0.5 rounded font-mono min-w-[3rem] text-center">
                  {a.code}
                </span>
                <div>
                  <div className="text-[#1F2933] text-sm font-medium">{a.city}{a.state ? `, ${a.state}` : ''}</div>
                  <div className="text-[#6B7280] text-xs">{a.name}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-[#B42318] text-xs">{error}</p>}

      {/* Airport confirmation row — shown for any input that resolves to a valid code */}
      {!error && recognized && (
        <div className="flex items-center gap-2 rounded-lg bg-[#E8F3EE] border border-[#0F6744]/15 px-3 py-2 text-xs text-[#0F6744]">
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.1 3.1 6.8-6.8a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
          </svg>
          <span>
            <span className="font-bold font-mono">{recognized.code}</span> · {recognized.name} · {recognized.city}{region ? `, ${region}` : ''}
          </span>
        </div>
      )}

      {/* Invalid code message */}
      {!error && showInvalid && (
        <p className="text-[#B54708] text-xs">
          &ldquo;{trimmed}&rdquo; isn&apos;t a recognized airport code. Check the code and try again.
        </p>
      )}
    </div>
  );
}
