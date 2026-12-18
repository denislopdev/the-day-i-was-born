# Map assets

## Visual source of truth

Denis’s reference: **Gleason’s New Standard Map of the World** (Alexander Gleason, 1892) — circular north-polar azimuthal equidistant disc with the North Pole at the centre and a 24-hour dial on the rim.

The uploaded PDF (`Gleasons_flat_earth_map.pdf`) is **not** copied into `public/` or the GitHub Pages build. The live map recreates that geometry with open data.

## Interactive basemap (shipped)

- **Projection:** north-polar azimuthal equidistant (`d3-geo`), North Pole at disc centre; rotate/zoom around the pole pin under a fixed hour dial.
- **Land:** [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas) (`land-110m.json`) — public domain.
- **Dial / chrome:** original SVG inspired by Gleason’s layout (hour marks, ice-rim cue) — not a scan of the 1892 plate.

## Rights note

- Gleason 1892: public domain for the original work (Boston Public Library / Digital Commonwealth: “No known copyright restrictions”).
- We still do **not** redistribute the uploaded PDF or a third-party scan as an app asset.
- Optional: `cahill-keyes-blank.svg` — CC0 Wikimedia Commons (Cahill–Keyes family reference), unused by the live Gleason-style camera.
