'use client';
import { useState } from 'react';
import { getBlackoutDatesForMonth } from '@/lib/blackoutUtils';
import { BLACKOUT_LAST_UPDATED, BLACKOUT_SOURCE } from '@/lib/seedBlackouts';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

interface Props {
  onSelectDate?: (date: string) => void;
  selectedDate?: string;
}

export default function BlackoutCalendar({ onSelectDate, selectedDate }: Props) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);

  const blackouts = getBlackoutDatesForMonth(year, month);
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const todayStr = today.toISOString().slice(0, 10);

  function prev() {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
  }
  function next() {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
  }
  function ds(day: number) {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  return (
    <div className="bg-white border border-[#D9DEDC] rounded-xl p-5 flex flex-col gap-4">
      {/* Month nav */}
      <div className="flex items-center justify-between">
        <button onClick={prev} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F4F6F5] text-[#6B7280] hover:text-[#1F2933] transition-colors text-lg">‹</button>
        <h3 className="text-[#1F2933] font-semibold text-sm">{MONTHS[month - 1]} {year}</h3>
        <button onClick={next} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F4F6F5] text-[#6B7280] hover:text-[#1F2933] transition-colors text-lg">›</button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[#6B7280] text-[10px] font-semibold uppercase py-1">{d}</div>
        ))}
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = ds(day);
          const isBlackout = blackouts.has(dateStr);
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === todayStr;

          return (
            <button
              key={day}
              onClick={() => onSelectDate?.(dateStr)}
              className={`relative aspect-square flex items-center justify-center text-xs rounded-lg transition-all font-medium text-[#1F2933] ${
                isBlackout
                  ? 'bg-[#FEF3F2] text-[#B42318] hover:bg-red-100 border border-[#B42318]/20'
                  : isToday
                  ? 'border-2 border-[#0F6744] hover:bg-[#E8F3EE]'
                  : 'hover:bg-[#F4F6F5]'
              } ${isSelected ? 'ring-2 ring-[#0F6744] ring-offset-1' : ''}`}
            >
              {day}
              {isBlackout && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#B42318]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap pt-1 border-t border-[#D9DEDC]">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#FEF3F2] border border-[#B42318]/20" />
          <span className="text-[#6B7280] text-xs">Blackout date</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded border-2 border-[#0F6744]" />
          <span className="text-[#6B7280] text-xs">Today</span>
        </div>
        {selectedDate && (
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-[#0F6744] ring-2 ring-[#0F6744] ring-offset-1" />
            <span className="text-[#6B7280] text-xs">Selected</span>
          </div>
        )}
      </div>

      {/* Source */}
      <div className="border-t border-[#D9DEDC] pt-2 flex flex-col gap-0.5">
        <p className="text-[10px] text-[#6B7280]">Last updated: <span className="font-medium">{BLACKOUT_LAST_UPDATED}</span></p>
        <p className="text-[10px] text-[#6B7280]">{BLACKOUT_SOURCE}</p>
        <p className="text-[10px] text-[#B54708] font-medium mt-0.5">This app does not infer blackout dates from holidays.</p>
      </div>
    </div>
  );
}
