'use client';
import { useState } from 'react';
import Nav from '@/components/Nav';
import BlackoutCalendar from '@/components/BlackoutCalendar';
import { getAllBlackouts, getUpcomingBlackouts, formatBlackoutDate, BLACKOUT_LAST_UPDATED, BLACKOUT_SOURCE } from '@/lib/blackoutUtils';
import { BlackoutDate } from '@/lib/types';

const PASS_FILTERS: { key: BlackoutDate['pass_type'] | 'all'; label: string }[] = [
  { key: 'all',           label: 'All' },
  { key: 'All Passes',    label: 'All Passes' },
  { key: 'GoWild All-In', label: 'GoWild All-In' },
  { key: 'GoWild Summer', label: 'GoWild Summer' },
  { key: 'GoWild Annual', label: 'GoWild Annual' },
];

export default function BlackoutsPage() {
  const [filter, setFilter] = useState<BlackoutDate['pass_type'] | 'all'>('all');
  const [selectedDate, setSelectedDate] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = getUpcomingBlackouts(today, 25);
  const filtered = filter === 'all' ? upcoming : upcoming.filter(b =>
    b.pass_type === filter || b.pass_type === 'All Passes'
  );

  const totalBlackouts = getAllBlackouts().length;

  return (
    <div className="min-h-screen bg-[#F4F6F5]">
      <Nav />

      {/* Page header */}
      <div className="bg-[#0F6744] px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-white font-black text-2xl">GoWild Blackout Calendar</h1>
          <p className="text-white/70 text-sm mt-1">
            Dates when GoWild passes may not be honored · {totalBlackouts} estimated blackout dates for 2026
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Accuracy warning */}
        <div className="bg-[#FEF3F2] border border-[#B42318]/20 rounded-xl px-4 py-3 flex gap-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#B42318] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div className="text-xs text-[#B42318] leading-relaxed">
            <span className="font-semibold">Accuracy notice:</span>{' '}
            Blackout dates shown are estimates only. This app does not infer blackout dates from holidays, federal calendars, or any other source.
            A date not shown here may still be blacked out. Always verify against Frontier&apos;s official GoWild page before booking.
          </div>
        </div>

        {/* Calendar */}
        <BlackoutCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />

        {/* Selected date info */}
        {selectedDate && (
          <div className={`bg-white border rounded-xl px-4 py-3 flex items-start gap-3 ${
            upcoming.some(b => b.date === selectedDate)
              ? 'border-[#B42318]/30'
              : 'border-[#0F6744]/30'
          }`}>
            {upcoming.some(b => b.date === selectedDate) ? (
              <>
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#B42318] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                <div>
                  <p className="text-[#B42318] font-semibold text-sm">{formatBlackoutDate(selectedDate)} is a blackout date</p>
                  <p className="text-[#B42318]/70 text-xs">
                    {upcoming.find(b => b.date === selectedDate)?.notes} · {upcoming.find(b => b.date === selectedDate)?.pass_type}
                  </p>
                </div>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#0F6744] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <div>
                  <p className="text-[#0F6744] font-semibold text-sm">{formatBlackoutDate(selectedDate)} is not in the current blackout estimate list</p>
                  <p className="text-[#6B7280] text-xs">Verify on Frontier before booking — this app may not have complete blackout data.</p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Pass filter */}
        <div className="flex flex-col gap-2">
          <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wide">Filter by pass type</p>
          <div className="flex flex-wrap gap-2">
            {PASS_FILTERS.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  filter === f.key
                    ? 'bg-[#0F6744] border-[#0F6744] text-white'
                    : 'bg-white border-[#D9DEDC] text-[#6B7280] hover:border-[#0F6744]/40 hover:text-[#0F6744]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Upcoming blackouts list */}
        <div className="flex flex-col gap-2">
          <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wide">
            Upcoming Blackout Dates ({filtered.length})
          </p>
          <div className="bg-white border border-[#D9DEDC] rounded-xl overflow-hidden">
            {filtered.length === 0 ? (
              <p className="text-[#6B7280] text-sm text-center py-8">No upcoming blackout dates matching this filter.</p>
            ) : (
              filtered.map((b, i) => (
                <div
                  key={b.id}
                  className={`flex items-start justify-between gap-3 px-4 py-3 ${i < filtered.length - 1 ? 'border-b border-[#D9DEDC]' : ''}`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[#1F2933] font-medium text-sm">{formatBlackoutDate(b.date)}</span>
                    <span className="text-[#6B7280] text-xs">{b.notes}</span>
                  </div>
                  <span className={`shrink-0 text-xs px-2 py-0.5 rounded border font-medium ${
                    b.pass_type === 'All Passes'
                      ? 'bg-[#FEF3F2] text-[#B42318] border-[#B42318]/20'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {b.pass_type}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Source card */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl px-4 py-4 flex flex-col gap-1.5">
          <p className="text-[#1F2933] text-sm font-semibold">Data Source</p>
          <p className="text-[#6B7280] text-xs">{BLACKOUT_SOURCE}</p>
          <p className="text-[#6B7280] text-xs">Last updated: <span className="font-medium text-[#1F2933]">{BLACKOUT_LAST_UPDATED}</span></p>
          <p className="text-[#B54708] text-xs font-medium mt-1">
            This app does not infer blackout dates from holidays. Only dates in this estimate list are shown.
          </p>
        </div>
      </div>
    </div>
  );
}
