# The Day I Was Born

Discover what happened in the world on the day you arrived — on a **single-screen, pole-pinned map**.

**Live (intended):** https://denislopdev.github.io/the-day-i-was-born/

## Experience

- Circular **Gleason-style** disc: **North Pole at the centre**, continents radiating out, 24-hour dial on the rim, needle pin at the pole.
- Drag around the pin (or use buttons) to **rotate** the world; wheel / buttons **zoom** around the same centre (no free pan off the pole).
- Birth **date** + **place** (search or map pick). Events for that exact day plot with **distance** from your birth place.
- Tap a marker for an attributed card (source, precision, place honesty).
- **Exact year first:** other years stay opt-in via “Include same day in other years.”

### Projection note

Visual source of truth: Gleason’s 1892 *New Standard Map of the World* (Denis’s reference PDF — **not** shipped in the app). Live map recreates that geometry with **north-polar azimuthal equidistant** + Natural Earth land (public domain) and an original hour-dial SVG. See `public/maps/ATTRIBUTION.md`.

## Stack

- React + TypeScript + Vite (`base`: `/the-day-i-was-born/`)
- Modular history providers: Wikimedia On This Day, Wikipedia month chronicles, Wikidata, Wikipedia year context, Library of Congress, offline JSON (+ Action API fallback)
- Map: `d3-geo` + world-atlas; place geocoding via local gazetteer + OpenStreetMap Nominatim
- Local-only preferences (theme, favorites, last date, birth place) — never sent to an analytics backend
- GitHub Actions → GitHub Pages

## Develop

```bash
npm install
npm run offline:data
npm run dev
```

## Test & build

```bash
npm test
npm run build
npm run preview
```

## Deploy to GitHub Pages

Canonical repo: https://github.com/denislopdev/the-day-i-was-born

1. Push `main` or `feature/the-day-i-was-born` (see `.github/workflows/deploy.yml`).
2. **Required once:** GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Deployment branches:** Environments → `github-pages` must allow the branch you push.
4. Live URL: `https://denislopdev.github.io/the-day-i-was-born/`

### Optional: donation link

Set `donationUrl` in `src/config/site.ts` to a real URL you control. Leave it empty to keep the footer honest (“Donation link not configured.”).

## Privacy

Birth dates, birth place, and favorites stay in `localStorage` on the visitor’s device.

## License notes

Historical text and images come from upstream providers (Wikimedia / Library of Congress) under their respective licenses. Map land from Natural Earth (public domain). Cahill–Keyes reference SVG is CC0 (Wikimedia Commons).
