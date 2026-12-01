import { useId, useState } from 'react'
import { muscleHighlight, muscleSets } from '../../../domain/calc'
import { formatDay } from '../../../domain/format'
import type { Exercise, IsoDate, Session } from '../../../domain/types'
import { MuscleFigure } from '../../../ui/MuscleFigure'
import { MuscleLegend, MuscleList } from '../../../ui/MuscleKey'
import { Segmented } from '../../../ui/Segmented'

type Side = 'front' | 'back'

interface Props {
  /** The sessions since `since`. */
  sessions: Session[]
  since: IsoDate
  exercises: Exercise[]
  className?: string
}

export function MusclePanel({ sessions, since, exercises, className = '' }: Props) {
  const headingId = useId()
  const [side, setSide] = useState<Side>('front')
  const trained = muscleSets(sessions, exercises)
  const any = Object.keys(trained).length > 0

  return (
    <section aria-labelledby={headingId} className={`flex flex-col items-center gap-2.5 self-start max-md:mt-4 min-[85rem]:sticky min-[85rem]:top-4 ${className}`}>
      {/* Named before it is seen, so it is not taken for today's plan. */}
      <div className="text-center">
        <h2 id={headingId} className="text-base leading-snug font-medium">Already trained this week</h2>
        <p className="text-xs text-muted">Sets since Monday {formatDay(since)}</p>
      </div>
      {/* On wide screens the figure is sized to the window, so its controls stay in view. */}
      <div className="figure-glow h-[22rem] w-full py-2 md:h-80 min-[85rem]:h-[clamp(20rem,calc(100dvh-21rem),40rem)]">
        <MuscleFigure view={side} highlight={muscleHighlight(trained)} title="Muscles trained this week" />
      </div>
      <div className="max-md:[&_button]:px-4">
        <Segmented<Side> label="Side" value={side} onChange={setSide} options={[{ value: 'front', label: 'Front' }, { value: 'back', label: 'Back' }]} />
      </div>
      {any ? (
        <>
          <MuscleLegend />
          <details className="w-full max-w-64 text-xs">
            <summary className="min-h-8 cursor-pointer py-2 text-center text-muted hover:text-text max-md:min-h-11 max-md:py-3.5">Sets by muscle</summary>
            <MuscleList trained={trained} />
          </details>
        </>
      ) : (
        <p className="text-xs text-muted">Nothing trained yet this week.</p>
      )}
    </section>
  )
}
