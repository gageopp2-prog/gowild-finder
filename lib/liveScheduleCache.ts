/**
 * SERVER-SIDE ONLY — do not import in client components.
 *
 * Module-level in-memory cache for AeroDataBox departure lists.
 * Key: "ORIG|YYYY-MM-DD"  (e.g. "MSP|2026-06-19")
 * TTL: 1 hour — schedule data is stable within a day.
 * Max entries: 100 — evicts oldest when full.
 *
 * In a serverless deployment each cold-start gets a fresh cache,
 * which is fine for now. Swap for Redis/Upstash later if needed.
 */

import { LiveFlight } from './types';

interface CacheEntry {
  flights: LiveFlight[];
  fetchedAt: number;
  expiresAt: number;
}

const TTL_MS    = 60 * 60 * 1000; // 1 hour
const MAX_SIZE  = 100;

const store = new Map<string, CacheEntry>();

export function cacheKey(origin: string, date: string): string {
  return `${origin.toUpperCase()}|${date}`;
}

export function getFromCache(origin: string, date: string): LiveFlight[] | null {
  const key   = cacheKey(origin, date);
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.flights;
}

export function setInCache(origin: string, date: string, flights: LiveFlight[]): void {
  // Evict oldest entry when at capacity
  if (store.size >= MAX_SIZE) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }
  store.set(cacheKey(origin, date), {
    flights,
    fetchedAt: Date.now(),
    expiresAt: Date.now() + TTL_MS,
  });
}

export function getCacheSize(): number {
  return store.size;
}
