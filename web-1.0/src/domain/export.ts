import { formatKg } from './format'
import type { BodyReading, Exercise, Meal, Session } from './types'

type Cell = string | number | undefined

function cell(value: Cell): string {
  if (value === undefined) return ''
  if (typeof value === 'number') return String(value)
  // A leading =, +, - or @ would be run as a formula by a spreadsheet.
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function toCsv(rows: Cell[][]): string {
  return rows.map((row) => `${row.map(cell).join(',')}\r\n`).join('')
}

const oldestFirst = <T extends { date: string }>(items: T[]) => [...items].sort((a, b) => a.date.localeCompare(b.date))

/** One row for each logged set, and one for each run or ride. */
export function setsCsv(sessions: Session[], exercises: Exercise[]): string {
  const name = (id: string) => exercises.find((e) => e.id === id)?.name ?? id
  const rows = oldestFirst(sessions).flatMap((s): Cell[][] => [
    ...s.exercises.flatMap((logged) =>
      logged.sets.map((set, i) => [s.date, s.name, name(logged.exerciseId), i + 1, Number(formatKg(set.weight)), set.reps, set.effort, undefined, undefined]),
    ),
    ...(s.cardio ? [[s.date, s.name, name(s.cardio.exerciseId), undefined, undefined, undefined, undefined, s.cardio.distanceKm, s.cardio.seconds]] : []),
  ])
  return toCsv([['date', 'session', 'exercise', 'set', 'weight_kg', 'reps', 'effort', 'distance_km', 'seconds'], ...rows])
}

export function mealsCsv(meals: Meal[]): string {
  return toCsv([
    ['date', 'time', 'meal', 'kcal', 'protein_g', 'carbs_g', 'fat_g', 'source'],
    ...oldestFirst(meals).map((m) => [m.date, m.time, m.name, m.kcal, m.protein, m.carbs, m.fat, m.source]),
  ])
}

export function readingsCsv(readings: BodyReading[]): string {
  return toCsv([
    ['date', 'weight_kg', 'waist_cm', 'body_fat_pct', 'muscle_kg', 'visceral_fat', 'bmr_kcal', 'resting_hr', 'source'],
    ...oldestFirst(readings).map((r) => [r.date, r.weightKg, r.waistCm, r.bodyFatPct, r.muscleKg, r.visceralFat, r.bmrKcal, r.restingHr, r.source]),
  ])
}
