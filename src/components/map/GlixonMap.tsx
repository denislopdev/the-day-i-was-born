import {
  geoAzimuthalEquidistant,
  geoCircle,
  geoGraticule,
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

const MIN_SCALE = 0.7
const MAX_SCALE = 4.5

type Size = { w: number; h: number }

const HOUR_LABELS = [
  'XII',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
]

/**
 * Gleason-style disc: North Pole at centre.
 * Full world fits in circle of radius ≈ π·scale (azimuthal equidistant).
 */
function buildBaseProjection(size: Size): {
  projection: GeoProjection
  pole: [number, number]
  mapRadius: number
  dialOuter: number
  dialInner: number
} {
  const poleX = size.w / 2
  const poleY = size.h / 2
  const dialOuter = Math.min(size.w, size.h) * 0.48
  const dialInner = dialOuter * 0.86
  const mapRadius = dialInner * 0.97
  // South Pole sits on the rim: projected radius = π * scale
  const scale = mapRadius / Math.PI
  const projection = geoAzimuthalEquidistant()
    .rotate([0, -90, 0])
    .scale(scale)
    .translate([poleX, poleY])
    .clipAngle(180)
    .precision(0.45)
  return { projection, pole: [poleX, poleY], mapRadius, dialOuter, dialInner }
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

function angleAt(cx: number, cy: number, x: number, y: number): number {
  return (Math.atan2(y - cy, x - cx) * 180) / Math.PI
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

  const layout = useMemo(() => buildBaseProjection(size), [size])
  const { projection, pole, mapRadius, dialOuter, dialInner } = layout
  const path = useMemo(() => geoPath(projection), [projection])

  const landD = useMemo(() => (landObj ? path(landObj) ?? '' : ''), [landObj, path])

  const gratD = useMemo(() => {
    const g = geoGraticule().step([15, 15]).extent([
      [-180, -90],
      [180, 90],
    ])
    return path(g()) ?? ''
  }, [path])

  const parallelRings = useMemo(() => {
    // Major latitude circles (Gleason-style concentric parallels)
    return [60, 30, 0, -30, -60]
      .map((lat) => path(geoCircle().center([0, 90]).radius(90 - lat)()) ?? '')
      .filter(Boolean)
  }, [path])

  const iceRimD = useMemo(() => {
    // Outer Antarctic ice-wall cue near the rim (stroke only — visual homage, not Gleason art)
    return path(geoCircle().center([0, 90]).radius(172)()) ?? ''
  }, [path])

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

  const worldTransform = `translate(${pole[0]} ${pole[1]}) rotate(${camera.rotationDeg}) scale(${camera.scale}) translate(${-pole[0]} ${-pole[1]})`

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const svg = wrap.querySelector('svg')
    if (!svg) return

    let dragging = false
    let lastAngle = 0

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as Element).closest('.map-mark--event')) return
      if ((e.target as Element).closest('.map-controls')) return
      dragging = true
      const rect = svg.getBoundingClientRect()
      const [px, py] = [
        (pole[0] / size.w) * rect.width + rect.left,
        (pole[1] / size.h) * rect.height + rect.top,
      ]
      // Use layout pole in SVG coords mapped to client — simpler: use viewBox ratio
      const sx = ((e.clientX - rect.left) / rect.width) * size.w
      const sy = ((e.clientY - rect.top) / rect.height) * size.h
      lastAngle = angleAt(pole[0], pole[1], sx, sy)
      void px
      void py
      svg.setPointerCapture(e.pointerId)
      svg.classList.add('is-dragging')
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const rect = svg.getBoundingClientRect()
      const sx = ((e.clientX - rect.left) / rect.width) * size.w
      const sy = ((e.clientY - rect.top) / rect.height) * size.h
      const ang = angleAt(pole[0], pole[1], sx, sy)
      let delta = ang - lastAngle
      if (delta > 180) delta -= 360
      if (delta < -180) delta += 360
      lastAngle = ang
      const cur = cameraRef.current
      onCameraChangeRef.current({ ...cur, rotationDeg: cur.rotationDeg + delta })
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
  }, [pole, size.w, size.h])

  const handleBgClick = (e: ReactMouseEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('.map-mark')) return
    if (pickMode && onPickBirth) {
      const rect = e.currentTarget.getBoundingClientRect()
      const sx = ((e.clientX - rect.left) / rect.width) * size.w
      const sy = ((e.clientY - rect.top) / rect.height) * size.h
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
  const [px, py] = pole
  const clipId = `gleason-disc-${uid}`

  // 24 hour ticks on the dial (Gleason-inspired; original SVG, not a plate scan)
  const hourTicks = Array.from({ length: 24 }, (_, i) => {
    const a = ((i / 24) * 360 - 90) * (Math.PI / 180)
    const r0 = dialInner + 2
    const r1 = dialOuter - 4
    const major = i % 2 === 0
    return {
      i,
      major,
      x1: px + Math.cos(a) * r0,
      y1: py + Math.sin(a) * r0,
      x2: px + Math.cos(a) * (major ? r1 : r1 - 8),
      y2: py + Math.sin(a) * (major ? r1 : r1 - 8),
      label: major ? HOUR_LABELS[i / 2] : null,
      lx: px + Math.cos(a) * ((dialInner + dialOuter) / 2),
      ly: py + Math.sin(a) * ((dialInner + dialOuter) / 2),
    }
  })

  return (
    <div className="glixon-map" ref={wrapRef}>
      <svg
        className={`glixon-map__svg${pickMode ? ' is-pick' : ''}`}
        viewBox={`0 0 ${size.w} ${size.h}`}
        role="img"
        aria-label={`Gleason-style world map. ${PROJECTION_DOC.label}. North Pole pinned at centre. Drag to rotate, scroll to zoom.`}
        onClick={handleBgClick}
      >
        <defs>
          <radialGradient id={`ocean-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gleason-ocean-0)" />
            <stop offset="70%" stopColor="var(--gleason-ocean-1)" />
            <stop offset="100%" stopColor="var(--gleason-ocean-2)" />
          </radialGradient>
          <radialGradient id={`paper-${uid}`} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="var(--gleason-paper-0)" />
            <stop offset="100%" stopColor="var(--gleason-paper-1)" />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx={px} cy={py} r={mapRadius} />
          </clipPath>
        </defs>

        {/* Sheet background */}
        <rect className="map-sheet" width={size.w} height={size.h} fill={`url(#paper-${uid})`} />

        {/* Fixed 24-hour dial (Gleason-inspired) */}
        <g className="map-dial" aria-hidden="true">
          <circle className="map-dial__outer" cx={px} cy={py} r={dialOuter} />
          <circle className="map-dial__band" cx={px} cy={py} r={(dialOuter + dialInner) / 2} />
          <circle className="map-dial__inner" cx={px} cy={py} r={dialInner} />
          {hourTicks.map((t) => (
            <g key={t.i}>
              <line
                className={t.major ? 'map-dial__tick map-dial__tick--major' : 'map-dial__tick'}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
              />
              {t.label ? (
                <text
                  className="map-dial__label"
                  x={t.lx}
                  y={t.ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {t.label}
                </text>
              ) : null}
            </g>
          ))}
          <text className="map-dial__noon" x={px} y={py - dialOuter + 14} textAnchor="middle">
            NOON
          </text>
        </g>

        {/* Rotating world under the pin */}
        <g className="map-world" transform={worldTransform} clipPath={`url(#${clipId})`}>
          <circle className="map-disc-ocean" cx={px} cy={py} r={mapRadius} fill={`url(#ocean-${uid})`} />
          <g className="map-geo">
            <path className="map-graticule" d={gratD} />
            {parallelRings.map((d) => (
              <path key={d.slice(0, 40)} className="map-parallel" d={d} />
            ))}
            <path className="map-land" d={landD} />
            <path className="map-ice-rim" d={iceRimD} />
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

        {/* Disc outline on top of world */}
        <circle className="map-disc-stroke" cx={px} cy={py} r={mapRadius} />

        {/* Fixed needle at centre pole */}
        <g className="map-pole-pin" transform={`translate(${px}, ${py})`} aria-hidden="true">
          <line className="map-pole-pin__needle" x1={0} y1={-26} x2={0} y2={0} />
          <circle className="map-pole-pin__head" cx={0} cy={-30} r={5} />
          <circle className="map-pole-pin__point" cx={0} cy={0} r={4} />
        </g>
      </svg>
      <p className="sr-only">
        Projection: {PROJECTION_DOC.label}. {PROJECTION_DOC.reason} Reference PDF is not shipped in
        the app.
      </p>
    </div>
  )
}
