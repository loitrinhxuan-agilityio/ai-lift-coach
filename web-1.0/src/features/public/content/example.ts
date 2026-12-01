/*
 * The examples on the public pages: the demo's invented log, run through the app's own
 * coaching rules, so a weight shown here matches the same weight inside the app.
 */
import { exerciseById, planExercises, seedHistory, templates } from '../../../data/seed/history'
import { exercises } from '../../../data/seed/exercises'
import { exerciseHistory, workingSets } from '../../../domain/calc'
import { recommend } from '../../../domain/coaching'
import { DEMO_TODAY, toUtc } from '../../../domain/dates'
import { formatDay } from '../../../domain/format'
import type { PlannedExercise, PlannedWorkout, Recommendation } from '../../../domain/types'

export { exercises, exerciseById }

export const history = seedHistory()

const template = templates[toUtc(DEMO_TODAY).getUTCDay()]

/** Today's planned workout in the demo. */
export const plan: PlannedWorkout = {
  date: DEMO_TODAY,
  name: template.name,
  minutes: template.minutes,
  exercises: planExercises(template, history),
}

export const squat: PlannedExercise = plan.exercises.find((e) => e.exerciseId === 'back-squat')!

/** What the rules say next time, if today's sets of a planned lift went like this. */
export function nextAfter({ exerciseId, target }: PlannedExercise, reps: number[]): Recommendation {
  const today = { date: DEMO_TODAY, target, sets: reps.map((count) => ({ reps: count, weight: target.weight })) }
  return recommend(exerciseById.get(exerciseId)!, [...exerciseHistory(history, exerciseId), today])!
}

/** The heaviest working weight of each logged back squat session, oldest first. */
export const squatWeights = exerciseHistory(history, 'back-squat').map(({ date, sets }) => ({
  label: formatDay(date),
  value: Math.max(...workingSets(sets).map((set) => set.weight)),
}))
