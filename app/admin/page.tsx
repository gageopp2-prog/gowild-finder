'use client';
import { useState } from 'react';
import Nav from '@/components/Nav';
import { getAllActiveRoutes } from '@/lib/seedRoutes';
import { getAllBlackouts, BLACKOUT_LAST_UPDATED } from '@/lib/blackoutUtils';
import { SEED_AIRPORTS } from '@/lib/seedAirports';
import { SEED_SCHEDULES } from '@/lib/seedSchedules';

const LAST_ROUTE_SYNC   = '2026-01-15T08:30:00Z';
const LAST_BLACKOUT_SYNC = '2026-01-15T09:00:00Z';

interface LogEntry { date: string; type: string; status: 'success' | 'error'; detail: string }

const INITIAL_LOGS: LogEntry[] = [
  { date: '2026-01-15T09:00:00Z', type: 'Blackout Sync',  status: 'success', detail: `Loaded ${getAllBlackouts().length} blackout dates from seed file` },
  { date: '2026-01-15T08:30:00Z', type: 'Route Sync',     status: 'success', detail: `Loaded ${getAllActiveRoutes().length} active routes from seed file` },
  { date: '2026-01-15T08:00:00Z', type: 'Schedule Sync',  status: 'success', detail: `Loaded ${SEED_SCHEDULES.length} sample schedule entries from seed file` },
  { date: '2026-01-01T00:00:00Z', type: 'Initial Load',   status: 'success', detail: 'App initialized with local seed data' },
];

function fmt(iso: string) {
  return new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function AdminPage() {
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [showLogs, setShowLogs] = useState(false);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [output, setOutput] = useState('');

  const activeRoutes   = getAllActiveRoutes();
  const blackoutDates  = getAllBlackouts();

  function mockSync(type: string) {
    setSyncing(type);
    setOutput('');
    const steps = type === 'routes'
      ? [`[1/4] Connecting to route data source...`, `[2/4] Parsing route pairs...`, `[3/4] Found ${activeRoutes.length} active routes.`, `[4/4] Sync complete. (Mock — no live connection yet.)`]
      : type === 'blackouts'
      ? [`[1/4] Connecting to Frontier GoWild page...`, `[2/4] Parsing blackout date list...`, `[3/4] Found ${blackoutDates.length} blackout dates.`, `[4/4] Sync complete. (Mock — no live connection yet.)`]
      : [`[1/3] Connecting to schedule data source...`, `[2/3] Parsing schedule rows...`, `[3/3] Sync complete. (Mock — no live connection yet.)`];

    let i = 0;
    const timer = setInterval(() => {
      const line = steps[i];
      setOutput(prev => prev + (prev ? '\n' : '') + line);
      i++;
      if (i >= steps.length) {
        clearInterval(timer);
        setSyncing(null);
        setLogs(prev => [{
          date: new Date().toISOString(),
          type: type === 'routes' ? 'Route Sync' : type === 'blackouts' ? 'Blackout Sync' : 'Schedule Sync',
          status: 'success',
          detail: `Mock sync completed — ${type === 'routes' ? activeRoutes.length + ' routes' : type === 'blackouts' ? blackoutDates.length + ' blackout dates' : SEED_SCHEDULES.length + ' schedule rows'} (seed data unchanged)`,
        }, ...prev]);
      }
    }, 500);
  }

  return (
    <div className="min-h-screen bg-[#F4F6F5]">
      <Nav />

      <div className="bg-[#0F6744] px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-white font-black text-2xl">Admin / Data Sync</h1>
          <p className="text-white/70 text-sm mt-1">
            Data mode: <span className="font-semibold text-white">Local seed data</span> · Live sync not yet connected
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Mode notice */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 leading-relaxed">
          <span className="font-semibold">Current data uses local seed files.</span> Live route, schedule, and blackout sync will be added after smoke test.
          Blackout dates are explicit seed dates only — this app does not infer blackouts from holidays.
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Airports" value={SEED_AIRPORTS.length} icon="✈" />
          <StatCard label="Route Edges" value={activeRoutes.length} icon="↔" />
          <StatCard label="Schedules" value={SEED_SCHEDULES.length} icon="🕐" />
          <StatCard label="Blackout Dates" value={blackoutDates.length} icon="📅" />
        </div>

        {/* Sync info */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl p-4 flex flex-col gap-2">
          <p className="text-[#1F2933] font-semibold text-sm">Last Sync Timestamps</p>
          <div className="flex flex-col gap-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">Route data</span>
              <span className="text-[#1F2933] font-medium">{fmt(LAST_ROUTE_SYNC)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">Blackout data</span>
              <span className="text-[#1F2933] font-medium">{fmt(LAST_BLACKOUT_SYNC)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">Blackout data source updated</span>
              <span className="text-[#1F2933] font-medium">{BLACKOUT_LAST_UPDATED}</span>
            </div>
          </div>
        </div>

        {/* Sync actions */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl p-5 flex flex-col gap-3">
          <p className="text-[#1F2933] font-semibold text-sm">Sync Actions</p>
          <p className="text-[#6B7280] text-xs">These buttons simulate sync locally. No live data connection is active yet.</p>

          <div className="flex flex-col gap-2">
            <SyncButton label="Run Route Sync" desc="Refresh Frontier route data from source" loading={syncing === 'routes'} onClick={() => mockSync('routes')} />
            <SyncButton label="Run Blackout Sync" desc="Pull GoWild blackout dates from Frontier" loading={syncing === 'blackouts'} onClick={() => mockSync('blackouts')} />
            <SyncButton label="Run Schedule Sync" desc="Pull Frontier flight schedule data" loading={syncing === 'schedules'} onClick={() => mockSync('schedules')} />
            <button
              onClick={() => setShowLogs(v => !v)}
              className="w-full flex items-center justify-between px-4 py-3 bg-[#F4F6F5] hover:bg-[#E8F3EE] border border-[#D9DEDC] hover:border-[#0F6744]/30 rounded-lg text-sm text-[#6B7280] hover:text-[#0F6744] transition-colors"
            >
              <span className="font-medium">{showLogs ? 'Hide Sync Logs' : 'View Sync Logs'}</span>
              <span>{showLogs ? '▲' : '▼'}</span>
            </button>
          </div>

          {/* Output terminal */}
          {output && (
            <pre className="bg-[#1F2933] rounded-lg px-4 py-3 text-xs text-emerald-400 font-mono whitespace-pre-wrap leading-relaxed">
              {output}
            </pre>
          )}
        </div>

        {/* Logs */}
        {showLogs && (
          <div className="flex flex-col gap-2">
            <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wide">Sync Log</p>
            <div className="bg-white border border-[#D9DEDC] rounded-xl overflow-hidden">
              {logs.map((l, i) => (
                <div key={i} className={`flex items-start gap-3 px-4 py-3 text-xs ${i < logs.length - 1 ? 'border-b border-[#D9DEDC]' : ''}`}>
                  <span className={`shrink-0 px-1.5 py-0.5 rounded border text-xs font-medium ${l.status === 'success' ? 'bg-[#E8F3EE] text-[#0F6744] border-[#0F6744]/20' : 'bg-[#FEF3F2] text-[#B42318] border-[#B42318]/20'}`}>
                    {l.status}
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[#1F2933] font-medium">{l.type}</span>
                    <span className="text-[#6B7280]">{l.detail}</span>
                    <span className="text-[#D9DEDC]">{fmt(l.date)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data model reference */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl p-5 flex flex-col gap-3">
          <p className="text-[#1F2933] font-semibold text-sm">Data Architecture</p>
          <div className="text-xs text-[#6B7280] leading-relaxed flex flex-col gap-1.5">
            <p>All data currently loaded from <code className="bg-[#F4F6F5] px-1 py-0.5 rounded text-[#1F2933]">lib/seed*.ts</code> files.</p>
            <p>To connect Supabase, replace seed imports in <code className="bg-[#F4F6F5] px-1 py-0.5 rounded text-[#1F2933]">lib/routeEngine.ts</code>, <code className="bg-[#F4F6F5] px-1 py-0.5 rounded text-[#1F2933]">lib/blackoutUtils.ts</code>, and <code className="bg-[#F4F6F5] px-1 py-0.5 rounded text-[#1F2933]">lib/scheduleUtils.ts</code> with Supabase client calls.</p>
            <p className="font-medium text-[#1F2933]">Tables: <span className="font-normal text-[#6B7280]">airports · frontier_routes · blackout_dates · flight_schedules · saved_airports · search_history · route_snapshots</span></p>
          </div>
        </div>

        {/* Data accuracy footer */}
        <div className="bg-[#FEF3F2] border border-[#B42318]/20 rounded-xl px-4 py-3 text-xs text-[#B42318] leading-relaxed">
          <span className="font-semibold">Data accuracy notice:</span>{' '}
          Seed route and schedule data may not reflect current Frontier operations. GoWild seat availability is not tracked by this app.
          Blackout dates are explicit seed approximations — this app does not infer blackouts from holidays.
          All data should be verified on flyfrontier.com before booking.
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="bg-white border border-[#D9DEDC] rounded-xl p-4 flex flex-col gap-1">
      <span className="text-base">{icon}</span>
      <span className="text-[#1F2933] font-black text-2xl leading-none">{value}</span>
      <span className="text-[#6B7280] text-xs font-medium">{label}</span>
    </div>
  );
}

function SyncButton({ label, desc, loading, onClick }: { label: string; desc: string; loading: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="w-full flex items-center justify-between px-4 py-3 bg-[#F4F6F5] hover:bg-[#E8F3EE] disabled:opacity-60 border border-[#D9DEDC] hover:border-[#0F6744]/30 rounded-lg text-left transition-colors"
    >
      <div>
        <div className="text-[#1F2933] text-sm font-medium">{label}</div>
        <div className="text-[#6B7280] text-xs">{desc}</div>
      </div>
      {loading ? (
        <span className="text-[#0F6744] text-xs font-medium animate-pulse">Running…</span>
      ) : (
        <span className="text-[#0F6744] text-base">▶</span>
      )}
    </button>
  );
}
