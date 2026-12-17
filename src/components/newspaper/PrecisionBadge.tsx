import { t } from '../../i18n'
import type { DatePrecision } from '../../types/history'

type Props = {
  precision: DatePrecision
}

export function PrecisionBadge({ precision }: Props) {
  const m = t()
  return (
    <span className={`precision precision--${precision}`} title={m.precisionHelp}>
      {m.precision[precision]}
    </span>
  )
}
