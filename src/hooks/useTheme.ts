import { useEffect, useState } from 'react'
import { applyTheme, readTheme, writeTheme, type Theme } from '../lib/theme'

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() =>
    typeof document !== 'undefined' ? readTheme() : 'light',
  )

  useEffect(() => {
    applyTheme(theme)
    writeTheme(theme)
  }, [theme])

  const toggle = () => setThemeState((t) => (t === 'light' ? 'dark' : 'light'))
  const setTheme = (t: Theme) => setThemeState(t)

  return { theme, toggle, setTheme }
}
