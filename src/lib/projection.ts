/**
 * Interactive map projection choice for The Day I Was Born.
 *
 * Glixon / Cahill–Keyes “butterfly” is the product vision. A CC0 Cahill–Keyes
 * blank world SVG (Wikimedia Commons, Justinkunimune) ships at
 * `public/maps/cahill-keyes-blank.svg` for reference and future polyhedral work.
 *
 * The live camera uses **north-polar azimuthal equidistant** (d3-geo) so the
 * North Pole can stay pinned top-center while the world rotates under it like a
 * clock face and zoom scales around that pin — Denis’s interaction model.
 * Land outlines come from Natural Earth via world-atlas (public domain).
 */
export const PROJECTION_DOC = {
  id: 'polar-azimuthal-equidistant',
  label: 'North-polar azimuthal equidistant',
  reason:
    'Pins the North Pole for clock-face rotate/zoom; closest correctly licensed interactive stand-in for Glixon while a full Cahill–Keyes JS projection is not wired.',
  assets: {
    land: 'Natural Earth via world-atlas (public domain)',
    cahillKeyesSvg: 'CC0 Wikimedia Commons Blank world map Cahill-Keyes projection.svg',
  },
} as const

/** North Pole in lon/lat. */
export const NORTH_POLE = { lat: 90, lng: 0 } as const
