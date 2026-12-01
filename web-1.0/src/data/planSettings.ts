/** The in-memory store behind the Plan, Coach, What changed and Settings screens. */
import { recentEnoughToUndo } from '../domain/activity'
import { formatMetric, METRICS, valueOf } from '../domain/body'
import { workingSets } from '../domain/calc'
import { addDays, DEMO_TODAY } from '../domain/dates'
import { formatDay, formatDone, formatDuration, formatKg, formatPace, formatRepsAt, plural } from '../domain/format'
import type {
  Access, Ache, Benchmark, BodyField, BodyReading, Change, ChangeArea, Goal, Habit, IsoDate, Meal, SavedMeal, Session,
} from '../domain/types'
import { seedChanges, type SeedRecord } from './seed/changes'
import { exercises } from './seed/exercises'
import { foodTargets } from './seed/food'
import { profile, program } from './seed/history'
import { trainingPlan } from './seed/plan'
import { access as seedAccess, checkIns as seedCheckIns, gym, notes as seedNotes } from './seed/settings'
import type { LiftService } from './service'

const HOUR_MS = 3_600_000
const AGENT_ID = seedAccess[0].id

/** The records the main store owns, which these actions read and change. */
export interface Records {
  /** Finished sessions before today. */
  history: Session[]
  readonly today: Session | null
  meals: Meal[]
  readings: BodyReading[]
  savedMeals: SavedMeal[]
  aches: Ache[]
  goals: Goal[]
  habits: Habit[]
  benchmarks: Benchmark[]
  discardToday(): void
  /** Empties every record. */
  clear(): void
  lastHeard(): string
  nowMs(): number
  changed(): void
}

interface Entry {
  id: string
  date: IsoDate
  time: string
  who: Change['who']
  area: ChangeArea
  /** Removed when health data is turned off. */
  health?: boolean
  /** The session it is about, so a rebuilt demo day can drop it. */
  sessionId?: string
  /** The change as it reads now. `gone` once its record has been removed. */
  view(): { summary: string; details: string[]; to?: string; gone?: boolean }
  /** `run` throws when the record no longer allows it. */
  undo?: { effect: string; run(): void }
  undone?: boolean
}

type EntryBody = Pick<Entry, 'area' | 'health' | 'sessionId' | 'view' | 'undo'>

const REMOVED = 'This record has since been removed.'
const CHANGED_SINCE = 'It has changed since. Undo the newer change first.'
const exerciseOf = (id: string) => exercises.find((e) => e.id === id)!
const metricOf = (field: BodyField) => METRICS.find((m) => m.field === field)!
const byDate = <T extends { date: IsoDate }>(items: T[]) => items.sort((a, b) => a.date.localeCompare(b.date))

function sessionDetails(session: Session): string[] {
  if (session.cardio) {
    const { distanceKm, seconds } = session.cardio
    return [`${formatKg(distanceKm)} km in ${formatDuration(seconds)}, ${formatPace(seconds, distanceKm)} /km`]
  }
  return session.exercises.map((logged) => {
    const { name, equipment } = exerciseOf(logged.exerciseId)
    return `${name}: ${formatDone(workingSets(logged.sets), equipment)}`
  })
}

export function createPlanSettings(records: Records) {
  let notes = structuredClone(seedNotes)
  let access = structuredClone(seedAccess)
  let checkIns = structuredClone(seedCheckIns)
  let healthData = true
  let healthAgreedOn = profile.startDate
  let deleted = false
  let editUntil = 0
  let made = 1
  let count = 0
  /** The change that stands for today's workout. */
  let todayChange: { session: Session; id: string } | null = null

  const findSession = (id: string) => [...records.history, ...(records.today ? [records.today] : [])].find((s) => s.id === id)

  /* What each kind of change says and how it is taken back. */

  const logged = (session: Session, undo: () => void, effect: string): EntryBody => {
    const live = () => findSession(session.id) === session
    return {
      area: 'sessions',
      sessionId: session.id,
      view: () => {
        const summary = `${session.end === null ? 'Logging' : 'Logged'} ${session.name}`
        return live() ? { summary, details: sessionDetails(session), to: `/training/sessions/${session.id}` } : { summary, details: [REMOVED], gone: true }
      },
      undo: { effect, run: undo },
    }
  }

  const loggedMeal = (meal: Meal): EntryBody => {
    const saved = records.savedMeals.find((m) => m.name === meal.name)
    const summary = `Logged a meal: ${meal.name}`
    return {
      area: 'food',
      health: true,
      view: () =>
        records.meals.includes(meal)
          ? { summary, details: [`${meal.kcal} kcal and ${meal.protein} g protein`, `Eaten at ${meal.time} on ${formatDay(meal.date)}`], to: saved ? `/food/usuals/${saved.id}` : '/food' }
          : { summary, details: [REMOVED], gone: true },
      undo: { effect: `Removes this meal from ${formatDay(meal.date)}.`, run: () => (records.meals = records.meals.filter((m) => m !== meal)) },
    }
  }

  const addedReading = (reading: BodyReading): EntryBody => {
    const summary = reading.bodyFatPct === undefined ? 'Added a body reading' : 'Added a body scan'
    return {
      area: 'body',
      health: true,
      view: () => {
        if (!records.readings.includes(reading)) return { summary, details: [REMOVED], gone: true }
        const details = METRICS.flatMap((metric) => {
          const value = metric.field && valueOf(reading, metric)
          return value === undefined ? [] : [`${metric.name}: ${formatMetric(value, metric)}`]
        })
        return { summary, details, to: `/body/scans/${reading.date}` }
      },
      undo: { effect: `Deletes everything measured on ${formatDay(reading.date)}.`, run: () => (records.readings = records.readings.filter((r) => r !== reading)) },
    }
  }

  const addedAche = (ache: Ache, date: IsoDate): EntryBody => {
    const summary = `Added an ache entry: ${ache.area}`
    const entry = ache.entries.find((e) => e.date === date)!
    return {
      area: 'body',
      health: true,
      view: () =>
        records.aches.includes(ache) && ache.entries.includes(entry)
          ? { summary, details: [`${entry.level} of 10 on ${formatDay(date)}`, entry.note], to: `/body/aches/${ache.id}` }
          : { summary, details: [REMOVED], gone: true },
      undo: {
        effect: 'Removes this ache entry.',
        run: () => {
          ache.entries = ache.entries.filter((e) => e !== entry)
          if (ache.entries.length === 0) records.aches = records.aches.filter((a) => a !== ache)
        },
      },
    }
  }

  const addedNote = (id: string): EntryBody => {
    const note = notes.find((n) => n.id === id)!
    return {
      area: 'settings',
      health: note.health,
      view: () =>
        notes.includes(note) ? { summary: 'Added a note', details: [note.text], to: '/settings/notes' } : { summary: 'Added a note', details: [REMOVED], gone: true },
      undo: { effect: 'Removes this note.', run: () => (notes = notes.filter((n) => n !== note)) },
    }
  }

  const fact = (area: ChangeArea, summary: string, details: string[], to?: string): EntryBody => ({ area, view: () => ({ summary, details, to }) })

  const setUp = (what: 'goals' | 'program' | 'food' | 'agent'): EntryBody => {
    if (what === 'goals') return fact('plan', `Set ${plural(records.goals.length, 'goal')}`, records.goals.map((g) => g.title), '/goals')
    if (what === 'program') return fact('plan', `Started the program: ${program.name}`, [plural(program.weeks, 'week')], '/plan/program')
    if (what === 'food') {
      return fact('food', 'Set your food targets', [`${foodTargets.kcal.toLocaleString('en-US')} kcal on an average day`, `${foodTargets.protein} g protein`], '/food/targets')
    }
    return fact('settings', `Added an agent: ${profile.agent.name}`, ['It may read and change your log.'], '/settings/agents')
  }

  const removeSession = (id: string) => () => (records.history = records.history.filter((s) => s.id !== id))

  const seeded = (record: SeedRecord): EntryBody => {
    if ('session' in record) {
      return logged(findSession(record.session)!, removeSession(record.session), 'Removes this session and its sets from your log.')
    }
    if ('meal' in record) return loggedMeal(records.meals.find((m) => m.id === record.meal)!)
    if ('reading' in record) return addedReading(records.readings.find((r) => r.date === record.reading)!)
    if ('ache' in record) return addedAche(records.aches.find((a) => a.id === record.ache)!, record.date)
    if ('note' in record) return addedNote(record.note)
    return setUp(record.setup)
  }

  let entries: Entry[] = seedChanges.map(([date, time, who, record], i) => ({ id: `change-seed-${i}`, date, time, who, ...seeded(record) }))

  /** Something you did here, newest first. */
  const record = (body: EntryBody) => {
    entries.unshift({ id: `change-${++count}`, date: DEMO_TODAY, time: 'just now', who: 'You', ...body })
  }

  const publicChange = ({ id, date, time, who, area, view, undo, undone = false }: Entry): Change => {
    const { summary, details, to, gone } = view()
    const open = !undone && !gone && recentEnoughToUndo(date, DEMO_TODAY)
    return { id, date, time, who, area, summary, details, to, undo: open && undo ? undo.effect : null, undone }
  }

  /* Hooks the main store calls after its own actions. */

  const hooks = {
    deleted: () => deleted,
    /** Today's workout gained sets: one change stands for it, at the top. */
    todayLogged(session: Session) {
      const who = session.source === 'you' ? 'You' : 'Claude'
      // A workout started again after an undo is a new change; the undone one stays.
      if (todayChange?.session !== session) todayChange = { session, id: `change-${++count}` }
      const { id } = todayChange
      entries = entries.filter((e) => e.id !== id)
      entries.unshift({
        id,
        date: session.date,
        time: who === 'Claude' ? records.lastHeard().split(', ')[1] : 'just now',
        who,
        ...logged(session, () => records.discardToday(), 'Removes today’s workout and its sets.'),
      })
    },
    forgetSession(id: string) {
      entries = entries.filter((e) => e.sessionId !== id)
    },
    confirmed(session: Session) {
      const live = () => findSession(session.id) === session
      const summary = `Confirmed the summary of ${session.name}`
      record({
        area: 'sessions',
        sessionId: session.id,
        view: () =>
          live() ? { summary, details: [`${formatDay(session.date)}, ${session.start}`], to: `/training/sessions/${session.id}` } : { summary, details: [REMOVED], gone: true },
        undo: { effect: 'Marks the summary as not confirmed.', run: () => (session.confirmed = false) },
      })
    },
    fixed(date: IsoDate, field: BodyField, before: number | undefined, after: number) {
      if (before === after) return
      const metric = metricOf(field)
      const was = before === undefined ? 'nothing' : formatMetric(before, metric)
      record({
        area: 'body',
        health: true,
        view: () => ({ summary: `Fixed ${metric.name.toLowerCase()} for ${formatDay(date)}`, details: [`${was} to ${formatMetric(after, metric)}`], to: `/body/metrics/${metric.id}` }),
        undo: {
          effect: before === undefined ? 'Removes the value.' : `Puts ${was} back.`,
          run: () => {
            const reading = records.readings.find((r) => r.date === date)
            if (!reading || reading[field] !== after) throw new Error(CHANGED_SINCE)
            if (before === undefined) delete reading[field]
            else reading[field] = before
          },
        },
      })
    },
    /** `before` is a copy of `reading` from just before the deletion. */
    deletedReading(reading: BodyReading, before: BodyReading, field?: BodyField) {
      const day = formatDay(before.date)
      const metric = field && metricOf(field)
      const summary = metric ? `Deleted ${metric.name.toLowerCase()} for ${day}` : `Deleted the readings of ${day}`
      const value = metric && valueOf(before, metric)
      record({
        area: 'body',
        health: true,
        view: () => ({ summary, details: [metric && value !== undefined ? `It was ${formatMetric(value, metric)}` : `Everything measured on ${day}`], to: '/body/scans' }),
        undo: {
          effect: 'Puts the deleted values back.',
          run: () => {
            const current = records.readings.find((r) => r.date === before.date)
            if (current && (!field || current[field] !== undefined)) throw new Error(CHANGED_SINCE)
            const target = current ?? reading
            Object.assign(target, field ? { [field]: before[field] } : before)
            // The same record returns, so earlier changes about it read true again.
            if (!current) records.readings = byDate([...records.readings, target])
          },
        },
      })
    },
  }

  /* Manual edits. */

  const minutesLeft = () => Math.max(0, Math.ceil((editUntil - records.nowMs()) / 60_000))

  const editable = ({ sessionId, exerciseIndex, setIndex }: { sessionId: string; exerciseIndex: number; setIndex: number }) => {
    if (minutesLeft() === 0) throw new Error('Editing is closed. Open it again to change sets.')
    const session = findSession(sessionId)
    if (session && session.end === null) throw new Error('That workout is still running. Log it on the During screen.')
    const lift = session?.exercises[exerciseIndex]
    const set = lift?.sets[setIndex]
    if (!session || !lift || !set) throw new Error('Set not found')
    const { name, equipment } = exerciseOf(lift.exerciseId)
    return { session, lift, set, name, equipment }
  }

  /** A change to one set, shown while its session exists. */
  const setChange = (session: Session, summary: string, detail: string, undo: NonNullable<Entry['undo']>): EntryBody => ({
    area: 'sessions',
    sessionId: session.id,
    view: () =>
      findSession(session.id) === session
        ? { summary, details: [detail], to: `/training/sessions/${session.id}` }
        : { summary, details: [REMOVED], gone: true },
    undo,
  })

  const copy = <T>(value: T): Promise<T> => Promise.resolve(structuredClone(value))
  const listAccess = (): Access[] => access.map((a) => (a.id === AGENT_ID ? { ...a, lastHeard: records.lastHeard() } : a))

  const methods = {
    getTrainingPlan: () => copy(trainingPlan),
    listCheckIns: () => copy(checkIns),
    listChanges: () => copy(entries.map(publicChange)),
    undoChange: async (id: string) => {
      const entry = entries.find((e) => e.id === id)
      if (!entry) throw new Error('That change was not found')
      if (publicChange(entry).undo === null) throw new Error('That change can no longer be undone')
      entry.undo!.run()
      entry.undone = true
      records.changed()
    },
    getAccount: () => copy({ deleted, healthData, healthAgreedOn }),
    listAccess: () => copy(listAccess()),
    createAccess: async ({ kind, name }: { kind: Access['kind']; name: string }) => {
      const clean = name.trim()
      if (!clean) throw new Error('Enter a name')
      if (clean.length > 40) throw new Error('Use 40 characters or fewer')
      if (access.some((a) => a.name.toLowerCase() === clean.toLowerCase())) throw new Error('That name is already used')
      const keyHint = `demo-key-${String(++made).padStart(4, '0')}`
      const added: Access = { id: `access-${made}`, kind, name: clean, addedOn: DEMO_TODAY, keyHint, lastHeard: null }
      access.push(added)
      record(fact('settings', kind === 'agent' ? `Added an agent: ${clean}` : `Made a key: ${clean}`, [`Key starting ${keyHint}`], '/settings/agents'))
      records.changed()
      // Obviously fake, returned once and not kept.
      return structuredClone({ access: added, key: `${keyHint}-not-a-real-secret` })
    },
    revokeAccess: async (id: string) => {
      const found = access.find((a) => a.id === id)
      if (!found) throw new Error('It has already been revoked')
      access = access.filter((a) => a !== found)
      record(fact('settings', `Revoked ${found.kind === 'agent' ? 'an agent' : 'a key'}: ${found.name}`, [`Key starting ${found.keyHint}`], '/settings/agents'))
      records.changed()
    },
    getGym: () => copy(deleted ? null : gym),
    listNotes: () => copy(notes),
    setHealthData: async (on: boolean) => {
      if (on === healthData) return
      healthData = on
      if (on) healthAgreedOn = DEMO_TODAY
      else {
        records.meals = []
        records.readings = []
        records.savedMeals = []
        records.aches = []
        notes = notes.filter((n) => !n.health)
        entries = entries.filter((e) => !e.health)
      }
      record(fact('settings', `Turned ${on ? 'on' : 'off'} health data`, [on ? 'Nothing deleted earlier comes back.' : 'Deleted body readings, meals, usual meals, ache entries and health notes.'], '/settings/privacy'))
      records.changed()
    },
    exportData: () =>
      copy({
        exportedOn: DEMO_TODAY,
        profile: { ...profile, agent: { ...profile.agent, lastHeard: records.lastHeard() } },
        sessions: [...records.history, ...(records.today ? [records.today] : [])],
        bodyReadings: records.readings,
        meals: records.meals,
        savedMeals: records.savedMeals,
        aches: records.aches,
        goals: records.goals,
        habits: records.habits,
        benchmarks: records.benchmarks,
        program,
        trainingPlan,
        foodTargets,
        gym,
        notes,
        checkIns,
        access: listAccess(),
        changes: entries.map(publicChange),
      }),
    deleteAccount: async () => {
      deleted = true
      healthData = false
      editUntil = 0
      notes = []
      access = []
      checkIns = []
      entries = []
      records.clear()
      records.changed()
    },
    getManualEdit: () => copy({ minutesLeft: minutesLeft() }),
    openManualEdit: async () => {
      editUntil = records.nowMs() + HOUR_MS
      records.changed()
    },
    closeManualEdit: async () => {
      editUntil = 0
      records.changed()
    },
    editSet: async ({ reps, weight, ...ref }: { sessionId: string; exerciseIndex: number; setIndex: number; reps: number; weight: number }) => {
      const { session, set, name, equipment } = editable(ref)
      if (!Number.isInteger(reps) || reps < 0 || reps > 100) throw new Error('Reps must be a whole number from 0 to 100')
      if (!(weight >= 0 && weight <= 500)) throw new Error('Weight must be a number from 0 to 500 kg')
      const before = { reps: set.reps, weight: set.weight }
      if (before.reps === reps && before.weight === weight) return
      Object.assign(set, { reps, weight })
      const was = formatRepsAt(before.reps, before.weight, equipment)
      record(setChange(session, `Edited a set: ${name}, set ${ref.setIndex + 1}`, `${was} to ${formatRepsAt(reps, weight, equipment)}`, {
        effect: `Puts ${was} back.`,
        run: () => {
          const present = session.exercises.some((e) => e.sets.includes(set))
          if (!present || set.reps !== reps || set.weight !== weight) throw new Error(CHANGED_SINCE)
          Object.assign(set, before)
        },
      }))
      records.changed()
    },
    deleteSet: async (ref: { sessionId: string; exerciseIndex: number; setIndex: number }) => {
      const { session, lift, set, name, equipment } = editable(ref)
      lift.sets.splice(ref.setIndex, 1)
      record(setChange(session, `Deleted a set: ${name}, set ${ref.setIndex + 1}`, `It was ${formatRepsAt(set.reps, set.weight, equipment)}`, {
        effect: 'Puts the set back.',
        run: () => {
          lift.sets.splice(Math.min(ref.setIndex, lift.sets.length), 0, set)
        },
      }))
      records.changed()
    },
  } satisfies Partial<LiftService>

  /** The time of the newest thing Claude recorded that is still in the history. */
  const latestHeard = (): string | null => {
    const latest = entries
      .filter((e) => e.who === 'Claude')
      .map((e) => ({ date: e.date, time: e.time }))
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))[0]
    if (!latest) return null
    const day = latest.date === DEMO_TODAY ? 'today' : latest.date === addDays(DEMO_TODAY, -1) ? 'yesterday' : formatDay(latest.date)
    return `${day}, ${latest.time}`
  }

  return { hooks, methods, latestHeard }
}
