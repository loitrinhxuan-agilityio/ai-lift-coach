import { exerciseHighlight, exerciseHistory, e1rm, workingSets } from '../../domain/calc'
import { recommend, weightStep } from '../../domain/coaching'
import { formatDay, formatKg, formatTarget, MUSCLE_LABEL } from '../../domain/format'
import type { Equipment, Exercise, Session } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { LineChart } from '../../ui/LineChart'
import { MuscleFigure } from '../../ui/MuscleFigure'
import { changeChip, REASON, TARGET, tidy } from '../today/PlanRows'

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  barbell: 'Barbell', dumbbell: 'Dumbbell', machine: 'Machine', cable: 'Cable',
  bodyweight: 'Bodyweight', kettlebell: 'Kettlebell', cardio: 'Cardio',
}

/** The tint follows the direction, which the panel also says in words. */
const NEXT_TINT = { increase: 'bg-tint-good', hold: 'bg-surface-2', deload: 'bg-tint-warn' }

const LOADING: Record<Equipment, string> = {
  barbell: 'Log the total, bar included.',
  dumbbell: 'Log the weight of one dumbbell.',
  machine: 'Log the weight the machine shows.',
  cable: 'Log the weight on the stack.',
  bodyweight: 'Log reps; add weight only if you carry it.',
  kettlebell: 'Log the weight of the kettlebell.',
  cardio: 'Log distance and time.',
}

function increment(equipment: Equipment): string {
  if (equipment === 'cardio') return 'None'
  if (equipment === 'bodyweight') return '1 rep'
  return `${formatKg(weightStep(equipment))} kg${equipment === 'dumbbell' ? ' per dumbbell' : ''}`
}

function chart(exercise: Exercise, sessions: Session[]) {
  if (exercise.equipment === 'cardio') {
    const points = sessions
      .filter((s) => s.cardio?.exerciseId === exercise.id)
      .map((s) => ({ label: formatDay(s.date), value: s.cardio!.distanceKm }))
      .reverse()
    return { label: 'Distance', unit: 'km', points }
  }
  const bodyweight = exercise.equipment === 'bodyweight'
  const points = exerciseHistory(sessions, exercise.id).flatMap((entry) => {
    const values = workingSets(entry.sets).map((s) => (bodyweight ? s.reps : e1rm(s.weight, s.reps)))
    return values.length > 0 ? [{ label: formatDay(entry.date), value: Math.max(...values) }] : []
  })
  return bodyweight ? { label: 'Best reps', unit: 'reps', points } : { label: 'Estimated one-rep max', unit: 'kg', points }
}

export function ExercisePanel({ exercise, sessions }: { exercise: Exercise; sessions: Session[] }) {
  const result = recommend(exercise, exerciseHistory(sessions, exercise.id))
  const chip = result && changeChip(result, exercise.equipment)
  const highlight = exerciseHighlight(exercise)
  const history = chart(exercise, sessions)
  const facts: [string, string][] = [
    ['Main muscles', exercise.main.map((m) => MUSCLE_LABEL[m]).join(', ')],
    ['Also works', exercise.also.map((m) => MUSCLE_LABEL[m]).join(', ') || '–'],
    ['Target', result ? `${result.target.sets} × ${result.target.reps}` : exercise.equipment === 'cardio' ? 'Distance and time' : '3 × 10'],
    ['Increment', increment(exercise.equipment)],
    ['How it is loaded', LOADING[exercise.equipment]],
  ]

  return (
    <Card as="section" aria-label="Exercise details" className="space-y-4">
        <div>
          <h2 className="text-lg leading-snug font-semibold">{exercise.name}</h2>
          <p className="text-xs text-muted">
            {EQUIPMENT_LABEL[exercise.equipment]}
            {exercise.aliases.length > 0 && ` · also called ${exercise.aliases.join(', ')}`}
          </p>
        </div>
        <div className="h-64"><MuscleFigure view="both" highlight={highlight} title={`Muscles for ${exercise.name}`} /></div>

        {result && chip && (
          <section aria-label="Next time" className={`rounded-xl p-3 ${NEXT_TINT[result.action]}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className={CARD_TITLE}>Next time</h3>
              <p className={`inline-flex items-center gap-1 text-[13px] font-medium ${chip.className}`}>
                <chip.Icon aria-hidden className="size-3.5 self-center" />
                {chip.label}
              </p>
            </div>
            <p className={TARGET}>{tidy(formatTarget(result.target, exercise.equipment))}</p>
            <p className={`mt-1 ${REASON}`}>{tidy(result.reason)}</p>
          </section>
        )}

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {facts.map(([term, value]) => (
            <div key={term} className="contents">
              <dt className="text-muted">{term}</dt>
              <dd className="text-balance">{value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className={`mb-1 ${CARD_TITLE}`}>{history.label}</h3>
          <LineChart label={history.label} unit={history.unit} points={history.points} />
        </div>

        <div>
          <h3 className={CARD_TITLE}>Notes</h3>
          {exercise.notes.map((note) => <p key={note} className="text-sm text-muted">{note}</p>)}
        </div>
    </Card>
  )
}
