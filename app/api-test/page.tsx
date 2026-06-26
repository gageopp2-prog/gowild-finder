'use client';
import { useState } from 'react';
import Nav from '@/components/Nav';
import { runAirportSelfChecks } from '@/lib/seedAirports';

// ─── Types ───────────────────────────────────────────────────────────────────

interface EndpointResult {
  name: string;
  gateway: string;
  path: string;
  httpStatus: number | null;
  label: string;
  ok: boolean;
  error: string | null;
  rawPreview: unknown;
  durationMs: number;
}

interface Summary {
  total: number;
  success: number;
  failed: number;
  query: { origin: string; destination: string; date: string };
}

interface DiscoveryResponse {
  summary: Summary;
  results: EndpointResult[];
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ result }: { result: EndpointResult }) {
  const status = result.httpStatus;
  if (result.ok) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold bg-[#E8F3EE] text-[#0F6744] border-[#0F6744]/20">
        ✓ {status}
      </span>
    );
  }
  if (status === 403) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold bg-orange-50 text-orange-700 border-orange-200">
        ✗ 403
      </span>
    );
  }
  if (status === 401) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold bg-[#FEF3F2] text-[#B42318] border-[#B42318]/20">
        ✗ 401
      </span>
    );
  }
  if (status === 404) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold bg-gray-100 text-gray-600 border-gray-200">
        – 404
      </span>
    );
  }
  if (status === null) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold bg-gray-100 text-gray-500 border-gray-200">
        timeout
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold bg-[#FEF3F2] text-[#B42318] border-[#B42318]/20">
      ✗ {status}
    </span>
  );
}

// ─── Single result row ────────────────────────────────────────────────────────

function ResultRow({ result, index }: { result: EndpointResult; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`border-b border-[#D9DEDC] last:border-0 ${result.ok ? 'bg-white' : 'bg-[#FAFAFA]'}`}>
      {/* Main row */}
      <div className="px-4 py-3 flex items-start gap-3">
        {/* Row number */}
        <span className="text-[#6B7280] text-xs font-mono w-5 shrink-0 mt-0.5">{index + 1}</span>

        {/* Status badge */}
        <div className="shrink-0 mt-0.5">
          <StatusBadge result={result} />
        </div>

        {/* Name + label */}
        <div className="flex-1 min-w-0">
          <p className="text-[#1F2933] text-xs font-semibold leading-snug">{result.name}</p>
          <p className={`text-xs mt-0.5 ${result.ok ? 'text-[#0F6744]' : 'text-[#6B7280]'}`}>{result.label}</p>
          {result.error && !result.ok && (
            <p className="text-[10px] text-[#B42318] mt-0.5 truncate" title={result.error}>{result.error}</p>
          )}
        </div>

        {/* Duration + expand */}
        <div className="shrink-0 text-right flex flex-col items-end gap-1">
          <span className="text-[10px] text-[#6B7280] font-mono">{result.durationMs}ms</span>
          <button
            onClick={() => setOpen(v => !v)}
            className="text-[10px] text-[#6B7280] hover:text-[#0F6744] transition-colors"
          >
            {open ? '▲ hide' : '▼ details'}
          </button>
        </div>
      </div>

      {/* Expanded details */}
      {open && (
        <div className="px-4 pb-3 flex flex-col gap-2 border-t border-[#D9DEDC] bg-[#F4F6F5]">
          {/* URL */}
          <div>
            <p className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wide mt-2">URL</p>
            <p className="text-[10px] font-mono text-[#1F2933] break-all">{result.path}</p>
          </div>

          {/* Raw preview */}
          <div>
            <p className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wide">Raw preview</p>
            <pre className="mt-1 bg-[#1F2933] rounded-lg p-2.5 text-[10px] text-emerald-400 font-mono overflow-auto max-h-48 whitespace-pre-wrap break-words">
              {result.rawPreview !== null && result.rawPreview !== undefined
                ? JSON.stringify(result.rawPreview, null, 2)
                : '(empty)'}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ApiTestPage() {
  const [origin, setOrigin]           = useState('MSP');
  const [destination, setDestination] = useState('DEN');
  const [date, setDate]               = useState('2026-06-19');
  const [loading, setLoading]         = useState(false);
  const [data, setData]               = useState<DiscoveryResponse | null>(null);
  const [fatalError, setFatalError]   = useState<string | null>(null);
  const [filter, setFilter]           = useState<'all' | 'success' | 'failed'>('all');

  async function runDiscovery() {
    setLoading(true);
    setData(null);
    setFatalError(null);
    try {
      const params = new URLSearchParams({ origin, destination, date });
      const resp = await fetch(`/api/aerodatabox/test?${params}`);
      const json = await resp.json();
      if (json.ok === false && json.error) {
        setFatalError(json.error);
      } else {
        setData(json as DiscoveryResponse);
      }
    } catch (err) {
      setFatalError(`Client fetch error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }

  const filtered = data?.results.filter(r =>
    filter === 'all' ? true : filter === 'success' ? r.ok : !r.ok
  ) ?? [];

  return (
    <div className="min-h-screen bg-[#F4F6F5]">
      <Nav />

      <div className="bg-[#0F6744] px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-white font-black text-2xl">AeroDataBox Endpoint Discovery</h1>
          <p className="text-white/70 text-sm mt-1">
            Tests {18} endpoints across both API gateways (RapidAPI + API.Market) to find what's available on this subscription.
            API key stays server-side.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Airport coverage self-check — verifies ORD + alias/city search */}
        <AirportSelfCheckPanel />

        {/* Data accuracy warning */}
        <div className="bg-[#FEF3F2] border border-[#B42318]/20 rounded-xl px-4 py-3 text-xs text-[#B42318] leading-relaxed font-medium">
          ⚠ Research tool only. AeroDataBox results may not match Frontier&apos;s bookable inventory. Validate all data against Frontier&apos;s booking page before using for any booking guidance.
        </div>

        {/* Security + info notice */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 leading-relaxed">
          Calls route through <code className="bg-blue-100 px-1 rounded">/api/aerodatabox/test</code> (server-side only).
          {' '}<code className="bg-blue-100 px-1 rounded">AERODATABOX_API_KEY</code> is never sent to the browser.
          URLs shown below have the key redacted. This page runs ~18 endpoint tests sequentially — expect 15–30 seconds.
        </div>

        {/* Input form */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl p-5 flex flex-col gap-4">
          <p className="text-[#1F2933] font-semibold text-sm">Test Parameters</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">Origin</label>
              <input
                type="text"
                className="bg-white border border-[#D9DEDC] rounded-lg px-3 py-2.5 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0F6744] text-[#1F2933]"
                value={origin}
                onChange={e => setOrigin(e.target.value.toUpperCase())}
                maxLength={3}
                placeholder="MSP"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">Destination</label>
              <input
                type="text"
                className="bg-white border border-[#D9DEDC] rounded-lg px-3 py-2.5 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0F6744] text-[#1F2933]"
                value={destination}
                onChange={e => setDestination(e.target.value.toUpperCase())}
                maxLength={3}
                placeholder="DEN"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[#1F2933] text-xs font-semibold uppercase tracking-wide">Date</label>
              <input
                type="date"
                className="bg-white border border-[#D9DEDC] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F6744] text-[#1F2933]"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
          </div>

          <button
            onClick={runDiscovery}
            disabled={loading}
            className="w-full bg-[#0F6744] hover:bg-[#0a4f34] disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition-colors"
          >
            {loading ? 'Running endpoint discovery… (this takes ~20s)' : 'Run Discovery'}
          </button>
        </div>

        {/* Fatal error */}
        {fatalError && (
          <div className="bg-[#FEF3F2] border border-[#B42318]/20 rounded-xl px-4 py-3">
            <p className="text-[#B42318] text-sm font-semibold">Error</p>
            <p className="text-[#B42318] text-xs mt-1">{fatalError}</p>
          </div>
        )}

        {/* Results */}
        {data && (
          <div className="flex flex-col gap-4">
            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-3">
              <SummaryCard label="Endpoints tested" value={data.summary.total} color="gray" />
              <SummaryCard label="Available ✓" value={data.summary.success} color="green" />
              <SummaryCard label="Not available" value={data.summary.failed} color="red" />
            </div>

            {/* Query info */}
            <div className="bg-white border border-[#D9DEDC] rounded-xl px-4 py-3 text-xs text-[#6B7280]">
              Tested with: <span className="font-mono font-semibold text-[#1F2933]">{data.summary.query.origin}</span>
              {' → '}<span className="font-mono font-semibold text-[#1F2933]">{data.summary.query.destination}</span>
              {' on '}<span className="font-semibold text-[#1F2933]">{data.summary.query.date}</span>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1 bg-white border border-[#D9DEDC] rounded-lg p-1">
              {(['all', 'success', 'failed'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-1 py-1.5 rounded text-xs font-semibold transition-colors capitalize ${
                    filter === f
                      ? 'bg-[#0F6744] text-white'
                      : 'text-[#6B7280] hover:text-[#1F2933]'
                  }`}
                >
                  {f === 'all' ? `All (${data.results.length})` : f === 'success' ? `Available (${data.summary.success})` : `Failed (${data.summary.failed})`}
                </button>
              ))}
            </div>

            {/* Results table */}
            <div className="bg-white border border-[#D9DEDC] rounded-xl overflow-hidden">
              {/* Header */}
              <div className="px-4 py-2 bg-[#F4F6F5] border-b border-[#D9DEDC] grid grid-cols-[1.5rem_5rem_1fr_3.5rem] gap-3">
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wide">#</span>
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wide">Status</span>
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wide">Endpoint</span>
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wide text-right">ms</span>
              </div>

              {filtered.length === 0 ? (
                <p className="text-[#6B7280] text-xs text-center py-8">No results match this filter.</p>
              ) : (
                filtered.map((r, i) => (
                  <ResultRow key={r.name} result={r} index={data.results.indexOf(r)} />
                ))
              )}
            </div>

            {/* Legend */}
            <div className="bg-white border border-[#D9DEDC] rounded-xl px-4 py-3 flex flex-col gap-1.5">
              <p className="text-[#1F2933] text-xs font-semibold">Status legend</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#6B7280]">
                <span><span className="text-[#0F6744] font-semibold">200 Available</span> — endpoint is in your plan and returned data</span>
                <span><span className="text-orange-600 font-semibold">403 Plan</span> — endpoint exists but not in current subscription</span>
                <span><span className="text-[#B42318] font-semibold">401 Auth</span> — API key rejected (check .env.local)</span>
                <span><span className="text-gray-600 font-semibold">404 Path</span> — URL path does not exist on this gateway</span>
                <span><span className="text-gray-500 font-semibold">Timeout</span> — no response within 10 seconds</span>
                <span><span className="text-amber-700 font-semibold">200 No data</span> — endpoint available but returned empty result</span>
              </div>
            </div>
          </div>
        )}

        {/* Security footer */}
        <div className="bg-white border border-[#D9DEDC] rounded-xl px-4 py-3 text-xs text-[#6B7280]">
          <span className="font-semibold text-[#1F2933]">Security:</span>{' '}
          <code className="bg-[#F4F6F5] px-1 rounded">AERODATABOX_API_KEY</code> is read only in the server-side API route.
          It is never included in client bundles or exposed in browser requests.
          URLs in the detail panels have the key value replaced with <code className="bg-[#F4F6F5] px-1 rounded">[REDACTED]</code>.
        </div>
      </div>
    </div>
  );
}

function AirportSelfCheckPanel() {
  const checks = runAirportSelfChecks();
  const allPass = checks.every(c => c.pass);
  return (
    <div className="bg-white border border-[#D9DEDC] rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[#1F2933] font-semibold text-sm">Airport coverage self-check</p>
        <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${
          allPass ? 'bg-[#E8F3EE] text-[#0F6744] border-[#0F6744]/20' : 'bg-[#FEF3F2] text-[#B42318] border-[#B42318]/20'
        }`}>
          {allPass ? 'All passing' : 'Needs attention'}
        </span>
      </div>
      <div className="flex flex-col divide-y divide-[#D9DEDC]">
        {checks.map(c => (
          <div key={c.name} className="flex items-start gap-3 py-2">
            <span className={`text-xs font-bold shrink-0 mt-0.5 ${c.pass ? 'text-[#0F6744]' : 'text-[#B42318]'}`}>
              {c.pass ? '✓' : '✗'}
            </span>
            <div className="min-w-0">
              <p className="text-[#1F2933] text-xs font-medium">{c.name}</p>
              <p className="text-[#6B7280] text-[11px] font-mono break-words">{c.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: number; color: 'green' | 'red' | 'gray' }) {
  const styles = {
    green: 'bg-[#E8F3EE] text-[#0F6744] border-[#0F6744]/20',
    red:   'bg-[#FEF3F2] text-[#B42318] border-[#B42318]/20',
    gray:  'bg-[#F4F6F5] text-[#1F2933] border-[#D9DEDC]',
  };
  return (
    <div className={`flex flex-col items-center py-3 rounded-xl border ${styles[color]}`}>
      <span className="text-2xl font-black leading-none">{value}</span>
      <span className="text-xs font-medium mt-1 opacity-80 text-center">{label}</span>
    </div>
  );
}
