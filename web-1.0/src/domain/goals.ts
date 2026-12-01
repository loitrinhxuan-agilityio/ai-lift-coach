import { countedSessions, sessionsInRange, workingSets } from './calc'
import { addDays, toUtc, weekStart } from './dates'
import { recentDays } from './food'
import type { Benchmark, BodyReading, Goal, Habit, IsoDate, Meal, Session } from './types'

export interface Result {
  date: IsoDate
  value: number
  /** The session it came from, if any. */
  sessionId?: string
}

/** The best of each finished session for a lift or an activity, oldest first. */
function perSession(sessions: Session[], pick: (session: Session) => number | undefined): Result[] {
  return sessions
    .filter((session) => session.end !== null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((session) => {
      const value = pick(session)
      return value === undefined ? [] : [{ date: session.date, value, sessionId: session.id }]
    })
}

const timeFor = (exerciseId: string, distanceKm: number) => (s: Session) =>
  s.cardio?.exerciseId === exerciseId && s.cardio.distanceKm === distanceKm ? s.cardio.seconds : undefined

const bestOfLift = (exerciseId: string, of: 'weight' | 'reps') => (s: Session) => {
  const sets = s.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => workingSets(e.sets))
  return sets.length === 0 ? undefined : Math.max(...sets.map((set) => set[of]))
}

/** Every record that measures a goal, oldest first. */
export function goalSeries(goal: Goal, sessions: Session[], readings: BodyReading[]): Result[] {
  if (goal.kind === 'bodyfat') {
    return [...readings]
      .sort((a, b) => a.date.localeCompare(b.date))
      .flatMap((r) => (r.bodyFatPct === undefined ? [] : [{ date: r.date, value: r.bodyFatPct }]))
  }
  return perSession(sessions, goal.kind === 'lift' ? bestOfLift(goal.exerciseId!, 'weight') : timeFor(goal.exerciseId!, goal.distanceKm!))
}

export interface GoalStatus {
  now: number | null
  /** The date of the record behind `now`. */
  date: IsoDate | null
  /** How much of the way from start to target is done, 0 to 1. */
  fraction: number
  status: 'reached' | 'on pace' | 'behind' | 'no data'
}

const days = (from: IsoDate, to: IsoDate) => (toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000

/** Now is the latest scan, the heaviest lift or the fastest time. Pace is measured in a straight line to the due date. */
export function goalStatus(goal: Goal, sessions: Session[], readings: BodyReading[], today: IsoDate): GoalStatus {
  const records = goalSeries(goal, sessions, readings).filter((r) => r.date <= today)
  if (records.length === 0) return { now: null, date: null, fraction: 0, status: 'no data' }
  const record = goal.kind === 'bodyfat'
    ? records[records.length - 1]
    : records.reduce((best, r) => ((goal.kind === 'time' ? r.value <= best.value : r.value >= best.value) ? r : best))
  const fraction = Math.min(1, Math.max(0, (record.value - goal.start) / (goal.target - goal.start)))
  const expected = days(goal.setOn, today) / days(goal.setOn, goal.due)
  const status = fraction >= 1 ? 'reached' : fraction >= expected - 0.05 ? 'on pace' : 'behind'
  return { now: record.value, date: record.date, fraction, status }
}

export interface HabitWeek {
  start: IsoDate
  done: number
  met: boolean
  current: boolean
}

/** The last twelve weeks, oldest first; the last one is still under way. */
export function habitWeeks(habit: Habit, sessions: Session[], meals: Meal[], today: IsoDate): HabitWeek[] {
  const thisWeek = weekStart(today)
  return Array.from({ length: 12 }, (_, i) => {
    const start = addDays(thisWeek, 7 * (i - 11))
    const done = habit.kind === 'sessions'
      ? countedSessions(sessionsInRange(sessions, start, addDays(start, 6))).length
      : recentDays(meals, addDays(start, 6), 7).filter((day) => day.date <= today && day.protein >= habit.grams!).length
    return { start, done, met: done >= habit.perWeek, current: start === thisWeek }
  })
}

/** Every result of a benchmark, oldest first, with the best one marked. */
export function benchmarkResults(benchmark: Benchmark, sessions: Session[]): (Result & { best: boolean })[] {
  const time = benchmark.measure === 'time'
  const results = perSession(sessions, time ? timeFor(benchmark.exerciseId, benchmark.distanceKm!) : bestOfLift(benchmark.exerciseId, 'reps'))
  if (results.length === 0) return []
  const best = (time ? Math.min : Math.max)(...results.map((r) => r.value))
  const first = results.findIndex((r) => r.value === best)
  return results.map((r, i) => ({ ...r, best: i === first }))
}
