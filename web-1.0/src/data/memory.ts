import { FIELD_LIMITS } from '../domain/body'
import { currentPosition } from '../domain/calc'
import { addDays, DEMO_TODAY, toUtc } from '../domain/dates'
import type { DemoState, Effort, PlannedWorkout, Session } from '../domain/types'
import { exercises } from './seed/exercises'
import { createPlanSettings } from './planSettings'
import { foodTargets, savedMeals as seedSavedMeals, seedMeals } from './seed/food'
import { aches as seedAches, benchmarks as seedBenchmarks, goals as seedGoals, habits as seedHabits } from './seed/goals'
import { bodyReadings, clock, planExercises, profile, program, seedHistory, templates } from './seed/history'
import type { LiftService } from './service'

const TODAY_ID = `s-${DEMO_TODAY}`
const START = '18:00'
const START_MINUTES = 18 * 60
const EFFORTS: Effort[] = ['easy', 'good', 'hard', 'allOut']

export function createMemoryService(options: { nowMs?: () => number; state?: DemoState } = {}): LiftService {
  const nowMs = options.nowMs ?? Date.now
  let history = seedHistory()
  let meals = seedMeals()
  let readings = structuredClone(bodyReadings)
  let savedMeals = structuredClone(seedSavedMeals)
  let aches = structuredClone(seedAches)
  let goals = structuredClone(seedGoals)
  let habits = structuredClone(seedHabits)
  let benchmarks = structuredClone(seedBenchmarks)
  const listeners = new Set<() => void>()
  let state: DemoState = 'before'
  let today: Session | null = null
  // Set when Claude recorded today's demo workout; otherwise its latest record says when it was last heard.
  let workoutHeard: string | null = null

  const heard = (): string => workoutHeard ?? latestHeard() ?? profile.agent.lastHeard

  const allSessions = () => (today ? [...history, today] : history)

  const planFor = (date: string): PlannedWorkout | null => {
    const template = templates[toUtc(date).getUTCDay()]
    if (!template) return null
    // Today's own sets never change today's targets.
    const earlier = allSessions().filter((session) => session.date < date)
    return { date, name: template.name, minutes: template.minutes, exercises: planExercises(template, earlier) }
  }

  const newSession = (): Session => {
    const plan = planFor(DEMO_TODAY)!
    return {
      id: TODAY_ID, date: DEMO_TODAY, start: START, end: null, startedAtMs: nowMs(), kind: 'strength',
      name: plan.name, kcal: 0, source: 'Claude', confirmed: false,
      exercises: plan.exercises.map(({ exerciseId, target }) => ({ exerciseId, target, sets: [] })),
    }
  }

  const finish = (session: Session) => {
    const minutes = Math.max(1, Math.round((nowMs() - (session.startedAtMs ?? nowMs())) / 60_000))
    const efforts = session.exercises.flatMap((e) => e.sets).flatMap((set) => (set.effort ? [set.effort] : []))
    session.end = clock(START_MINUTES, minutes)
    session.kcal = Math.round(minutes * 4.5)
    session.effort = [...efforts].sort((a, b) => EFFORTS.indexOf(b) - EFFORTS.indexOf(a))[0]
    state = 'after'
  }

  const changed = () => listeners.forEach((listener) => listener())

  const { hooks, methods, latestHeard } = createPlanSettings({
    get history() { return history },
    set history(value) { history = value },
    get today() { return today },
    get meals() { return meals },
    set meals(value) { meals = value },
    get readings() { return readings },
    set readings(value) { readings = value },
    get savedMeals() { return savedMeals },
    set savedMeals(value) { savedMeals = value },
    get aches() { return aches },
    set aches(value) { aches = value },
    get goals() { return goals },
    set goals(value) { goals = value },
    get habits() { return habits },
    set habits(value) { habits = value },
    get benchmarks() { return benchmarks },
    set benchmarks(value) { benchmarks = value },
    discardToday: () => {
      today = null
      state = 'before'
    },
    clear: () => {
      history = []
      today = null
      state = 'none'
      meals = []
      readings = []
      savedMeals = []
      aches = []
      goals = []
      habits = []
      benchmarks = []
    },
    lastHeard: () => heard(),
    nowMs,
    changed,
  })

  const build = (next: DemoState) => {
    // A deleted account has no day to rebuild.
    if (hooks.deleted()) return
    state = next
    today = null
    workoutHeard = null
    hooks.forgetSession(TODAY_ID)
    if (next !== 'during' && next !== 'after') return
    const session = newSession()
    if (next === 'during') {
      session.startedAtMs = nowMs() - 25 * 60_000
      const first = session.exercises[0]
      first.sets = [1, 2].map(() => ({ reps: first.target.reps, weight: first.target.weight }))
    } else {
      session.startedAtMs = nowMs() - 50 * 60_000
      for (const logged of session.exercises) {
        logged.sets = Array.from({ length: logged.target.sets }, () => ({ reps: logged.target.reps, weight: logged.target.weight, effort: 'good' as const }))
      }
    }
    today = session
    if (next === 'after') {
      finish(session)
      session.feel = 'good'
    }
    workoutHeard = `today, ${session.end ?? clock(START_MINUTES, 25)}`
    hooks.todayLogged(session)
  }

  const openSession = (): Session => {
    if (!today || today.end !== null) throw new Error('No workout is open')
    return today
  }

  const copy = <T>(value: T): Promise<T> => Promise.resolve(structuredClone(value))

  build(options.state ?? 'before')

  return {
    ...methods,
    getProfile: () => copy({ ...profile, agent: { ...profile.agent, lastHeard: heard() } }),
    listExercises: () => copy(exercises),
    listSessions: () =>
      copy([...allSessions()].sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start))),
    getSession: (id) => copy(allSessions().find((session) => session.id === id) ?? null),
    listBodyReadings: () => copy(readings),
    getGoal: () => (goals[0] ? copy(goals[0]) : Promise.reject(new Error('No goal is set'))),
    listGoals: () => copy(goals),
    listHabits: () => copy(habits),
    listBenchmarks: () => copy(benchmarks),
    listAches: () => copy(aches),
    listMeals: () => copy(meals),
    listSavedMeals: () => copy(savedMeals),
    getFoodTargets: () => copy(foodTargets),
    fixReading: async (date, field, value) => {
      const [min, max] = FIELD_LIMITS[field]
      if (!(value >= min && value <= max)) throw new Error(`Enter a number between ${min} and ${max}`)
      const reading = readings.find((r) => r.date === date)
      if (!reading) throw new Error('Reading not found')
      const before = reading[field]
      reading[field] = value
      hooks.fixed(date, field, before, value)
      changed()
    },
    deleteReading: async (date, field) => {
      const reading = readings.find((r) => r.date === date)
      if (!reading) throw new Error('Reading not found')
      const before = structuredClone(reading)
      if (field) delete reading[field]
      const empty = Object.keys(reading).every((key) => key === 'date' || key === 'source')
      if (!field || empty) readings = readings.filter((r) => r !== reading)
      hooks.deletedReading(reading, before, field)
      changed()
    },
    getProgram: () => copy(program),
    getDay: () =>
      copy({ state, today: DEMO_TODAY, plan: state === 'none' ? null : planFor(DEMO_TODAY), sessionId: today?.id ?? null }),
    getNextWorkout: async () => {
      for (let offset = 1; offset <= 7; offset++) {
        const plan = planFor(addDays(DEMO_TODAY, offset))
        if (plan) return structuredClone(plan)
      }
      return null
    },
    setDemoState: async (next) => {
      build(next)
      changed()
    },
    startSession: async () => {
      if (today && today.end === null) return structuredClone(today)
      if (state === 'after') throw new Error("Today's workout is already done")
      if (state === 'none') throw new Error('Nothing is planned today')
      today = { ...newSession(), source: 'you' }
      state = 'during'
      changed()
      return structuredClone(today)
    },
    logSet: async ({ reps, effort }) => {
      const session = openSession()
      if (!Number.isInteger(reps) || reps < 0 || reps > 100) throw new Error('Reps must be a whole number from 0 to 100')
      const position = currentPosition(session)
      if (!position) throw new Error('Every planned set is already logged')
      const logged = session.exercises[position.exerciseIndex]
      logged.sets.push({ reps, weight: logged.target.weight, ...(effort ? { effort } : {}) })
      session.source = 'you'
      if (!currentPosition(session)) finish(session)
      hooks.todayLogged(session)
      changed()
      return structuredClone(session)
    },
    finishSession: async () => {
      const session = openSession()
      if (session.exercises.every((logged) => logged.sets.length === 0)) {
        today = null
        state = 'before'
        changed()
        return null
      }
      finish(session)
      hooks.todayLogged(session)
      changed()
      return structuredClone(session)
    },
    confirmSession: async (id) => {
      const session = allSessions().find((s) => s.id === id)
      if (!session) throw new Error('Workout not found')
      if (!session.confirmed) hooks.confirmed(session)
      session.confirmed = true
      changed()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
