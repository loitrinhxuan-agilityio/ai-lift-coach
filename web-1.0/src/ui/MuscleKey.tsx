import type { MuscleSets } from '../domain/calc'
import { MUSCLE_LABEL, plural } from '../domain/format'
import type { Muscle } from '../domain/types'

/** What the figure's two styles mean. */
export function MuscleLegend() {
  return (
    <ul aria-label="Key" className="flex justify-center gap-4 text-xs text-muted">
      <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-muscle" />Main muscle</li>
      <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm border-2 border-muscle bg-muscle-dim" />Also works</li>
    </ul>
  )
}

/** The figure in words: most worked first. */
type Counts = MuscleSets[Muscle]

const sets = (c: NonNullable<Counts>) => (c.main > 0 ? plural(c.main, 'set') : 'also works')

interface ListProps {
  trained: MuscleSets
  /** What to write beside each muscle. */
  describe?: (counts: NonNullable<Counts>) => string
  className?: string
}

export function MuscleList({ trained, describe = sets, className = '' }: ListProps) {
  const rows = (Object.entries(trained) as [Muscle, { main: number; helping: number }][])
    .sort(([, a], [, b]) => b.main - a.main || b.helping - a.helping)
  return (
    <ul aria-label="Sets by muscle" className={`divide-y divide-line text-xs text-text-2 ${className}`}>
      {rows.map(([muscle, counts]) => (
        <li key={muscle} className="flex justify-between gap-3 py-1">
          <span>{MUSCLE_LABEL[muscle]}</span>{' '}
          <span className="text-muted">{describe(counts)}</span>
        </li>
      ))}
    </ul>
  )
}
