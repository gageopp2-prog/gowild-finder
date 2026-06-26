import { Airport } from './types';

export const SEED_AIRPORTS: Airport[] = [
  { id: '1',  code: 'MSP', name: 'Minneapolis–Saint Paul International', city: 'Minneapolis', state: 'MN', country: 'US', latitude: 44.8820, longitude: -93.2218, timezone: 'America/Chicago' },
  { id: '2',  code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas', state: 'TX', country: 'US', latitude: 32.8998, longitude: -97.0403, timezone: 'America/Chicago' },
  { id: '3',  code: 'DEN', name: 'Denver International', city: 'Denver', state: 'CO', country: 'US', latitude: 39.8561, longitude: -104.6737, timezone: 'America/Denver' },
  { id: '4',  code: 'LAS', name: 'Harry Reid International', city: 'Las Vegas', state: 'NV', country: 'US', latitude: 36.0840, longitude: -115.1537, timezone: 'America/Los_Angeles' },
  { id: '5',  code: 'MCO', name: 'Orlando International', city: 'Orlando', state: 'FL', country: 'US', latitude: 28.4294, longitude: -81.3089, timezone: 'America/New_York' },
  { id: '6',  code: 'ATL', name: 'Hartsfield–Jackson Atlanta International', city: 'Atlanta', state: 'GA', country: 'US', latitude: 33.6407, longitude: -84.4277, timezone: 'America/New_York' },
  { id: '7',  code: 'PHX', name: 'Phoenix Sky Harbor International', city: 'Phoenix', state: 'AZ', country: 'US', latitude: 33.4373, longitude: -112.0078, timezone: 'America/Phoenix' },
  { id: '8',  code: 'AUS', name: 'Austin-Bergstrom International', city: 'Austin', state: 'TX', country: 'US', latitude: 30.1975, longitude: -97.6664, timezone: 'America/Chicago' },
  { id: '9',  code: 'SAN', name: 'San Diego International', city: 'San Diego', state: 'CA', country: 'US', latitude: 32.7338, longitude: -117.1933, timezone: 'America/Los_Angeles' },
  { id: '10', code: 'MDW', name: 'Chicago Midway International', city: 'Chicago', state: 'IL', country: 'US', latitude: 41.7868, longitude: -87.7522, timezone: 'America/Chicago', aliases: ['Midway'] },
  { id: '11', code: 'TPA', name: 'Tampa International', city: 'Tampa', state: 'FL', country: 'US', latitude: 27.9755, longitude: -82.5332, timezone: 'America/New_York' },
  { id: '12', code: 'RSW', name: 'Southwest Florida International', city: 'Fort Myers', state: 'FL', country: 'US', latitude: 26.5362, longitude: -81.7552, timezone: 'America/New_York' },
  { id: '13', code: 'FLL', name: 'Fort Lauderdale–Hollywood International', city: 'Fort Lauderdale', state: 'FL', country: 'US', latitude: 26.0726, longitude: -80.1527, timezone: 'America/New_York' },
  { id: '14', code: 'MIA', name: 'Miami International', city: 'Miami', state: 'FL', country: 'US', latitude: 25.7959, longitude: -80.2870, timezone: 'America/New_York' },
  { id: '15', code: 'PBI', name: 'Palm Beach International', city: 'West Palm Beach', state: 'FL', country: 'US', latitude: 26.6832, longitude: -80.0956, timezone: 'America/New_York' },
  { id: '16', code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', state: 'CA', country: 'US', latitude: 33.9425, longitude: -118.4081, timezone: 'America/Los_Angeles' },
  { id: '17', code: 'SFO', name: 'San Francisco International', city: 'San Francisco', state: 'CA', country: 'US', latitude: 37.6213, longitude: -122.3790, timezone: 'America/Los_Angeles' },
  { id: '18', code: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle', state: 'WA', country: 'US', latitude: 47.4502, longitude: -122.3088, timezone: 'America/Los_Angeles' },
  { id: '19', code: 'SLC', name: 'Salt Lake City International', city: 'Salt Lake City', state: 'UT', country: 'US', latitude: 40.7884, longitude: -111.9778, timezone: 'America/Denver' },
  { id: '20', code: 'BNA', name: 'Nashville International', city: 'Nashville', state: 'TN', country: 'US', latitude: 36.1245, longitude: -86.6782, timezone: 'America/Chicago' },
  { id: '21', code: 'CLT', name: 'Charlotte Douglas International', city: 'Charlotte', state: 'NC', country: 'US', latitude: 35.2140, longitude: -80.9431, timezone: 'America/New_York' },
  { id: '22', code: 'RDU', name: 'Raleigh-Durham International', city: 'Raleigh', state: 'NC', country: 'US', latitude: 35.8776, longitude: -78.7875, timezone: 'America/New_York' },
  { id: '23', code: 'BOS', name: 'Logan International', city: 'Boston', state: 'MA', country: 'US', latitude: 42.3656, longitude: -71.0096, timezone: 'America/New_York' },
  { id: '24', code: 'LGA', name: 'LaGuardia Airport', city: 'New York', state: 'NY', country: 'US', latitude: 40.7772, longitude: -73.8726, timezone: 'America/New_York' },
  { id: '25', code: 'PHL', name: 'Philadelphia International', city: 'Philadelphia', state: 'PA', country: 'US', latitude: 39.8744, longitude: -75.2424, timezone: 'America/New_York' },
  { id: '26', code: 'BWI', name: 'Baltimore/Washington International', city: 'Baltimore', state: 'MD', country: 'US', latitude: 39.1754, longitude: -76.6683, timezone: 'America/New_York' },
  { id: '27', code: 'CLE', name: 'Cleveland Hopkins International', city: 'Cleveland', state: 'OH', country: 'US', latitude: 41.4117, longitude: -81.8498, timezone: 'America/New_York' },
  { id: '28', code: 'CVG', name: 'Cincinnati/Northern Kentucky International', city: 'Cincinnati', state: 'OH', country: 'US', latitude: 39.0489, longitude: -84.6678, timezone: 'America/New_York' },
  { id: '29', code: 'IND', name: 'Indianapolis International', city: 'Indianapolis', state: 'IN', country: 'US', latitude: 39.7173, longitude: -86.2944, timezone: 'America/Indiana/Indianapolis' },
  { id: '30', code: 'STL', name: 'St. Louis Lambert International', city: 'St. Louis', state: 'MO', country: 'US', latitude: 38.7487, longitude: -90.3700, timezone: 'America/Chicago' },
  { id: '31', code: 'MCI', name: 'Kansas City International', city: 'Kansas City', state: 'MO', country: 'US', latitude: 39.2976, longitude: -94.7139, timezone: 'America/Chicago' },
  { id: '32', code: 'OMA', name: 'Eppley Airfield', city: 'Omaha', state: 'NE', country: 'US', latitude: 41.3032, longitude: -95.8941, timezone: 'America/Chicago' },
  { id: '33', code: 'MKE', name: 'Milwaukee Mitchell International', city: 'Milwaukee', state: 'WI', country: 'US', latitude: 42.9472, longitude: -87.8966, timezone: 'America/Chicago' },
  { id: '34', code: 'CUN', name: 'Cancún International', city: 'Cancún', state: 'QR', country: 'MX', latitude: 21.0365, longitude: -86.8771, timezone: 'America/Cancun' },
  { id: '35', code: 'PUJ', name: 'Punta Cana International', city: 'Punta Cana', state: '', country: 'DO', latitude: 18.5674, longitude: -68.3634, timezone: 'America/Santo_Domingo' },
  { id: '36', code: 'SJU', name: 'Luis Muñoz Marín International', city: 'San Juan', state: 'PR', country: 'US', latitude: 18.4394, longitude: -66.0018, timezone: 'America/Puerto_Rico' },
  { id: '37', code: 'GDL', name: 'Miguel Hidalgo y Costilla Guadalajara International', city: 'Guadalajara', state: 'JAL', country: 'MX', latitude: 20.5218, longitude: -103.3108, timezone: 'America/Mexico_City' },
  { id: '38', code: 'SJO', name: 'Juan Santamaría International', city: 'San José', state: '', country: 'CR', latitude: 9.9939, longitude: -84.2088, timezone: 'America/Costa_Rica' },
  { id: '39', code: 'OAK', name: 'Oakland International', city: 'Oakland', state: 'CA', country: 'US', latitude: 37.7213, longitude: -122.2208, timezone: 'America/Los_Angeles' },
  { id: '40', code: 'SNA', name: 'John Wayne Airport', city: 'Santa Ana', state: 'CA', country: 'US', latitude: 33.6757, longitude: -117.8682, timezone: 'America/Los_Angeles', aliases: ['Orange County'] },
  { id: '41', code: 'ORD', name: "Chicago O'Hare International", city: 'Chicago', state: 'IL', country: 'US', latitude: 41.9742, longitude: -87.9073, timezone: 'America/Chicago', aliases: ["O'Hare", 'Ohare'] },
];

export function getAirportByCode(code: string): Airport | undefined {
  return SEED_AIRPORTS.find(a => a.code === code.toUpperCase());
}

/**
 * Search airports by IATA code, city, airport name, state, or alias.
 *
 * Results are RANKED so the most relevant match surfaces first:
 *   0 exact code            (ORD → ORD)
 *   1 code prefix           (OR  → ORD)
 *   2 city starts-with      (Chic → Chicago: ORD, MDW)
 *   3 alias match           (O'Hare → ORD)
 *   4 name / city contains  (substring anywhere)
 *   5 state match
 * Ties keep alphabetical code order. Substring behaviour is preserved so
 * existing queries still match — only ordering and alias coverage changed.
 */
export function searchAirports(query: string): Airport[] {
  const q = query.toUpperCase().trim();
  if (!q) return [];

  const scored: { airport: Airport; rank: number }[] = [];

  for (const a of SEED_AIRPORTS) {
    const code = a.code.toUpperCase();
    const city = a.city.toUpperCase();
    const name = a.name.toUpperCase();
    const state = a.state.toUpperCase();
    const aliases = (a.aliases ?? []).map(s => s.toUpperCase());

    let rank: number | null = null;
    if (code === q) rank = 0;
    else if (code.startsWith(q)) rank = 1;
    else if (city.startsWith(q)) rank = 2;
    else if (aliases.some(al => al.includes(q))) rank = 3;
    else if (name.includes(q) || city.includes(q)) rank = 4;
    else if (state === q) rank = 5;

    if (rank !== null) scored.push({ airport: a, rank });
  }

  scored.sort((a, b) => a.rank - b.rank || a.airport.code.localeCompare(b.airport.code));
  return scored.slice(0, 8).map(s => s.airport);
}

export interface AirportSelfCheck {
  name: string;
  pass: boolean;
  detail: string;
}

/**
 * Lightweight, dependency-free data integrity checks. Surfaced on /api-test so
 * regressions (e.g. ORD going missing again, or a duplicate code) are visible.
 * These assert real behaviour against the live helpers above.
 */
export function runAirportSelfChecks(): AirportSelfCheck[] {
  const checks: AirportSelfCheck[] = [];

  const ord = getAirportByCode('ORD');
  checks.push({
    name: 'ORD resolves',
    pass: !!ord && ord.city === 'Chicago',
    detail: ord ? `${ord.code} — ${ord.name}` : 'getAirportByCode("ORD") returned undefined',
  });

  const chicago = searchAirports('Chicago').map(a => a.code);
  checks.push({
    name: 'Chicago search returns ORD + MDW',
    pass: chicago.includes('ORD') && chicago.includes('MDW'),
    detail: `searchAirports("Chicago") → [${chicago.join(', ')}]`,
  });

  const ohare = searchAirports("O'Hare").map(a => a.code);
  checks.push({
    name: 'Alias search ("O\'Hare") finds ORD',
    pass: ohare.includes('ORD'),
    detail: `searchAirports("O'Hare") → [${ohare.join(', ') || '∅'}]`,
  });

  const codes = SEED_AIRPORTS.map(a => a.code);
  const dupes = codes.filter((c, i) => codes.indexOf(c) !== i);
  checks.push({
    name: 'No duplicate airport codes',
    pass: dupes.length === 0,
    detail: dupes.length ? `Duplicates: ${[...new Set(dupes)].join(', ')}` : `${codes.length} unique codes`,
  });

  return checks;
}
