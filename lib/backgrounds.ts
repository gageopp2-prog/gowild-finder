/**
 * Curated full-bleed dashboard background images.
 *
 * Local assets only — these ship with the app, so they load instantly and never
 * break after deploy (unlike hot-linked remote URLs). To add more travel imagery
 * (beaches, tropical water, daytime cities, planes/airports), drop a .jpg in
 * public/images and add one line below. The home page picks one at random on each
 * load and always renders a brand-green gradient underneath as a fallback.
 */
export const DASHBOARD_BACKGROUNDS = [
  '/images/beaches.jpg',
  '/images/city.jpg',
  '/images/hero.jpg',
  '/images/mountains.jpg',
  '/images/parks.jpg',
] as const;

/** Pick a random background. Call on the client (in an effect) to avoid SSR/CSR mismatch. */
export function pickRandomBackground(): string {
  const i = Math.floor(Math.random() * DASHBOARD_BACKGROUNDS.length);
  return DASHBOARD_BACKGROUNDS[i];
}
