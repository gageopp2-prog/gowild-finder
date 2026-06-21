/**
 * Normalize a flight number into a clean "<carrier> <digits>" form (e.g. "F9 2550").
 *
 * The schedule API can emit the value in several shapes, and a naive
 * letters-vs-digits split breaks on carrier codes that contain a digit (F9, B6).
 * We strip the KNOWN carrier code as a string prefix instead. Handles:
 *   "F9 2550"             -> "F9 2550"
 *   "F92550"              -> "F9 2550"
 *   "F 92550" (mis-split) -> "F9 2550"   (the leading "9" belongs to the carrier)
 *   "2550" + carrier "F9" -> "F9 2550"
 *   "319"  + carrier "F9" -> "F9 319"
 *
 * Returns null only when there is no usable numeric flight number, so callers can
 * show "Flight number unavailable" — but never for a value that can be normalized.
 * Idempotent: re-running on an already-clean value yields the same result.
 */
export function normalizeFrontierFlightNumber(
  rawNumber: string | null | undefined,
  carrierCode?: string | null,
): string | null {
  // Default to Frontier (F9) — this app's schedule feed is Frontier-only.
  const carrier = (carrierCode ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'F9';
  const compact = (rawNumber ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  let digits: string;
  if (compact.startsWith(carrier)) {
    digits = compact.slice(carrier.length);  // strip the known carrier prefix
  } else if (/^[A-Z]/.test(compact)) {
    digits = compact.replace(/^[A-Z]+/, ''); // strip a stray alpha-only prefix
  } else {
    digits = compact;                        // already just the number
  }

  digits = digits.replace(/\D/g, '');        // keep only the numeric flight number
  if (!digits) return null;
  return `${carrier} ${digits}`;
}
