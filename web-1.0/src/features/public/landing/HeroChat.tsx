import { Sparkle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { exerciseHistory } from '../../../domain/calc'
import { recommend } from '../../../domain/coaching'
import { formatTarget } from '../../../domain/format'
import { Segmented } from '../../../ui/Segmented'
import { changeChip, REASON, tidy } from '../../today/PlanRows'
import { exerciseById, history, nextAfter, squat } from '../content/example'

type Outcome = 'all' | 'short'
const REPS: Record<Outcome, number[]> = { all: [10, 10, 10], short: [10, 9, 8] }
const OPTIONS: { value: Outcome; label: string }[] = [
  { value: 'all', label: REPS.all.join(', ') },
  { value: 'short', label: REPS.short.join(', ') },
]

const exercise = exerciseById.get(squat.exerciseId)!
/** Also keeps a day with its month. */
const whole = (reason: string) => tidy(reason).replace(/(\d) (?=(Sep|Oct|Nov|Dec)\b)/g, '$1\u00a0')
const TARGET_LINE = 'leading-tight font-semibold whitespace-nowrap tracking-[-0.025em] tabular-nums'

function You({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-2xl bg-surface-2 px-4 py-2.5 text-sm">
        <span className="sr-only">You: </span>
        {children}
      </p>
    </div>
  )
}

function Claude({ children, live = false }: { children: ReactNode; live?: boolean }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-tint-warn">
        <Sparkle aria-hidden className="size-3.5 text-muscle" />
      </span>
      <div role={live ? 'status' : undefined} className="min-w-0 flex-1">
        <span className="sr-only">Claude: </span>
        {children}
      </div>
    </div>
  )
}

/** One exchange about today's squat. The visitor says how it went; the real rules answer. */
export function HeroChat() {
  const [outcome, setOutcome] = useState<Outcome>('all')
  const { Icon, label, className } = changeChip(recommend(exercise, exerciseHistory(history, exercise.id)), exercise.equipment)
  const next = nextAfter(squat, REPS[outcome])

  return (
    <section aria-label="Example conversation" className="rounded-[18px] border border-line bg-surface p-4 md:p-6">
      <div className="space-y-4">
        <You>What should I squat today, and why?</You>
        <Claude>
          <p className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="text-base font-medium">{exercise.name}</span>{' '}
            <span className={`inline-flex items-center gap-1 text-[13px] font-medium ${className}`}>
              <Icon aria-hidden className="size-3.5" />
              {label}
            </span>
          </p>
          <p className={`mt-1 text-[32px] max-[359px]:text-2xl md:text-[40px] ${TARGET_LINE}`}>
            {formatTarget(squat.target, exercise.equipment)}
          </p>
          <p className={`mt-1.5 ${REASON}`}>{whole(squat.reason)}</p>
        </Claude>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-4">
          <p className="text-sm text-muted">Pick how the sets went</p>
          <Segmented<Outcome> label="Reps in each set" options={OPTIONS} value={outcome} onChange={setOutcome} />
        </div>

        <You>
          <span className="tabular-nums">{tidy(`Squat at ${squat.target.weight} kg: ${REPS[outcome].join(', ')}`)}</span>
        </You>
        <Claude live>
          <p className="text-sm text-muted">Logged. Next time: </p>
          <p className={`mt-0.5 text-[26px] max-[359px]:text-[22px] md:text-[28px] ${TARGET_LINE}`}>
            {formatTarget(next.target, exercise.equipment)}
          </p>
          {/* Room for either reason, so choosing does not move the page. */}
          <p className={`mt-1.5 min-h-[3em] max-md:min-h-[4.5em] ${REASON}`}>{whole(next.reason)}</p>
        </Claude>
      </div>
      <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
        An example. The weights and reasons come from the app’s own rules, run on its invented training log.
      </p>
    </section>
  )
}
