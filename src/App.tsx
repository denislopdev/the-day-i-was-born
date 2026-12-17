import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { siteConfig } from './config/site'
import { ThemeProvider, useThemeContext } from './hooks/ThemeContext'
import { DayPage } from './pages/DayPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { HomePage } from './pages/HomePage'

function Shell() {
  const { theme, toggle } = useThemeContext()

  return (
    <div className="app-shell">
      <Header theme={theme} onToggleTheme={toggle} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/day/:date" element={<DayPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={siteConfig.basePath.replace(/\/$/, '') || undefined}>
      <ThemeProvider>
        <Shell />
      </ThemeProvider>
    </BrowserRouter>
  )
}
