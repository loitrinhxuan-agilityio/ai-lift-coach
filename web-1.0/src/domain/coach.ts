import { countedSessions, exerciseHistory, newBestCount, sessionsInRange, totalMinutes, totalVolumeKg, trainingLoad, type TrainingLoad } from './calc'
import { recommend } from './coaching'
import { addDays, weekStart } from './dates'
import { recentDays } from './food'
import { formatDay, formatKg } from './format'
import type { DayState, Exercise, Habit, IsoDate, Meal, Session } from './types'

export const LOAD_WORDS: Record<TrainingLoad['band'], string> = {
  low: 'lighter than usual',
  building: 'about usual',
  pushing: 'heavier than usual',
  risky: 'much heavier than usual',
}

/** The week's lifting against the weeks before. Whole days only: today counts once its workout is finished. */
export function currentLoad(sessions: Session[], today: IsoDate): (TrainingLoad & { end: IsoDate }) | null {
  const trained = sessions.some((s) => s.date === today && s.end !== null)
  const end = trained ? today : addDays(today, -1)
  const load = trainingLoad(sessions, end)
  return load && { ...load, end }
}

export function loadDetail({ ratio, end }: { ratio: number; end: IsoDate }): string {
  return `${Math.round(ratio * 100)}% of your weekly average from the 4 weeks before, in the 7 days to ${formatDay(end)}. Runs are not counted.`
}

export interface StepBack {
  exerciseId: string
  title: string
  detail: string
}

/** Planned lifts still to be done whose next target is lower: the same advice as the exercise screen. */
export function stepBacks(day: DayState, sessions: Session[], exercises: Exercise[]): StepBack[] {
  const open = sessions.find((s) => s.date === day.today && s.end === null)
  const doneToday = new Set(open?.exercises.filter((e) => e.sets.length >= e.target.sets).map((e) => e.exerciseId))
  return (day.plan?.exercises ?? []).flatMap((planned): StepBack[] => {
    if (doneToday.has(planned.exerciseId)) return []
    const exercise = exercises.find((e) => e.id === planned.exerciseId)!
    const result = recommend(exercise, exerciseHistory(sessions, exercise.id))
    if (result?.action !== 'deload') return []
    const bodyweight = exercise.equipment === 'bodyweight'
    const target = bodyweight ? `${result.target.reps} reps` : `${formatKg(result.target.weight)} kg`
    return [{
      exerciseId: exercise.id,
      title: `${exercise.name}: lower the ${bodyweight ? 'reps' : 'weight'} to ${target}`,
      detail: 'Missed twice in a row. See its history.',
    }]
  })
}

export interface WeekRecap {
  from: IsoDate
  to: IsoDate
  sessions: number
  volumeKg: number
  volumeBeforeKg: number
  minutes: number
  newBests: number
  /** Null without a protein habit, or when no meal was logged that week. */
  protein: { days: number; grams: number; perWeek: number } | null
}

/** The full week before this one. */
export function lastWeek(sessions: Session[], meals: Meal[], habits: Habit[], today: IsoDate): WeekRecap {
  const from = addDays(weekStart(today), -7)
  const to = addDays(from, 6)
  const week = sessionsInRange(sessions, from, to)
  const habit = habits.find((h) => h.kind === 'protein')
  const logged = meals.some((m) => m.date >= from && m.date <= to)
  return {
    from,
    to,
    sessions: countedSessions(week).length,
    volumeKg: totalVolumeKg(week),
    volumeBeforeKg: totalVolumeKg(sessionsInRange(sessions, addDays(from, -7), addDays(from, -1))),
    minutes: totalMinutes(week),
    newBests: newBestCount(sessions, from, to),
    protein: habit && logged
      ? { days: recentDays(meals, to, 7).filter((d) => d.protein >= habit.grams!).length, grams: habit.grams!, perWeek: habit.perWeek }
      : null,
  }
}
