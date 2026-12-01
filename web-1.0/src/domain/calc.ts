import { addDays, toUtc, weekStart } from './dates'
import type { BodyReading, Exercise, ExerciseEntry, IsoDate, LiftSet, Muscle, Session } from './types'

export function workingSets(sets: LiftSet[]): LiftSet[] {
  return sets.filter((set) => !set.warmup)
}

/** Epley estimate. */
export function e1rm(weight: number, reps: number): number {
  return weight * (1 + reps / 30)
}

export function volumeKg(session: Session): number {
  return session.exercises
    .flatMap((exercise) => workingSets(exercise.sets))
    .reduce((sum, set) => sum + set.weight * set.reps, 0)
}

export function totalVolumeKg(sessions: Session[]): number {
  return sessions.reduce((sum, session) => sum + volumeKg(session), 0)
}

const clockMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function sessionMinutes(session: Session): number {
  if (session.end === null) return 0
  // A session may end after midnight.
  return (clockMinutes(session.end) - clockMinutes(session.start) + 1440) % 1440
}

export function totalMinutes(sessions: Session[]): number {
  return sessions.reduce((sum, session) => sum + sessionMinutes(session), 0)
}

export function sessionsInRange(sessions: Session[], from: IsoDate, to: IsoDate): Session[] {
  return sessions.filter((session) => session.date >= from && session.date <= to)
}

/** Finished sessions, and one in progress once it has a set. Every screen counts with this rule. */
export function countedSessions(sessions: Session[]): Session[] {
  return sessions.filter((s) => s.end !== null || s.exercises.some((logged) => logged.sets.length > 0))
}

export type MuscleSets = Partial<Record<Muscle, { main: number; helping: number }>>

export function muscleSets(sessions: Session[], exercises: Exercise[]): MuscleSets {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const result: MuscleSets = {}
  const add = (muscle: Muscle, kind: 'main' | 'helping', count: number) => {
    const entry = (result[muscle] ??= { main: 0, helping: 0 })
    entry[kind] += count
  }
  for (const session of sessions) {
    for (const logged of session.exercises) {
      const exercise = byId.get(logged.exerciseId)
      const count = workingSets(logged.sets).length
      if (!exercise || count === 0) continue
      exercise.main.forEach((muscle) => add(muscle, 'main', count))
      exercise.also.forEach((muscle) => add(muscle, 'helping', count))
    }
  }
  return result
}

/** Consecutive weeks with a session. An empty current week does not break the streak. */
export function weekStreak(sessions: Session[], today: IsoDate): { current: number; best: number } {
  const trained = new Set(sessions.map((session) => weekStart(session.date)))
  let best = 0
  for (const week of trained) {
    if (trained.has(addDays(week, -7))) continue
    let length = 1
    while (trained.has(addDays(week, 7 * length))) length++
    best = Math.max(best, length)
  }
  let week = weekStart(today)
  if (!trained.has(week)) week = addDays(week, -7)
  let current = 0
  while (trained.has(week)) {
    current++
    week = addDays(week, -7)
  }
  return { current, best }
}

export interface BestLift {
  e1rm: number
  weight: number
  reps: number
  date: IsoDate
}

/** Weighted sets compare by estimated max; sets without weight compare by reps. */
function beats(a: BestLift, b: BestLift): boolean {
  return a.e1rm > b.e1rm || (a.weight === 0 && b.weight === 0 && a.reps > b.reps)
}

export function bestLifts(sessions: Session[]): Record<string, BestLift> {
  const best: Record<string, BestLift> = {}
  for (const session of [...sessions].sort((a, b) => a.date.localeCompare(b.date))) {
    for (const logged of session.exercises) {
      for (const { weight, reps } of workingSets(logged.sets)) {
        if (reps <= 0) continue
        const candidate = { e1rm: e1rm(Math.max(0, weight), reps), weight, reps, date: session.date }
        const current = best[logged.exerciseId]
        if (!current || beats(candidate, current)) best[logged.exerciseId] = candidate
      }
    }
  }
  return best
}

/** The heaviest working set of a lift; ties go to more reps, then the later day. */
export function heaviestSet(sessions: Session[], exerciseId: string): { weight: number; reps: number; date: IsoDate } | null {
  const sets = sessions.flatMap((session) =>
    session.exercises
      .filter((logged) => logged.exerciseId === exerciseId)
      .flatMap((logged) => workingSets(logged.sets).map(({ weight, reps }) => ({ weight, reps, date: session.date }))),
  )
  sets.sort((a, b) => b.weight - a.weight || b.reps - a.reps || b.date.localeCompare(a.date))
  return sets[0] ?? null
}

/** Lifts whose best in the range beats a best from before it. A first-ever lift is not a new best. */
export function newBestCount(sessions: Session[], from: IsoDate, to: IsoDate): number {
  const before = bestLifts(sessions.filter((session) => session.date < from))
  const within = bestLifts(sessionsInRange(sessions, from, to))
  return Object.entries(within).filter(([id, best]) => before[id] && beats(best, before[id])).length
}

export interface TrainingLoad {
  ratio: number
  weeklyBaselineKg: number
  band: 'low' | 'building' | 'pushing' | 'risky'
}

export function trainingLoad(sessions: Session[], today: IsoDate): TrainingLoad | null {
  const recent = totalVolumeKg(sessionsInRange(sessions, addDays(today, -6), today))
  const baseline = totalVolumeKg(sessionsInRange(sessions, addDays(today, -34), addDays(today, -7))) / 4
  if (baseline === 0) return null
  const ratio = recent / baseline
  const band = ratio < 0.8 ? 'low' : ratio <= 1.3 ? 'building' : ratio <= 1.5 ? 'pushing' : 'risky'
  return { ratio, weeklyBaselineKg: baseline, band }
}

export function weightAverage(readings: BodyReading[], date: IsoDate): number | null {
  const from = addDays(date, -6)
  const values = readings.filter((r) => r.date >= from && r.date <= date).flatMap((r) => (r.weightKg === undefined ? [] : [r.weightKg]))
  return values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length
}

/** Logged entries for one exercise from finished sessions, oldest first. */
export function exerciseHistory(sessions: Session[], exerciseId: string): ExerciseEntry[] {
  return sessions
    .filter((session) => session.end !== null)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
    .flatMap((session) =>
      session.exercises
        .filter((logged) => logged.exerciseId === exerciseId && logged.sets.length > 0)
        .map(({ target, sets }) => ({ date: session.date, target, sets })),
    )
}

export function currentPosition(session: Session): { exerciseIndex: number; setNumber: number } | null {
  for (const [exerciseIndex, logged] of session.exercises.entries()) {
    const done = workingSets(logged.sets).length
    if (done < logged.target.sets) return { exerciseIndex, setNumber: done + 1 }
  }
  return null
}

export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]

export function platesPerSide(total: number, bar = 20): number[] {
  let side = (total - bar) / 2
  const plates: number[] = []
  for (const plate of PLATES) {
    while (side >= plate - 1e-9) {
      plates.push(plate)
      side -= plate
    }
  }
  return plates
}

export type WeekState = 'before' | 'trained' | 'rest' | 'future'

/** One entry per Monday in today's year. */
export function yearWeeks(sessions: Session[], startDate: IsoDate, today: IsoDate): { start: IsoDate; state: WeekState }[] {
  const year = today.slice(0, 4)
  const trained = new Set(sessions.map((session) => weekStart(session.date)))
  let start = weekStart(`${year}-01-01`)
  if (!start.startsWith(year)) start = addDays(start, 7)
  const weeks: { start: IsoDate; state: WeekState }[] = []
  for (; start.startsWith(year); start = addDays(start, 7)) {
    const state: WeekState =
      start > weekStart(today) ? 'future'
      : trained.has(start) ? 'trained'
      : start < weekStart(startDate) ? 'before'
      : 'rest'
    weeks.push({ start, state })
  }
  return weeks
}

/** Working sets that reached both the target reps and weight, against all planned sets. */
export function targetSetsHit(session: Session): { hit: number; planned: number } {
  return session.exercises.reduce(
    (total, { target, sets }) => {
      const reached = workingSets(sets).filter((set) => set.reps >= target.reps && set.weight >= target.weight).length
      return { hit: total.hit + Math.min(reached, target.sets), planned: total.planned + target.sets }
    },
    { hit: 0, planned: 0 },
  )
}

export type MuscleHighlight = Partial<Record<Muscle, 'main' | 'also'>>

export function exerciseHighlight({ main, also }: Exercise): MuscleHighlight {
  return Object.fromEntries([...also.map((m) => [m, 'also'] as const), ...main.map((m) => [m, 'main'] as const)])
}

export function muscleHighlight(sets: MuscleSets): MuscleHighlight {
  return Object.fromEntries(Object.entries(sets).map(([muscle, s]) => [muscle, s.main > 0 ? 'main' : 'also']))
}

/** Lifts whose best estimate now beats the best of their first session. */
export function improvedLiftCount(sessions: Session[]): number {
  const oldestFirst = [...sessions].sort((a, b) => a.date.localeCompare(b.date))
  const seen = new Set<string>()
  const opening = oldestFirst.map((session) => ({
    ...session,
    exercises: session.exercises.filter((logged) => {
      if (seen.has(logged.exerciseId) || logged.sets.length === 0) return false
      seen.add(logged.exerciseId)
      return true
    }),
  }))
  const first = bestLifts(opening)
  return Object.entries(bestLifts(sessions)).filter(([id, best]) => first[id] && beats(best, first[id])).length
}

export interface Point {
  date: IsoDate
  value: number
}

/** Mondays of the last `count` weeks, oldest first, ending with this week. */
function recentWeeks(today: IsoDate, count: number): IsoDate[] {
  return Array.from({ length: count }, (_, i) => addDays(weekStart(today), -7 * (count - 1 - i)))
}

export function weeklyVolume(sessions: Session[], today: IsoDate, count = 8): Point[] {
  return recentWeeks(today, count).map((date) => ({ date, value: totalVolumeKg(sessionsInRange(sessions, date, addDays(date, 6))) }))
}

export function weeklyNewBests(sessions: Session[], today: IsoDate, count = 8): Point[] {
  return recentWeeks(today, count).map((date) => ({ date, value: newBestCount(sessions, date, addDays(date, 6)) }))
}

/** The heaviest working weight of a lift in each of its last `count` sessions, oldest first. */
export function topSetSeries(sessions: Session[], exerciseId: string, count = 8): Point[] {
  return [...sessions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((session) => {
      const weights = session.exercises
        .filter((logged) => logged.exerciseId === exerciseId)
        .flatMap((logged) => workingSets(logged.sets).map((set) => set.weight))
      return weights.length > 0 ? [{ date: session.date, value: Math.max(...weights) }] : []
    })
    .slice(-count)
}

/** Whether the week's sessions keep up with an even spread over the days already past. */
export function sessionPace(done: number, weekly: number, today: IsoDate): 'met' | 'onTrack' | 'behind' {
  if (done >= weekly) return 'met'
  const daysPast = (toUtc(today).getUTCDay() + 6) % 7
  return done >= Math.round((weekly * daysPast) / 7) ? 'onTrack' : 'behind'
}
