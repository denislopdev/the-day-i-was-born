# The Day I Was Born

Discover what happened in the world on the day you arrived.

**Live (intended):** https://denislopdev.github.io/the-day-i-was-born/

## Stack

- React + TypeScript + Vite (`base`: `/the-day-i-was-born/`)
- Modular history providers: Wikimedia On This Day, Wikipedia Action API fallback, Library of Congress, offline JSON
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

1. Create (or use) the public repo `DenisLopDev/the-day-i-was-born`.
2. Push this project to that repo’s `main` branch.
3. In **Settings → Pages**, set Source to **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds, tests, and publishes `dist/`.
5. Site URL: `https://denislopdev.github.io/the-day-i-was-born/`

### Optional: donation link

Set `donationUrl` in `src/config/site.ts` to a real URL you control. Leave it empty to keep the footer honest (“Donation link not configured.”).

## Privacy

Birth dates and favorites stay in `localStorage` on the visitor’s device. Share cards default to year-only (full date opt-in).

## License notes

Historical text and images come from upstream providers (Wikimedia / Library of Congress) under their respective licenses. This app does not claim ownership of those materials.
