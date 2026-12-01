import { exerciseHistory } from '../../domain/calc'
import { recommend } from '../../domain/coaching'
import { addDays, toUtc } from '../../domain/dates'
import type { BodyReading, IsoDate, PlannedExercise, Profile, Program, Session, SessionExercise, Target } from '../../domain/types'
import { exercises } from './exercises'

export const profile: Profile = {
  name: 'Sam', startDate: '2026-09-07', weeklySessions: 4, weeklyMinutes: 240,
  agent: { name: 'Claude', lastHeard: 'yesterday, 19:05' },
}
export const program: Program = { name: 'Upper / Lower Base', week: 13, weeks: 16, phase: 'Build' }

/** Weekly measurements, with a body scan every sixth week. */
export const bodyReadings: BodyReading[] = Array.from({ length: 13 }, (_, i) => {
  const scan = i % 6 === 0
  const n = i / 6
  return {
    date: addDays('2026-09-07', 7 * i),
    weightKg: Math.round((84 - 0.15 * i) * 10) / 10,
    waistCm: 88 - Math.floor(i / 2) * 0.5,
    restingHr: 62 - Math.floor(i / 3),
    ...(scan ? { bodyFatPct: 21 - n, muscleKg: Math.round((34.8 + 0.6 * n) * 10) / 10, visceralFat: 9 - n, bmrKcal: 1720 + 15 * n } : {}),
    source: scan ? 'Body scan' : 'Claude',
  }
})

export interface Template {
  name: string
  minutes: number
  lifts: [exerciseId: string, startWeight: number][]
}

/** Keyed by UTC weekday. */
export const templates: Record<number, Template> = {
  1: { name: 'Upper A', minutes: 60, lifts: [['bench-press', 40], ['barbell-row', 40], ['dumbbell-shoulder-press', 12], ['lat-pulldown', 40]] },
  2: { name: 'Lower A', minutes: 55, lifts: [['back-squat', 60], ['romanian-deadlift', 50], ['leg-press', 80], ['calf-raise', 40]] },
  4: { name: 'Upper B', minutes: 55, lifts: [['overhead-press', 25], ['pull-up', 0], ['dumbbell-bench-press', 16], ['cable-curl', 15]] },
}

/** Dates on which a lift falls short, so the history shows a hold and a deload. */
const misses: Record<string, IsoDate[]> = {
  'bench-press': ['2026-11-30'],
  'back-squat': ['2026-11-17', '2026-11-24'],
}

export const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]))

/** Targets for a template, from the finished sessions given. */
export function planExercises(template: Template, history: Session[]): PlannedExercise[] {
  return template.lifts.flatMap(([exerciseId]) => {
    const result = recommend(exerciseById.get(exerciseId)!, exerciseHistory(history, exerciseId))
    return result ? [{ exerciseId, target: result.target, reason: result.reason }] : []
  })
}

export function clock(startMinutes: number, addMinutes: number): string {
  const total = (startMinutes + addMinutes) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function strengthSession(date: IsoDate, template: Template, history: Session[], index: number): Session {
  let missed = false
  const logged: SessionExercise[] = template.lifts.map(([exerciseId, startWeight]) => {
    const target: Target =
      recommend(exerciseById.get(exerciseId)!, exerciseHistory(history, exerciseId))?.target
      ?? { sets: 3, reps: 10, weight: startWeight }
    const miss = misses[exerciseId]?.includes(date) ?? false
    missed ||= miss
    const sets = Array.from({ length: target.sets }, (_, i) => ({
      reps: miss ? target.reps - i : target.reps,
      weight: target.weight,
    }))
    return { exerciseId, target, sets }
  })
  return {
    id: `s-${date}`, date, start: '18:00', end: clock(18 * 60, 55 + (index % 3) * 5), kind: 'strength',
    name: template.name, exercises: logged, kcal: 240 + (index % 5) * 10,
    effort: missed ? 'allOut' : index % 2 === 0 ? 'good' : 'hard', feel: missed ? 'ok' : 'good',
    source: 'Claude', confirmed: true,
  }
}

function runSession(date: IsoDate, index: number): Session {
  const seconds = 1800 - 12 * index
  return {
    id: `s-${date}`, date, start: '08:00', end: clock(8 * 60, Math.round(seconds / 60)), kind: 'outdoor',
    name: 'Easy run', exercises: [], cardio: { exerciseId: 'running', distanceKm: 5, seconds },
    kcal: 360 + (index % 3) * 5, effort: 'good', feel: 'good', source: 'Claude', confirmed: true,
  }
}

/** Every session before today, oldest first. */
export function seedHistory(): Session[] {
  const history: Session[] = []
  let runs = 0
  for (let date = '2026-09-07'; date <= '2026-11-30'; date = addDays(date, 1)) {
    const weekday = toUtc(date).getUTCDay()
    if (templates[weekday]) history.push(strengthSession(date, templates[weekday], history, history.length))
    if (weekday === 6) history.push(runSession(date, runs++))
  }
  return history
}
