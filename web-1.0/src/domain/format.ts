import { toUtc } from './dates'
import type { Effort, Equipment, Feel, IsoDate, LiftSet, Muscle, Target } from './types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatKg(n: number): string {
  return String(Math.round(n * 100) / 100)
}

export function formatDay(date: IsoDate): string {
  const d = toUtc(date)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/** For dates far enough away that the year matters. */
export function formatDayYear(date: IsoDate): string {
  return `${formatDay(date)} ${toUtc(date).getUTCFullYear()}`
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function formatWeekday(date: IsoDate): string {
  return WEEKDAYS[toUtc(date).getUTCDay()]
}

/** A length of time in words that cannot be read as minutes:seconds. */
export function formatSpan(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function formatPace(seconds: number, km: number): string {
  return formatDuration(seconds / km)
}

export const EFFORT_LABEL: Record<Effort, string> = { easy: 'Easy', good: 'Good', hard: 'Hard', allOut: 'All out' }
export const FEEL_LABEL: Record<Feel, string> = { bad: 'Bad', ok: 'OK', good: 'Good', great: 'Great' }

export function formatLoad(weight: number, equipment: Equipment): string {
  if (equipment === 'bodyweight') return weight > 0 ? `${formatKg(weight)} kg added` : 'bodyweight'
  return `${formatKg(weight)} kg${equipment === 'dumbbell' ? ' per hand' : ''}`
}

/** " at 75 kg", or nothing for an unloaded bodyweight lift. */
const atLoad = (weight: number, equipment: Equipment) =>
  equipment === 'bodyweight' && weight === 0 ? '' : ` at ${formatLoad(weight, equipment)}`

export function formatTarget({ sets, reps, weight }: Target, equipment: Equipment): string {
  return `${sets} × ${reps}${atLoad(weight, equipment)}`
}

/** For example "10 reps at 75 kg". */
export function formatRepsAt(reps: number, weight: number, equipment: Equipment): string {
  return `${plural(reps, 'rep')}${atLoad(weight, equipment)}`
}

/** What was done in a lift: "10, 9, 8 reps at 85 kg", or set by set when the weight changed. */
export function formatDone(sets: LiftSet[], equipment: Equipment): string {
  if (sets.length === 0) return 'No sets logged'
  if (sets.every((set) => set.weight === sets[0].weight)) {
    return `${sets.map((set) => set.reps).join(', ')} reps${atLoad(sets[0].weight, equipment)}`
  }
  return sets.map((set) => formatRepsAt(set.reps, set.weight, equipment)).join(', ')
}

export const MUSCLE_LABEL: Record<Muscle, string> = {
  chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs',
  upperBack: 'Upper back', lats: 'Lats', lowerBack: 'Lower back', glutes: 'Glutes', quads: 'Quads',
  hamstrings: 'Hamstrings', calves: 'Calves', adductors: 'Adductors',
}

export function formatRange(from: IsoDate, to: IsoDate): string {
  const start = from.slice(0, 7) === to.slice(0, 7) ? String(toUtc(from).getUTCDate()) : formatDay(from)
  return `${start} – ${formatDay(to)}`
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}
