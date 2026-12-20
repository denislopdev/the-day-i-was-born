import type { MoonPhase } from '../../lib/moon'

type Props = {
  phase: MoonPhase
}

export function MoonMark({ phase }: Props) {
  const cycle = phase.cycle
  const waxing = cycle < 0.5
  const illum = phase.illumination
  const rx = Math.abs(0.5 - illum) * 36
  return (
    <svg className="moon-mark" viewBox="0 0 80 80" width="88" height="88" aria-hidden="true">
      <circle cx="40" cy="40" r="28" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="40" cy="40" r="27" fill="currentColor" opacity={0.08 + illum * 0.55} />
      {illum > 0.04 && illum < 0.96 ? (
        <ellipse
          cx={waxing ? 40 + 8 : 40 - 8}
          cy="40"
          rx={Math.max(4, rx)}
          ry="27"
          fill="var(--bg)"
          opacity="0.92"
        />
      ) : null}
    </svg>
  )
}
