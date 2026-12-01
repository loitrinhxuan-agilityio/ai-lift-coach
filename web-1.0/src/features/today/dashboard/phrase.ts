import { currentPosition } from '../../../domain/calc'
import { formatLoad } from '../../../domain/format'
import type { DayState, Exercise, Session } from '../../../domain/types'

/** A phrase to paste to Claude. It never states reps or feelings the person has not given. */
export function suggestedPhrase(day: DayState, sessions: Session[], exercises: Exercise[]): string {
  if (day.state === 'before') return 'What should I lift today, and why?'
  if (day.state === 'after') return 'How did today’s workout compare with last time?'
  const session = sessions.find((s) => s.id === day.sessionId)
  const position = day.state === 'during' && session ? currentPosition(session) : null
  if (!session || !position) return 'What should I train next?'
  const logged = session.exercises[position.exerciseIndex]
  const exercise = exercises.find((e) => e.id === logged.exerciseId)!
  const load = exercise.equipment === 'bodyweight' && logged.target.weight === 0 ? '' : ` ${formatLoad(logged.target.weight, exercise.equipment)}`
  return `${exercise.name}${load}, set ${position.setNumber}: I did __ reps`
}
