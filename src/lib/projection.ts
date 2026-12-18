/**
 * Interactive map projection for The Day I Was Born.
 *
 * Visual source of truth: Alexander Gleason’s *New Standard Map of the World*
 * (1892) — a circular north-polar azimuthal equidistant disc with the North
 * Pole at the centre, continents radiating outward, and a 24-hour dial around
 * the rim. Denis’s uploaded PDF
 * (`uploads/Gleasons_flat_earth_map.pdf`) is the reference; it is **not**
 * redistributed in this repo.
 *
 * Live map: Natural Earth land (public domain) drawn with `d3-geo`
 * `geoAzimuthalEquidistant` centred on 90°N, clipped to a circular disc with
 * a Gleason-inspired hour dial. This recreates the geometry and interaction
 * (pole pin + rotate under the dial) without shipping the 1892 plate art.
 *
 * The 1892 Gleason sheet is public domain (BPL / Digital Commonwealth: no known
 * copyright restrictions). We still avoid bundling third-party scans; land comes
 * from Natural Earth.
 */
export const PROJECTION_DOC = {
  id: 'gleason-polar-azimuthal-equidistant',
  label: 'Gleason-style north-polar azimuthal equidistant',
  reason:
    'Matches Gleason’s 1892 flat circular world: North Pole at centre, parallels as concentric rings, meridians as spokes, world rotates under a fixed pole pin and hour dial.',
  assets: {
    land: 'Natural Earth via world-atlas (public domain)',
    reference:
      'Gleason’s New Standard Map of the World, 1892 (uploaded PDF — not shipped in the app)',
    cahillKeyesSvg:
      'CC0 Wikimedia Commons Blank world map Cahill-Keyes projection.svg (optional family reference)',
  },
} as const

/** North Pole in lon/lat. */
export const NORTH_POLE = { lat: 90, lng: 0 } as const
