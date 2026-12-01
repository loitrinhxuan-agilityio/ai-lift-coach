import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { exerciseHighlight, exerciseHistory } from '../../domain/calc'
import { recommend } from '../../domain/coaching'
import { formatTarget } from '../../domain/format'
import type { Exercise, Session } from '../../domain/types'
import { MuscleFigure } from '../../ui/MuscleFigure'
import { EmptyState } from '../../ui/States'
import { tidy } from '../today/PlanRows'
import { EQUIPMENT_LABEL, ExercisePanel } from './ExercisePanel'
import { useTraining, type TrainingData } from './TrainingLayout'

export function ExercisesPage() {
  return <Library {...useTraining()} />
}

/** Most recently trained first; sessions arrive newest first. */
function byRecency(exercises: Exercise[], sessions: Session[]): Exercise[] {
  const order = sessions.flatMap((s) => [...s.exercises.filter((e) => e.sets.length > 0).map((e) => e.exerciseId), ...(s.cardio ? [s.cardio.exerciseId] : [])])
  const rank = (id: string) => {
    const index = order.indexOf(id)
    return index < 0 ? order.length : index
  }
  return [...exercises].sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name))
}

function Library({ exercises, sessions }: TrainingData) {
  const { id } = useParams()
  const selected = exercises.find((e) => e.id === id)
  const panel = useRef<HTMLDivElement>(null)

  // On narrow screens the details sit above the list, so bring them into view.
  // On wide ones they stay beside it, scrolling inside themselves when taller than the window.
  useEffect(() => {
    const details = panel.current
    if (!id || !details) return
    // A panel taller than the window is read from its top.
    const tall = details.offsetHeight > window.innerHeight - 80
    details.scrollIntoView?.({ block: tall ? 'start' : 'nearest' })
  }, [id])

  const targetText = (exercise: Exercise) => {
    if (exercise.equipment === 'cardio') return 'distance'
    const result = recommend(exercise, exerciseHistory(sessions, exercise.id))
    return result ? formatTarget(result.target, exercise.equipment) : '3 × 10'
  }

  return (
    <div className={`grid items-start gap-4 ${id ? 'xl:grid-cols-[minmax(0,1fr)_24rem]' : ''}`}>
      {id && (
        <div ref={panel} className="xl:sticky xl:top-17 xl:order-last xl:max-h-[calc(100dvh-5.25rem)] xl:overflow-y-auto">
          {selected ? <ExercisePanel exercise={selected} sessions={sessions} /> : <EmptyState title="Exercise not found">Pick one from the list.</EmptyState>}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
        {byRecency(exercises, sessions).map((exercise) => (
          <li key={exercise.id}>
            <Link
              to={`/training/exercises/${exercise.id}`}
              aria-current={exercise.id === id ? 'page' : undefined}
              className="flex h-full flex-col gap-2 rounded-[14px] border border-line bg-surface p-3 hover:border-line-strong aria-[current=page]:border-text md:rounded-[18px]"
            >
              <span aria-hidden className="block h-32 rounded-xl bg-bg p-2">
                <MuscleFigure
                  view="both"
                  title={exercise.name}
                  highlight={exerciseHighlight(exercise)}
                />
              </span>
              <span className="text-sm font-medium">{exercise.name}</span>
              <span className="text-xs text-pretty text-muted">{EQUIPMENT_LABEL[exercise.equipment]} · {tidy(targetText(exercise))}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
