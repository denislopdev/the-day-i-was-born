import {
  geoAzimuthalEquidistant,
  geoGraticule10,
  geoPath,
  type GeoPermissibleObjects,
  type GeoProjection,
} from 'd3-geo'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { feature } from 'topojson-client'
import { siteConfig } from '../../config/site'
import type { LocatedItem } from '../../hooks/useGeocodedEvents'
import { formatDistanceKm, haversineKm, type LatLng } from '../../lib/geo'
import { PROJECTION_DOC } from '../../lib/projection'

export type MapCamera = {
  rotationDeg: number
  scale: number
}

type Props = {
  birthPlace: (LatLng & { label?: string }) | null
  events: LocatedItem[]
  selectedId: string | null
  onSelectEvent: (id: string | null) => void
  onPickBirth?: (ll: LatLng) => void
  pickMode?: boolean
  camera: MapCamera
  onCameraChange: (camera: MapCamera) => void
}

const MIN_SCALE = 0.55
const MAX_SCALE = 6

type Size = { w: number; h: number }

/** Fixed polar projection; camera is applied as SVG transform around the pole. */
function buildBaseProjection(size: Size): { projection: GeoProjection; pole: [number, number] } {
  const poleY = Math.max(56, size.h * 0.12)
  const poleX = size.w / 2
  const baseScale = Math.min(size.w, size.h) * 0.42
  const projection = geoAzimuthalEquidistant()
    .rotate([0, -90, 0])
    .scale(baseScale)
    .translate([poleX, poleY])
    .clipAngle(150)
    .precision(0.6)
  return { projection, pole: [poleX, poleY] }
}

function destinationPoint(start: LatLng, distanceKm: number, bearingDeg: number): [number, number] {
  const R = 6371
  const δ = distanceKm / R
  const θ = (bearingDeg * Math.PI) / 180
  const φ1 = (start.lat * Math.PI) / 180
  const λ1 = (start.lng * Math.PI) / 180
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ))
  const λ2 =
    λ1 +
    Math.atan2(
      Math.sin(θ) * Math.sin(δ) * Math.cos(φ1),
      Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2),
    )
  return [((λ2 * 180) / Math.PI + 540) % 360 - 180, (φ2 * 180) / Math.PI]
}

export function GlixonMap({
  birthPlace,
  events,
  selectedId,
  onSelectEvent,
  onPickBirth,
  pickMode = false,
  camera,
  onCameraChange,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<Size>({ w: 800, h: 600 })
  const [landObj, setLandObj] = useState<GeoPermissibleObjects | null>(null)
  const cameraRef = useRef(camera)
  const uid = useId().replace(/:/g, '')
  cameraRef.current = camera
  const onCameraChangeRef = useRef(onCameraChange)
  onCameraChangeRef.current = onCameraChange

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const ro = new ResizeObserver(() => {
      setSize({ w: wrap.clientWidth || window.innerWidth, h: wrap.clientHeight || window.innerHeight })
    })
    ro.observe(wrap)
    setSize({ w: wrap.clientWidth || window.innerWidth, h: wrap.clientHeight || window.innerHeight })
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    const base = siteConfig.basePath.replace(/\/$/, '')
    fetch(`${base}/maps/land-110m.json`)
      .then((r) => r.json())
      .then((topo) => {
        if (cancelled) return
        const land = feature(topo, topo.objects.land) as unknown as GeoPermissibleObjects
        setLandObj(land)
      })
      .catch(() => setLandObj(null))
    return () => {
      cancelled = true
    }
  }, [])

  const { projection, pole, path } = useMemo(() => {
    const built = buildBaseProjection(size)
    return { ...built, path: geoPath(built.projection) }
  }, [size])

  const landD = useMemo(() => (landObj ? path(landObj) ?? '' : ''), [landObj, path])
  const gratD = useMemo(() => path(geoGraticule10()) ?? '', [path])

  const rings = useMemo(() => {
    if (!birthPlace) return [] as string[]
    return [500, 2000, 5000, 10000]
      .map((km) => {
        const circle = {
          type: 'Feature' as const,
          properties: {},
          geometry: {
            type: 'Polygon' as const,
            coordinates: [
              Array.from({ length: 65 }, (_, i) => destinationPoint(birthPlace, km, (i / 64) * 360)),
            ],
          },
        }
        return path(circle) ?? ''
      })
      .filter(Boolean)
  }, [birthPlace, path])

  const project = useCallback(
    (ll: LatLng): [number, number] | null => {
      const xy = projection([ll.lng, ll.lat])
      if (!xy || !Number.isFinite(xy[0]) || !Number.isFinite(xy[1])) return null
      return [xy[0], xy[1]]
    },
    [projection],
  )

  // Camera as SVG transform around the pinned pole (cheap — no reproject).
  const worldTransform = `translate(${pole[0]} ${pole[1]}) rotate(${camera.rotationDeg}) scale(${camera.scale}) translate(${-pole[0]} ${-pole[1]})`

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const svg = wrap.querySelector('svg')
    if (!svg) return

    let dragging = false
    let lastX = 0

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as Element).closest('.map-mark--event')) return
      if ((e.target as Element).closest('.map-controls')) return
      dragging = true
      lastX = e.clientX
      svg.setPointerCapture(e.pointerId)
      svg.classList.add('is-dragging')
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      const cur = cameraRef.current
      onCameraChangeRef.current({ ...cur, rotationDeg: cur.rotationDeg + dx * 0.35 })
    }
    const onPointerUp = (e: PointerEvent) => {
      dragging = false
      svg.classList.remove('is-dragging')
      try {
        svg.releasePointerCapture(e.pointerId)
      } catch {
        /* */
      }
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const factor = e.deltaY > 0 ? 0.92 : 1.08
      const cur = cameraRef.current
      onCameraChangeRef.current({
        ...cur,
        scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, cur.scale * factor)),
      })
    }
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return
      const cur = cameraRef.current
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onCameraChangeRef.current({ ...cur, rotationDeg: cur.rotationDeg - 8 })
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        onCameraChangeRef.current({ ...cur, rotationDeg: cur.rotationDeg + 8 })
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault()
        onCameraChangeRef.current({ ...cur, scale: Math.min(MAX_SCALE, cur.scale * 1.15) })
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault()
        onCameraChangeRef.current({ ...cur, scale: Math.max(MIN_SCALE, cur.scale / 1.15) })
      }
    }

    svg.addEventListener('pointerdown', onPointerDown)
    svg.addEventListener('pointermove', onPointerMove)
    svg.addEventListener('pointerup', onPointerUp)
    svg.addEventListener('pointercancel', onPointerUp)
    svg.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      svg.removeEventListener('pointerdown', onPointerDown)
      svg.removeEventListener('pointermove', onPointerMove)
      svg.removeEventListener('pointerup', onPointerUp)
      svg.removeEventListener('pointercancel', onPointerUp)
      svg.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const handleBgClick = (e: ReactMouseEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('.map-mark')) return
    if (pickMode && onPickBirth) {
      // Invert through current camera transform
      const rect = e.currentTarget.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const [px, py] = pole
      const k = camera.scale || 1
      const rad = (-camera.rotationDeg * Math.PI) / 180
      const dx = (sx - px) / k
      const dy = (sy - py) / k
      const x = px + dx * Math.cos(rad) - dy * Math.sin(rad)
      const y = py + dx * Math.sin(rad) + dy * Math.cos(rad)
      const inv = projection.invert?.([x, y])
      if (inv && Number.isFinite(inv[0]) && Number.isFinite(inv[1])) {
        onPickBirth({ lng: inv[0], lat: inv[1] })
        return
      }
    }
    onSelectEvent(null)
  }

  const birthXy = birthPlace ? project(birthPlace) : null

  return (
    <div className="glixon-map" ref={wrapRef}>
      <svg
        className={`glixon-map__svg${pickMode ? ' is-pick' : ''}`}
        viewBox={`0 0 ${size.w} ${size.h}`}
        role="img"
        aria-label={`World map, ${PROJECTION_DOC.label}. North Pole pinned at top. Drag to rotate, scroll to zoom.`}
        onClick={handleBgClick}
      >
        <defs>
          <radialGradient id={`veil-${uid}`} cx="50%" cy="12%" r="75%">
            <stop offset="0%" stopColor="var(--map-veil-0)" />
            <stop offset="55%" stopColor="var(--map-veil-1)" />
            <stop offset="100%" stopColor="var(--map-veil-2)" />
          </radialGradient>
        </defs>
        <rect className="map-ocean" width={size.w} height={size.h} />
        <rect className="map-veil" width={size.w} height={size.h} fill={`url(#veil-${uid})`} />

        <g className="map-world" transform={worldTransform}>
          <g className="map-geo">
            <path className="map-graticule" d={gratD} />
            <path className="map-land" d={landD} />
            <g className="map-rings">
              {rings.map((d) => (
                <path key={d.slice(0, 32)} className="map-ring" d={d} />
              ))}
            </g>
          </g>
          <g className="map-marks">
            {birthXy ? (
              <g
                className="map-mark map-mark--birth"
                transform={`translate(${birthXy[0]}, ${birthXy[1]})`}
                aria-label={birthPlace?.label ?? 'Birth place'}
              >
                <circle className="map-mark__dot" r={7} />
                <text className="map-mark__label" y={16} textAnchor="middle">
                  You
                </text>
              </g>
            ) : null}
            {events.map((ev) => {
              if (ev.place.lat == null || ev.place.lng == null) return null
              const ll = { lat: ev.place.lat, lng: ev.place.lng }
              const xy = project(ll)
              if (!xy) return null
              const dist = birthPlace ? formatDistanceKm(haversineKm(birthPlace, ll)) : undefined
              const selected = ev.id === selectedId
              return (
                <g
                  key={ev.id}
                  className={`map-mark map-mark--event${selected ? ' is-selected' : ''}`}
                  transform={`translate(${xy[0]}, ${xy[1]})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${ev.title}${dist ? ` · ${dist}` : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectEvent(ev.id === selectedId ? null : ev.id)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectEvent(ev.id === selectedId ? null : ev.id)
                    }
                  }}
                >
                  <circle className="map-mark__dot" r={5} />
                  {dist ? (
                    <text className="map-mark__label" y={16} textAnchor="middle">
                      {dist}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </g>
        </g>

        {/* Needle stays fixed in screen space at the pole pin */}
        <g className="map-pole-pin" transform={`translate(${pole[0]}, ${pole[1]})`} aria-hidden="true">
          <line className="map-pole-pin__needle" x1={0} y1={-28} x2={0} y2={0} />
          <circle className="map-pole-pin__head" cx={0} cy={-32} r={5} />
          <circle className="map-pole-pin__point" cx={0} cy={0} r={3.5} />
        </g>
      </svg>
      <p className="sr-only">
        Projection: {PROJECTION_DOC.label}. {PROJECTION_DOC.reason}
      </p>
    </div>
  )
}
