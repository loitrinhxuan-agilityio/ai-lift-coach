import { exerciseHistory } from '../domain/calc'
import { recommend } from '../domain/coaching'
import { createMemoryService } from './memory'
import type { LiftService } from './service'

async function next(svc: LiftService, id: string) {
  const exercise = (await svc.listExercises()).find((e) => e.id === id)!
  return recommend(exercise, exerciseHistory(await svc.listSessions(), id))!
}

async function logAll(svc: LiftService) {
  while ((await svc.getDay()).state === 'during') await svc.logSet({ reps: 10 })
}

describe('seed', () => {
  it('has 25 exercises and 49 sessions, newest first', async () => {
    const svc = createMemoryService()
    expect(await svc.listExercises()).toHaveLength(25)
    const sessions = await svc.listSessions()
    expect(sessions).toHaveLength(49)
    expect(sessions[0].date).toBe('2026-11-30')
    expect(sessions.at(-1)!.date).toBe('2026-09-07')
    expect(sessions.filter((s) => s.kind === 'strength')).toHaveLength(37)
  })

  it('shows all three coaching outcomes', async () => {
    const svc = createMemoryService()
    expect(await next(svc, 'barbell-row')).toMatchObject({ action: 'increase', target: { weight: 72.5 } })
    expect(await next(svc, 'bench-press')).toMatchObject({ action: 'hold', target: { weight: 70 } })
    expect(await next(svc, 'back-squat')).toMatchObject({ action: 'deload', target: { weight: 75 } })
  })

  it('plans Lower A today and Upper B next', async () => {
    const svc = createMemoryService()
    const day = await svc.getDay()
    expect(day).toMatchObject({ state: 'before', today: '2026-12-01', sessionId: null })
    expect(day.plan!.name).toBe('Lower A')
    expect(day.plan!.exercises[0]).toMatchObject({ exerciseId: 'back-squat', target: { weight: 75 } })
    expect(await svc.getNextWorkout()).toMatchObject({ date: '2026-12-03', name: 'Upper B' })
  })

  it('records body readings, a goal and a program', async () => {
    const svc = createMemoryService()
    const readings = await svc.listBodyReadings()
    expect(readings).toHaveLength(13)
    expect(readings.at(-1)).toMatchObject({ date: '2026-11-30', weightKg: 82.2, bodyFatPct: 19 })
    expect(await svc.getGoal()).toMatchObject({ start: 21, target: 16 })
    expect(await svc.getProgram()).toMatchObject({ week: 13, weeks: 16 })
    expect((await svc.getProfile()).name).toBe('Sam')
  })
})

describe('workout actions', () => {
  it('does not change recommendations while a workout is open', async () => {
    const svc = createMemoryService()
    const before = await next(svc, 'back-squat')
    await svc.startSession()
    await svc.logSet({ reps: 4 })
    expect(await next(svc, 'back-squat')).toEqual(before)
  })

  it('logs sets at the target weight and finishes after the last one', async () => {
    let now = 1_000_000
    const svc = createMemoryService({ nowMs: () => now })
    await svc.startSession()
    expect((await svc.getDay()).state).toBe('during')
    const first = await svc.logSet({ reps: 10, effort: 'hard' })
    expect(first.exercises[0].sets).toEqual([{ reps: 10, weight: 75, effort: 'hard' }])
    now += 40 * 60_000
    await logAll(svc)
    expect((await svc.getDay()).state).toBe('after')
    const done = (await svc.getSession('s-2026-12-01'))!
    expect(done).toMatchObject({ start: '18:00', end: '18:40', effort: 'hard', confirmed: false })
  })

  it('returns the open session when started twice', async () => {
    const svc = createMemoryService()
    await svc.startSession()
    await svc.startSession()
    expect(await svc.listSessions()).toHaveLength(50)
  })

  it('finishes early and keeps the sets', async () => {
    const svc = createMemoryService()
    await svc.startSession()
    await svc.logSet({ reps: 10 })
    expect((await svc.finishSession())!.end).not.toBeNull()
    expect((await svc.getDay()).state).toBe('after')
    await expect(svc.startSession()).rejects.toThrow()
  })

  it('discards a workout ended with no sets', async () => {
    const svc = createMemoryService()
    await svc.startSession()
    expect(await svc.finishSession()).toBeNull()
    expect((await svc.getDay()).state).toBe('before')
    expect(await svc.listSessions()).toHaveLength(49)
  })

  it('rejects impossible actions', async () => {
    await expect(createMemoryService({ state: 'none' }).startSession()).rejects.toThrow('Nothing is planned today')
    await expect(createMemoryService().logSet({ reps: 5 })).rejects.toThrow('No workout is open')
    await expect(createMemoryService().finishSession()).rejects.toThrow('No workout is open')
    const during = createMemoryService({ state: 'during' })
    for (const reps of [-1, 2.5, 101, Number.NaN]) await expect(during.logSet({ reps })).rejects.toThrow()
  })

  it('confirms a session', async () => {
    const svc = createMemoryService({ state: 'after' })
    await svc.confirmSession('s-2026-12-01')
    expect((await svc.getSession('s-2026-12-01'))!.confirmed).toBe(true)
    await expect(svc.confirmSession('nope')).rejects.toThrow()
  })
})

describe('store behaviour', () => {
  it('rebuilds today for each demo state', async () => {
    const svc = createMemoryService()
    for (const [state, count] of [['none', 49], ['before', 49], ['during', 50], ['after', 50]] as const) {
      await svc.setDemoState(state)
      expect((await svc.getDay()).state).toBe(state)
      expect(await svc.listSessions()).toHaveLength(count)
    }
    await svc.setDemoState('during')
    expect((await svc.getSession('s-2026-12-01'))!.exercises[0].sets).toHaveLength(2)
    await svc.setDemoState('before')
    expect(await svc.getSession('s-2026-12-01')).toBeNull()
  })

  it('has no plan in the none state and a start time 25 minutes ago while training', async () => {
    expect((await createMemoryService({ state: 'none' }).getDay()).plan).toBeNull()
    const during = createMemoryService({ state: 'during', nowMs: () => 10_000_000 })
    expect((await during.getSession('s-2026-12-01'))!.startedAtMs).toBe(10_000_000 - 25 * 60_000)
  })

  it('returns copies', async () => {
    const svc = createMemoryService()
    const session = (await svc.getSession('s-2026-11-30'))!
    session.exercises[0].sets = []
    ;(await svc.listExercises())[0].name = 'changed'
    expect((await svc.getSession('s-2026-11-30'))!.exercises[0].sets).toHaveLength(3)
    expect((await svc.listExercises())[0].name).not.toBe('changed')
  })

  it('tells subscribers about changes until they leave', async () => {
    const svc = createMemoryService({ state: 'during' })
    const listener = vi.fn()
    const leave = svc.subscribe(listener)
    await svc.logSet({ reps: 10 })
    expect(listener).toHaveBeenCalledTimes(1)
    leave()
    await svc.logSet({ reps: 10 })
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
