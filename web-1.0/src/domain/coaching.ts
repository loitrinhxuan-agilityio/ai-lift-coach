import { workingSets } from './calc'
import { formatDay, formatKg, plural } from './format'
import type { Equipment, Exercise, ExerciseEntry, Recommendation, Target } from './types'

export function weightStep(equipment: Equipment): number {
  return equipment === 'dumbbell' ? 2 : 2.5
}

interface Judged {
  entry: ExerciseEntry
  weight: number
  reps: number[]
  reached: number
  hit: boolean
}

function judge(entry: ExerciseEntry): Judged {
  const sets = workingSets(entry.sets)
  const weight = Math.max(...sets.map((set) => set.weight))
  const reached = sets.filter((set) => set.weight === weight && set.reps >= entry.target.reps).length
  return { entry, weight, reps: sets.map((set) => set.reps), reached, hit: reached >= entry.target.sets }
}

/** What was lifted in the two missed sessions, said once when they match. */
function missedText(first: Judged, last: Judged, bodyweight: boolean): string {
  const load = (item: Judged) => (bodyweight ? '' : ` at ${formatKg(item.weight)} kg`)
  const [a, b] = [first, last].map((item) => item.reps.join(', '))
  const [from, to] = [first, last].map((item) => formatDay(item.entry.date))
  if (a === b && load(first) === load(last)) return `${a} reps${load(last)} on ${from} and ${to}`
  return `${a} reps${load(first)} on ${from}, then ${b}${load(last)} on ${to}`
}

function stepBackText(change: number, target: Target, bodyweight: boolean): string {
  const to = bodyweight ? plural(target.reps, 'rep') : `${formatKg(target.weight)} kg`
  if (change === 0) return `Stay at ${to}, the smallest step.`
  const by = bodyweight ? plural(-change, 'rep') : `${formatKg(-change)} kg`
  return `Down ${by} to ${to}.`
}

/** Next target from history (oldest first). Null for cardio or when nothing has been logged. */
export function recommend(exercise: Exercise, history: ExerciseEntry[]): Recommendation | null {
  if (exercise.equipment === 'cardio') return null
  const judged = history.filter((entry) => workingSets(entry.sets).length > 0).map(judge)
  if (judged.length === 0) return null

  // A second miss in a row is a deload; the count then starts again.
  let misses = 0
  let deload = false
  let previousMiss = judged[0]
  let firstOfPair = judged[0]
  for (const item of judged) {
    deload = false
    if (item.hit) {
      misses = 0
      continue
    }
    misses++
    if (misses === 2) {
      deload = true
      firstOfPair = previousMiss
      misses = 0
    }
    previousMiss = item
  }

  const last = judged[judged.length - 1]
  const { sets, reps } = last.entry.target
  const bodyweight = exercise.equipment === 'bodyweight'
  const step = weightStep(exercise.equipment)
  const load = bodyweight ? '' : ` at ${formatKg(last.weight)} kg`
  const date = formatDay(last.entry.date)

  if (last.hit) {
    const target = bodyweight
      ? { sets, reps: reps + 1, weight: last.weight }
      : { sets, reps, weight: last.weight + step }
    const change = bodyweight ? 'Add 1 rep.' : `Add ${formatKg(step)} kg.`
    const moved = bodyweight ? 1 : step
    return { action: 'increase', target, change: moved, reason: `All ${sets} sets reached ${reps} reps${load} on ${date}. ${change}` }
  }

  if (deload) {
    const lowerReps = Math.max(1, Math.floor(reps * 0.9 + 1e-9))
    const lowerWeight = Math.max(step, Math.floor((last.weight * 0.9) / step + 1e-9) * step)
    const target = bodyweight ? { sets, reps: lowerReps, weight: last.weight } : { sets, reps, weight: lowerWeight }
    const moved = bodyweight ? lowerReps - reps : lowerWeight - last.weight
    return { action: 'deload', target, change: moved, reason: `Missed twice in a row: ${missedText(firstOfPair, last, bodyweight)}. ${stepBackText(moved, target, bodyweight)}` }
  }

  const stay = bodyweight ? `Stay at ${reps} reps.` : `Stay at ${formatKg(last.weight)} kg.`
  const done = `${last.reached} of ${sets} sets reached ${reps} reps${load} on ${date} (${last.reps.join(', ')}).`
  return { action: 'hold', target: { sets, reps, weight: last.weight }, change: 0, reason: `${done} ${stay}` }
}
