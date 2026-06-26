export type ConfidenceLabel =
  | 'Official Frontier Route'
  | 'Scheduled Frontier Flight'
  | 'Possible Frontier Connection'
  | 'GoWild Availability Unknown'
  | 'Needs Frontier Confirmation';

export type AvailabilityLabel =
  | 'GoWild availability must be confirmed on Frontier'
  | 'Not confirmed available for GoWild'
  | 'Blackout — GoWild may not be honored';

export type PassType = 'GoWild All-In' | 'GoWild Summer' | 'GoWild Annual' | 'All Passes';

export type MaxStops = 0 | 1 | 2;

export interface Airport {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  /** Common alternate search terms (nicknames, metro names, old codes) */
  aliases?: string[];
}

export interface FrontierRoute {
  id: string;
  origin_code: string;
  destination_code: string;
  source: string;
  confidence: ConfidenceLabel;
  active: boolean;
  first_seen: string;
  last_seen: string;
}

export interface BlackoutDate {
  id: string;
  date: string; // YYYY-MM-DD
  pass_type: PassType;
  source: string;
  year: number;
  notes: string;
}

export interface FlightSchedule {
  id: string;
  origin_code: string;
  destination_code: string;
  airline: string;
  flight_number: string;
  departure_time_local: string; // HH:MM
  arrival_time_local: string;   // HH:MM
  days_of_week: number[];       // 0=Sun, 1=Mon, ..., 6=Sat
  effective_start_date: string; // YYYY-MM-DD
  effective_end_date: string;   // YYYY-MM-DD
  duration_minutes: number;
  source: string;
  confidence: 'Sample Schedule';
}

export interface RouteLeg {
  origin: string;
  destination: string;
  schedule: FlightSchedule | null;
}

export interface RouteResult {
  path: string[];           // e.g. ['MSP', 'DEN', 'LAS']
  stops: number;            // 0=direct, 1=one-stop, 2=two-stop
  connections: string[];    // intermediate airports
  isDomestic: boolean;
  confidence: ConfidenceLabel;
  availability: AvailabilityLabel;
  isBlackout: boolean;
  legs: RouteLeg[];
  hasCompleteSchedule: boolean;
}

export interface SearchParams {
  origin: string;
  destination?: string;
  date?: string;
  maxStops: MaxStops;
}

export interface HubResult {
  code: string;
  name: string;
  city: string;
  onwardCount: number;
  topDestinations: string[];
}

export interface SearchResults {
  origin: Airport | null;
  destination?: Airport | null;
  date?: string;
  isBlackout: boolean;
  maxStops: MaxStops;
  direct: RouteResult[];
  oneStop: RouteResult[];
  twoStop: RouteResult[];
  hubs: HubResult[];
}

// Live flight data sourced from AeroDataBox — distinct from seed FlightSchedule
export interface LiveFlight {
  flightNumber: string;
  airline: string | null;
  airlineCode: string | null;   // e.g. 'F9' for Frontier
  isFrontier: boolean;
  departure: {
    airport: string;            // IATA code
    scheduledTime: string | null; // 'HH:MM' 24-hour local
    terminal: string | null;
  };
  arrival: {
    airport: string;
    scheduledTime: string | null;
  };
  source: 'AeroDataBox';
}

// Key format: "ORIG|DEST" e.g. "MSP|DEN"
export type LiveScheduleMap = Record<string, LiveFlight[]>;

export interface ScheduleDebug {
  /** Total raw departure items returned by AeroDataBox before any filtering */
  totalReturned: number;
  /** How many of those were Frontier (F9) flights */
  frontierCount: number;
}

export interface SchedulesApiResponse {
  ok: boolean;
  source: 'AeroDataBox' | 'Fallback';
  origin: string;
  date: string;
  flights: LiveFlight[];
  httpStatus: number | null;
  cached: boolean;
  error?: string;
  debug?: ScheduleDebug;
}

export interface SavedAirport {
  id: string;
  user_id: string;
  airport_code: string;
  created_at: string;
}

export interface RouteSnapshot {
  id: string;
  sync_date: string;
  route_count: number;
  added_routes: number;
  removed_routes: number;
  notes: string;
}

/**
 * An ESTIMATED 1-stop self-connection, built by pairing two separate live
 * direct Frontier legs (origin→hub, hub→destination). This is NOT a verified
 * single ticket and carries no GoWild/baggage/protection guarantee — both legs
 * must be confirmed and booked on Frontier. See lib/connectionFinder.ts.
 */
export interface Connection {
  hub: string;                  // layover airport IATA
  leg1: LiveFlight;             // origin → hub
  leg2: LiveFlight;             // hub → destination
  layoverMinutes: number;       // computed at the hub (single timezone)
  totalMinutes: number;         // origin departure → destination arrival (tz-aware)
  overnight: boolean;           // true if the layover crosses local midnight
}

export interface ConnectionsApiResponse {
  ok: boolean;
  origin: string;
  destination: string;
  date: string;
  connections: Connection[];
  /** Which scan was run: 'quick' (top candidates) or 'deep' (all reachable). */
  mode: 'quick' | 'deep';
  /** Hubs actually queried for leg 2 in this run. */
  hubsChecked: string[];
  /** Total reachable connection-airport candidates available from the database. */
  hubsTotal: number;
  cached: boolean;
  error?: string;
}
