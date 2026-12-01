import type { WeekState } from '../../domain/calc'
import { formatDay } from '../../domain/format'
import type { IsoDate } from '../../domain/types'

const STYLE: Record<WeekState, string> = {
  trained: 'bg-text',
  rest: 'bg-line',
  before: 'border border-dashed border-line',
  future: 'bg-surface-2',
}
const WORDS: Record<WeekState, string> = {
  trained: 'trained', rest: 'no training', before: 'before you started', future: 'still to come',
}

export function YearGrid({ weeks }: { weeks: { start: IsoDate; state: WeekState }[] }) {
  return (
    <>
      <ul aria-label="Your year" className="grid grid-cols-13 gap-1.5">
        {weeks.map(({ start, state }) => {
          const label = `Week of ${formatDay(start)}: ${WORDS[state]}`
          return <li key={start} title={label} aria-label={label} className={`aspect-square rounded ${STYLE[state]}`} />
        })}
      </ul>
      <p className="mt-2 text-xs text-muted">One square a week. Filled: trained. Dashed: before you started.</p>
    </>
  )
}
