type Props = {
  onRotate: (deltaDeg: number) => void
  onZoom: (factor: number) => void
  onReset: () => void
}

export function MapControls({ onRotate, onZoom, onReset }: Props) {
  return (
    <div className="map-controls" role="group" aria-label="Map rotation and zoom">
      <button
        type="button"
        className="map-controls__btn"
        aria-label="Rotate counterclockwise"
        onClick={() => onRotate(-15)}
      >
        ↺
      </button>
      <button
        type="button"
        className="map-controls__btn"
        aria-label="Rotate clockwise"
        onClick={() => onRotate(15)}
      >
        ↻
      </button>
      <button type="button" className="map-controls__btn" aria-label="Zoom in" onClick={() => onZoom(1.2)}>
        +
      </button>
      <button
        type="button"
        className="map-controls__btn"
        aria-label="Zoom out"
        onClick={() => onZoom(1 / 1.2)}
      >
        −
      </button>
      <button type="button" className="map-controls__btn" aria-label="Reset view" onClick={onReset}>
        ⌂
      </button>
    </div>
  )
}
