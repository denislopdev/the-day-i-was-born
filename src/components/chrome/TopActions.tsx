import { t } from '../../i18n'
import type { Theme } from '../../lib/theme'

type Props = {
  theme: Theme
  onToggleTheme: () => void
  onOpenFavorites: () => void
}

export function TopActions({ theme, onToggleTheme, onOpenFavorites }: Props) {
  const m = t()
  return (
    <div className="top-actions">
      <button
        type="button"
        className="icon-btn"
        onClick={onOpenFavorites}
        aria-label={m.favorites.open}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.2L6 20V5a1 1 0 0 1 1-1z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={onToggleTheme}
        aria-label={m.theme.toggle}
        title={theme === 'light' ? m.theme.dark : m.theme.light}
      >
        {theme === 'light' ? (
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M15.5 14.5A6.5 6.5 0 0 1 9.5 4.6 7 7 0 1 0 19.4 14a6.4 6.4 0 0 1-3.9.5z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
        )}
      </button>
    </div>
  )
}
