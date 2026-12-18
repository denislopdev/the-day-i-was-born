import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { siteConfig } from './config/site'
import { ThemeProvider, useThemeContext } from './hooks/ThemeContext'
import { FavoritesPage } from './pages/FavoritesPage'
import { MapPage } from './pages/MapPage'

function Shell() {
  // Theme provider must wrap; MapPage owns its chrome. Favorites keeps a simple shell.
  useThemeContext()

  return (
    <Routes>
      <Route path="/" element={<MapPage />} />
      <Route
        path="/favorites"
        element={
          <div className="app-shell app-shell--scroll">
            <FavoritesPage />
          </div>
        }
      />
      <Route path="/day/:date" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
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
