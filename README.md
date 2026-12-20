# The Day I Was Born

What was happening in the world on the day you arrived?

**Live:** https://denislopdev.github.io/the-day-i-was-born/

## Experience

- Minimal homepage: date, optional birthplace, **Take Me Back**.
- Exact selected day, month, and year only in the main historical story. Other years never mix in.
- Optional birthplace ranks events by verified distance. Geography stays invisible — there is no map.
- Weather, charts, films, moon, and year-level context appear only when a reliable source returns data.

## Stack

- React + TypeScript + Vite (`base`: `/the-day-i-was-born/`)
- History: Wikimedia On This Day, Wikipedia month chronicles, Wikidata, Wikipedia year context, Library of Congress (CORS soft-fail), offline JSON, Action API fallback
- Birthplace autocomplete: local GeoNames cities15000 extract (no live Nominatim autocomplete)
- Weather: Open-Meteo historical archive when a birthplace is given
- Charts: Wikipedia’s sourced Billboard Hot 100 number-one lists, labeled as United States
- Films: Wikidata publication dates when available
- Local-only preferences (theme, favorites, last date, birth place) — never sent to analytics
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
2. GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Environment `github-pages` must allow the branch you push.
4. Live URL: `https://denislopdev.github.io/the-day-i-was-born/`

### Optional donation link

Set `donationUrl` in `src/config/site.ts` to a real URL you control. Leave it empty to hide the link.

## Privacy

Birth dates, birth place, and favorites stay in `localStorage` on the visitor’s device.

## License notes

Historical text and images come from upstream providers (Wikimedia / Wikipedia / Wikidata / Library of Congress) under their respective licenses. City autocomplete uses GeoNames (CC BY 4.0).
