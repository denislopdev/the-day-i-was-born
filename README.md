# The Day I Was Born

Discover what happened in the world on the day you arrived.

**Live (intended):** https://denislopdev.github.io/the-day-i-was-born/

## Stack

- React + TypeScript + Vite (`base`: `/the-day-i-was-born/`)
- Modular history providers: Wikimedia On This Day, Wikipedia month chronicles, Wikidata, Wikipedia year context, Library of Congress, offline JSON (+ Action API fallback)
- **Exact year first:** the edition defaults to the selected year only — exact calendar-day facts first, then clearly labeled same-year / same-month context when the exact day is thin. Same month/day in other years is opt-in via “Include same day in other years.”
- Local-only preferences (theme, favorites, last date) — birth dates are never sent to an analytics backend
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

1. Push `main` (this repo already includes `.github/workflows/deploy.yml`).
2. **Required once:** GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Deployment branches:** Settings → Environments → `github-pages` → Deployment branches must include `main`
   (or choose “All branches”). If only a feature branch is listed, `main` deploys are rejected.
4. Live URL: `https://denislopdev.github.io/the-day-i-was-born/`

### Optional: donation link

Set `donationUrl` in `src/config/site.ts` to a real URL you control. Leave it empty to keep the footer honest (“Donation link not configured.”).

## Privacy

Birth dates and favorites stay in `localStorage` on the visitor’s device. Share cards default to year-only (full date opt-in).

## License notes

Historical text and images come from upstream providers (Wikimedia / Library of Congress) under their respective licenses. This app does not claim ownership of those materials.
