import { FlightSchedule } from './types';

/**
 * Sample Frontier flight schedule data for route planning.
 *
 * IMPORTANT: These are sample schedules for route planning only.
 * Times are NOT guaranteed accurate and must be verified on Frontier
 * before travel. This data will be replaced by a live schedule API.
 *
 * Source: Seed Schedule Data - Replace With Flight Schedule API
 * Confidence: Sample Schedule
 */

const SRC = 'Seed Schedule Data - Replace With Flight Schedule API';

let _id = 1;
const sched = (
  origin: string,
  dest: string,
  flightNum: string,
  dep: string,
  arr: string,
  days: number[],
  durationMinutes: number,
): FlightSchedule => ({
  id: String(_id++),
  origin_code: origin,
  destination_code: dest,
  airline: 'F9',
  flight_number: `F9 ${flightNum}`,
  departure_time_local: dep,
  arrival_time_local: arr,
  days_of_week: days,
  effective_start_date: '2026-01-01',
  effective_end_date: '2026-12-31',
  duration_minutes: durationMinutes,
  source: SRC,
  confidence: 'Sample Schedule',
});

const ALL = [0, 1, 2, 3, 4, 5, 6];
const MWFS = [1, 3, 5, 6]; // Mon, Wed, Fri, Sat
const DAILY_EX_SAT = [0, 1, 2, 3, 4, 6];

export const SEED_SCHEDULES: FlightSchedule[] = [
  // MSP ↔ DEN (~2h 35m westbound, ~2h 45m eastbound)
  sched('MSP', 'DEN', '702', '6:40', '8:15', ALL, 155),
  sched('MSP', 'DEN', '704', '12:30', '14:10', ALL, 160),
  sched('DEN', 'MSP', '703', '9:00', '12:40', ALL, 160),
  sched('DEN', 'MSP', '705', '15:15', '18:55', ALL, 160),

  // MSP ↔ LAS (~4h westbound, ~3h 30m eastbound)
  sched('MSP', 'LAS', '512', '7:15', '9:15', ALL, 240),
  sched('MSP', 'LAS', '514', '14:00', '16:05', MWFS, 245),
  sched('LAS', 'MSP', '513', '10:15', '15:45', ALL, 210),
  sched('LAS', 'MSP', '515', '17:00', '22:30', MWFS, 210),

  // MSP ↔ MCO (~3h 15m southbound, ~3h 30m northbound)
  sched('MSP', 'MCO', '1204', '8:00', '14:15', ALL, 195),
  sched('MSP', 'MCO', '1206', '15:30', '21:45', MWFS, 195),
  sched('MCO', 'MSP', '1205', '15:30', '17:55', ALL, 205),
  sched('MCO', 'MSP', '1207', '22:30', '00:55', MWFS, 205),

  // MSP ↔ PHX (~4h 15m westbound, ~3h 15m eastbound)
  sched('MSP', 'PHX', '820', '6:55', '9:10', ALL, 255),
  sched('PHX', 'MSP', '821', '10:15', '15:30', ALL, 195),

  // MSP ↔ ATL (~2h 45m)
  sched('MSP', 'ATL', '960', '7:30', '12:15', ALL, 165),
  sched('MSP', 'ATL', '962', '16:45', '21:30', DAILY_EX_SAT, 165),
  sched('ATL', 'MSP', '961', '13:15', '15:00', ALL, 165),
  sched('ATL', 'MSP', '963', '22:30', '00:15', DAILY_EX_SAT, 165),

  // MSP ↔ DFW (~2h 45m)
  sched('MSP', 'DFW', '1100', '8:20', '11:05', ALL, 165),
  sched('MSP', 'DFW', '1102', '17:30', '20:15', MWFS, 165),
  sched('DFW', 'MSP', '1101', '12:10', '14:55', ALL, 165),
  sched('DFW', 'MSP', '1103', '21:15', '00:00', MWFS, 165),

  // DEN ↔ LAS (~1h 50m)
  sched('DEN', 'LAS', '310', '7:00', '7:50', ALL, 110),
  sched('DEN', 'LAS', '312', '13:30', '14:20', ALL, 110),
  sched('DEN', 'LAS', '314', '19:45', '20:35', ALL, 110),
  sched('LAS', 'DEN', '311', '8:50', '11:40', ALL, 110),
  sched('LAS', 'DEN', '313', '15:20', '18:10', ALL, 110),
  sched('LAS', 'DEN', '315', '21:35', '00:25', ALL, 110),

  // DEN ↔ SAN (~2h)
  sched('DEN', 'SAN', '420', '7:30', '8:32', ALL, 122),
  sched('DEN', 'SAN', '422', '16:00', '17:02', MWFS, 122),
  sched('SAN', 'DEN', '421', '9:30', '12:32', ALL, 122),
  sched('SAN', 'DEN', '423', '18:05', '21:07', MWFS, 122),

  // DEN ↔ PHX (~1h 35m)
  sched('DEN', 'PHX', '220', '6:30', '7:05', ALL, 95),
  sched('DEN', 'PHX', '222', '14:15', '14:50', ALL, 95),
  sched('PHX', 'DEN', '221', '8:05', '11:00', ALL, 115),
  sched('PHX', 'DEN', '223', '15:55', '18:50', ALL, 115),

  // DEN ↔ SLC (~1h 10m)
  sched('DEN', 'SLC', '150', '6:00', '6:10', ALL, 70),
  sched('DEN', 'SLC', '152', '12:30', '12:40', MWFS, 70),
  sched('SLC', 'DEN', '151', '7:10', '8:30', ALL, 80),
  sched('SLC', 'DEN', '153', '13:45', '15:05', MWFS, 80),

  // DEN ↔ SEA (~2h 30m westbound, ~2h 45m eastbound)
  sched('DEN', 'SEA', '640', '8:00', '9:30', ALL, 150),
  sched('DEN', 'SEA', '642', '18:30', '20:00', MWFS, 150),
  sched('SEA', 'DEN', '641', '10:30', '14:15', ALL, 165),
  sched('SEA', 'DEN', '643', '21:00', '00:45', MWFS, 165),

  // LAS ↔ MCO (~4h 30m eastbound, ~4h westbound)
  sched('LAS', 'MCO', '1320', '6:45', '14:15', ALL, 270),
  sched('MCO', 'LAS', '1321', '15:30', '18:30', ALL, 240),

  // ATL ↔ MCO (~1h 30m)
  sched('ATL', 'MCO', '800', '8:00', '9:30', ALL, 90),
  sched('ATL', 'MCO', '802', '16:30', '18:00', ALL, 90),
  sched('MCO', 'ATL', '801', '10:30', '12:00', ALL, 90),
  sched('MCO', 'ATL', '803', '19:00', '20:30', ALL, 90),

  // DFW ↔ DEN (~2h 30m westbound, ~2h 45m eastbound)
  sched('DFW', 'DEN', '1110', '7:00', '8:30', ALL, 150),
  sched('DFW', 'DEN', '1112', '14:30', '16:00', MWFS, 150),
  sched('DEN', 'DFW', '1111', '9:30', '13:05', ALL, 155),
  sched('DEN', 'DFW', '1113', '17:00', '20:35', MWFS, 155),

  // ATL ↔ FLL (~1h 50m)
  sched('ATL', 'FLL', '910', '9:00', '11:50', ALL, 110),
  sched('ATL', 'FLL', '912', '17:00', '19:50', MWFS, 110),
  sched('FLL', 'ATL', '911', '12:50', '14:40', ALL, 110),
  sched('FLL', 'ATL', '913', '20:50', '22:40', MWFS, 110),

  // MCO ↔ SJU (~2h 50m)
  sched('MCO', 'SJU', '1450', '8:30', '13:20', ALL, 170),
  sched('SJU', 'MCO', '1451', '14:20', '17:10', ALL, 170),

  // PHX ↔ LAS (~1h 15m)
  sched('PHX', 'LAS', '250', '7:30', '8:45', ALL, 75),
  sched('PHX', 'LAS', '252', '15:00', '16:15', MWFS, 75),
  sched('LAS', 'PHX', '251', '9:45', '11:00', ALL, 75),
  sched('LAS', 'PHX', '253', '17:15', '18:30', MWFS, 75),

  // DEN ↔ LAX (~2h 15m)
  sched('DEN', 'LAX', '550', '7:15', '8:30', ALL, 135),
  sched('LAX', 'DEN', '551', '9:30', '13:05', ALL, 155),

  // DEN ↔ MDW (~2h 10m)
  sched('DEN', 'MDW', '760', '8:45', '12:05', ALL, 140),
  sched('MDW', 'DEN', '761', '13:15', '15:25', ALL, 130),

  // MSP ↔ FLL (~3h)
  sched('MSP', 'FLL', '1300', '9:00', '15:00', ALL, 180),
  sched('FLL', 'MSP', '1301', '16:00', '19:00', ALL, 180),

  // MSP ↔ TPA (~2h 55m)
  sched('MSP', 'TPA', '1350', '10:00', '15:55', MWFS, 175),
  sched('TPA', 'MSP', '1351', '17:00', '19:55', MWFS, 175),
];

export function getScheduleForLeg(origin: string, destination: string): FlightSchedule | null {
  return (
    SEED_SCHEDULES.find(
      s => s.origin_code === origin && s.destination_code === destination
    ) ?? null
  );
}
