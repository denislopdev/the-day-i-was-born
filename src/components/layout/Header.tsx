import { Link, NavLink } from 'react-router-dom'
import { t } from '../../i18n'
import { ThemeToggle } from './ThemeToggle'
import type { Theme } from '../../lib/theme'

type Props = {
  theme: Theme
  onToggleTheme: () => void
}

export function Header({ theme, onToggleTheme }: Props) {
  const m = t()
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" aria-label={m.brand}>
          <span className="site-header__mark">✦</span>
          <span className="site-header__name">{m.brand}</span>
        </Link>
        <nav className="site-header__nav" aria-label="Primary">
          <NavLink to="/" end>
            {m.nav.home}
          </NavLink>
          <NavLink to="/favorites">{m.nav.favorites}</NavLink>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </nav>
      </div>
    </header>
  )
}
