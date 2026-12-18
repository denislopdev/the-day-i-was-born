# Map assets

## Interactive basemap

- **Projection:** north-polar azimuthal equidistant (`d3-geo`), North Pole pinned top-center for clock-face rotate/zoom (Glixon-style camera).
- **Land:** [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas) (`land-110m.json`) — public domain.

## Cahill–Keyes reference SVG

- `cahill-keyes-blank.svg` — [Blank world map Cahill-Keyes projection.svg](https://commons.wikimedia.org/wiki/File:Blank_world_map_Cahill-Keyes_projection.svg) by Justinkunimune, **CC0 1.0**.
- Kept as the correctly licensed Glixon / Cahill–Keyes family reference. Full interactive polyhedral projection is not wired yet; the polar azimuthal camera implements Denis’s “pole pinned, world spins under it” interaction.
