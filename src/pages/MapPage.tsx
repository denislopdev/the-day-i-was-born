import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { GlixonMap, type MapCamera } from '../components/map/GlixonMap'
import { MapControls } from '../components/map/MapControls'
import { BirthPanel } from '../components/overlays/BirthPanel'
import { EventCard } from '../components/overlays/EventCard'
import { EventRail } from '../components/overlays/EventRail'
import { Seo } from '../components/seo/Seo'
import { ThemeToggle } from '../components/layout/ThemeToggle'
import { useBirthDate } from '../hooks/useBirthDate'
import { useBirthPlace } from '../hooks/useBirthPlace'
import { useFavorites } from '../hooks/useFavorites'
import { useGeocodedEvents } from '../hooks/useGeocodedEvents'
import { useHistoryForDate } from '../hooks/useHistoryForDate'
import { useThemeContext } from '../hooks/ThemeContext'
import { filterHistoryItems } from '../lib/historyFilter'
import { PROJECTION_DOC } from '../lib/projection'
import { t } from '../i18n'

const DEFAULT_CAMERA: MapCamera = { rotationDeg: 0, scale: 1 }

export function MapPage() {
  const m = t()
  const { theme, toggle } = useThemeContext()
  const { iso, date, error: dateError, setDate } = useBirthDate()
  const birthPlace = useBirthPlace()
  const { bundle, loading, error, reload } = useHistoryForDate(date)
  const { toggle: toggleFav, has } = useFavorites()

  const [includeOtherYears, setIncludeOtherYears] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pickMode, setPickMode] = useState(false)
  const [camera, setCamera] = useState<MapCamera>(DEFAULT_CAMERA)

  const selectedYear = date?.getFullYear() ?? new Date().getFullYear()

  const visibleItems = useMemo(() => {
    if (!bundle) return []
    return filterHistoryItems(bundle.items, { selectedYear, includeOtherYears })
  }, [bundle, selectedYear, includeOtherYears])

  const { onMap, unknown, pending: geocoding } = useGeocodedEvents(visibleItems)

  const selected =
    onMap.find((i) => i.id === selectedId) ??
    unknown.find((i) => i.id === selectedId) ??
    null

  return (
    <>
      <Seo title={m.seo.homeTitle} path="/" />
      <div className="map-app">
        <GlixonMap
          birthPlace={
            birthPlace.place
              ? {
                  lat: birthPlace.place.lat,
                  lng: birthPlace.place.lng,
                  label: birthPlace.place.label,
                }
              : null
          }
          events={onMap}
          selectedId={selectedId}
          onSelectEvent={setSelectedId}
          pickMode={pickMode}
          onPickBirth={(ll) => {
            birthPlace.pickOnMap(ll)
            setPickMode(false)
          }}
          camera={camera}
          onCameraChange={setCamera}
        />

        <header className="map-topbar">
          <div className="map-topbar__brand">
            <span className="map-topbar__mark" aria-hidden="true" />
            <span className="map-topbar__name">{m.brand}</span>
          </div>
          <div className="map-topbar__actions">
            <Link to="/favorites" className="map-topbar__link">
              {m.nav.favorites}
            </Link>
            <ThemeToggle theme={theme} onToggle={toggle} />
          </div>
        </header>

        <div className="map-overlay map-overlay--left">
          <BirthPanel
            iso={iso}
            dateError={dateError}
            onDateChange={(v) => setDate(v)}
            placeQuery={birthPlace.query}
            place={birthPlace.place}
            placeLoading={birthPlace.loading}
            placeError={birthPlace.error}
            onPlaceQueryChange={birthPlace.setQuery}
            onResolvePlace={() => void birthPlace.resolveQuery(birthPlace.query)}
            onPickMode={() => setPickMode((p) => !p)}
            pickMode={pickMode}
            includeOtherYears={includeOtherYears}
            onIncludeOtherYears={setIncludeOtherYears}
            loadingHistory={loading}
          />
          {error ? (
            <p className="map-banner map-banner--error" role="alert">
              {error}{' '}
              <button type="button" className="btn btn--ghost" onClick={() => void reload()}>
                {m.retry}
              </button>
            </p>
          ) : null}
        </div>

        <div className="map-overlay map-overlay--right">
          <EventRail
            items={onMap}
            unknown={unknown}
            birthPlace={
              birthPlace.place
                ? { lat: birthPlace.place.lat, lng: birthPlace.place.lng }
                : null
            }
            selectedId={selectedId}
            onSelect={setSelectedId}
            geocoding={geocoding}
          />
        </div>

        {selected ? (
          <div className="map-overlay map-overlay--card">
            <EventCard
              item={selected}
              birthPlace={
                birthPlace.place
                  ? { lat: birthPlace.place.lat, lng: birthPlace.place.lng }
                  : null
              }
              favorited={has(selected.id)}
              onToggleFavorite={() => toggleFav(selected)}
              onClose={() => setSelectedId(null)}
            />
          </div>
        ) : null}

        <MapControls
          onRotate={(delta) =>
            setCamera((c) => ({ ...c, rotationDeg: c.rotationDeg + delta }))
          }
          onZoom={(factor) =>
            setCamera((c) => ({
              ...c,
              scale: Math.min(6, Math.max(0.55, c.scale * factor)),
            }))
          }
          onReset={() => setCamera(DEFAULT_CAMERA)}
        />

        <footer className="map-foot">
          <span className="muted">
            {PROJECTION_DOC.label} · North Pole at centre · drag around pin to rotate · scroll zoom
          </span>
        </footer>
      </div>
    </>
  )
}
