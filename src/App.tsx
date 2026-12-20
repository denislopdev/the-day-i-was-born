import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { siteConfig } from './config/site'
import { ThemeProvider } from './hooks/ThemeContext'
import { Experience } from './pages/Experience'

export default function App() {
  return (
    <BrowserRouter basename={siteConfig.basePath.replace(/\/$/, '') || undefined}>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<Experience />} />
          <Route path="/favorites" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  )
}
