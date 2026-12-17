import { t } from '../../i18n'
import type { Theme } from '../../lib/theme'

type Props = {
  theme: Theme
  onToggle: () => void
}

export function ThemeToggle({ theme, onToggle }: Props) {
  const m = t()
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={m.theme.toggle}
      title={theme === 'light' ? m.theme.dark : m.theme.light}
    >
      <span aria-hidden="true">{theme === 'light' ? '◐' : '◑'}</span>
      <span className="theme-toggle__label">
        {theme === 'light' ? m.theme.dark : m.theme.light}
      </span>
    </button>
  )
}
