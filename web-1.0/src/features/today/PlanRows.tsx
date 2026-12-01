import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react'
import { Link } from 'react-router'
import { exerciseHistory } from '../../domain/calc'
import { recommend } from '../../domain/coaching'
import { formatKg, formatTarget, plural } from '../../domain/format'
import type { Exercise, PlannedWorkout, Recommendation, Session } from '../../domain/types'

/** The weight to lift: the largest text on the page. */
export const TARGET = 'text-[22px] leading-snug font-semibold tracking-[-0.015em] tabular-nums max-[359px]:leading-tight md:text-2xl'
/** Why that weight, at a size that reads at arm's length. */
// The smallest phones close up the lines, so the main button clears the navigation bar.
export const REASON = 'max-w-[65ch] text-sm leading-normal text-pretty text-text-2 max-[359px]:leading-[1.3]'

/** Keeps a number and its unit on one line. */
export const tidy = (text: string) => text.replace(/(\d) kg/g, '$1 kg')

/** The direction and size of the change since last time, in words. */
export function changeChip(result: Recommendation | null, equipment: Exercise['equipment']) {
  const change = result?.change ?? 0
  if (change === 0) return { label: 'Same', Icon: ArrowRight, className: 'text-muted' }
  const size = equipment === 'bodyweight' ? plural(Math.abs(change), 'rep') : `${formatKg(Math.abs(change))} kg`
  return change > 0
    ? { label: `Up ${size}`, Icon: ArrowUp, className: 'text-good' }
    : { label: `Down ${size}`, Icon: ArrowDown, className: 'text-warn' }
}

interface Props {
  plan: PlannedWorkout
  /** Sessions before today: today's own sets never change today's advice. */
  earlier: Session[]
  exercises: Exercise[]
  /** Lift names open their history. */
  linked?: boolean
  className?: string
}

/** Today's lifts: name, change, weight and the reason for it. */
export function PlanRows({ plan, earlier, exercises, linked = false, className = '' }: Props) {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  return (
    <ul className={`divide-y divide-line ${className}`}>
      {plan.exercises.map(({ exerciseId, target, reason }) => {
        const exercise = byId.get(exerciseId)!
        const { label, Icon, className: color } = changeChip(recommend(exercise, exerciseHistory(earlier, exerciseId)), exercise.equipment)
        return (
          // Phones put the weight on its own line under the name and change; wider screens use one row.
          <li key={exerciseId} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-2.5 max-[359px]:py-1 md:grid-cols-[minmax(0,1fr)_auto_7.5rem]">
            <span className="col-start-1 row-start-1 text-base font-medium">
              {linked ? <Link to={`/training/exercises/${exerciseId}`} className="inline-block underline-offset-4 hover:underline">{exercise.name}</Link> : exercise.name}
            </span>{' '}
            <span className={`col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1 ${TARGET}`}>{tidy(formatTarget(target, exercise.equipment))}</span>{' '}
            <span className={`col-start-2 row-start-1 inline-flex items-center justify-end gap-1 text-[13px] font-medium md:col-start-3 ${color}`}>
              <Icon aria-hidden className="size-3.5 self-center" />
              {label}
            </span>
            <p className={`col-span-full mt-0.5 ${REASON}`}>{tidy(reason)}</p>
          </li>
        )
      })}
    </ul>
  )
}
