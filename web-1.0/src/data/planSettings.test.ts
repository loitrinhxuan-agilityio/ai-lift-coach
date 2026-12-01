import { volumeKg, workingSets } from '../domain/calc'
import { weightStep } from '../domain/coaching'
import { phaseFor } from '../domain/plan'
import { createMemoryService } from './memory'
import type { LiftService } from './service'

const change = async (s: LiftService, summary: string | RegExp) => {
  const found = (await s.listChanges()).find((c) => (typeof summary === 'string' ? c.summary === summary : summary.test(c.summary)))
  if (!found) throw new Error(`No change ${summary}`)
  return found
}
const todaysWorkout = (c: { date: string; area: string }) => c.date === '2026-12-01' && c.area === 'sessions'
const session = async (s: LiftService, id: string) => (await s.getSession(id))!
const reading = async (s: LiftService, date: string) => (await s.listBodyReadings()).find((r) => r.date === date)

describe('plan', () => {
  it('describes the training week that today is planned from', async () => {
    const s = createMemoryService()
    const [{ days, phases }, program, profile, day] = await Promise.all([s.getTrainingPlan(), s.getProgram(), s.getProfile(), s.getDay()])
    expect(days.map((d) => [d.weekday, d.name])).toEqual([[1, 'Upper A'], [2, 'Lower A'], [4, 'Upper B'], [6, 'Easy run']])
    expect(days).toHaveLength(profile.weeklySessions)
    expect(days[1]).toMatchObject({ name: day.plan!.name, minutes: day.plan!.minutes })
    expect(days[1].exerciseIds).toEqual(day.plan!.exercises.map((e) => e.exerciseId))
    expect(phaseFor(phases, program.week)!.name).toBe(program.phase)
    expect(phases[0].from).toBe(1)
    expect(phases.at(-1)!.to).toBe(program.weeks)
    phases.slice(1).forEach((phase, i) => expect(phase.from).toBe(phases[i].to + 1))
  })

  it('has equipment that can make every logged and planned weight', async () => {
    const s = createMemoryService()
    const [gym, sessions, exercises, day] = await Promise.all([s.getGym(), s.listSessions(), s.listExercises(), s.getDay()])
    const loads = [
      ...sessions.flatMap((x) => x.exercises).flatMap((e) => e.sets.map((set) => [e.exerciseId, set.weight] as const)),
      ...day.plan!.exercises.map((e) => [e.exerciseId, e.target.weight] as const),
    ]
    for (const [id, weight] of loads) {
      const { equipment } = exercises.find((e) => e.id === id)!
      if (equipment === 'bodyweight') continue
      expect((weight / weightStep(equipment)) % 1).toBe(0)
      if (equipment === 'barbell') expect(weight).toBeGreaterThanOrEqual(gym!.barKg)
      if (equipment === 'dumbbell') {
        expect(weight).toBeGreaterThanOrEqual(gym!.dumbbells.min)
        expect(weight).toBeLessThanOrEqual(gym!.dumbbells.max)
      }
    }
  })
})

describe('what changed', () => {
  it('lists changes newest first, and Claude was last heard at its latest one', async () => {
    const s = createMemoryService()
    const [changes, profile] = await Promise.all([s.listChanges(), s.getProfile()])
    const keys = changes.map((c) => `${c.date} ${c.time}`)
    expect(keys).toEqual([...keys].sort().reverse())
    expect(profile.agent.lastHeard).toBe('today, 12:30')
    expect(keys[0]).toBe('2026-12-01 12:30')
  })

  it('never says Claude was last heard before something it recorded', async () => {
    const s = createMemoryService()
    const meals = (await s.listMeals()).filter((m) => m.source === 'Claude')
    const latestMeal = meals.map((m) => `${m.date} ${m.time}`).sort().at(-1)
    expect(latestMeal).toBe('2026-12-01 12:30')
    expect((await s.getProfile()).agent.lastHeard).toBe('today, 12:30')
    // Yesterday's dinner is in the history too, so removing today's leaves a true time.
    const changes = await s.listChanges()
    expect(changes.filter((c) => c.date === '2026-11-30').map((c) => c.time)).toContain('19:30')
  })

  it('falls back to the latest record left when health data is removed', async () => {
    const s = createMemoryService()
    await s.setHealthData(false)
    expect((await s.getProfile()).agent.lastHeard).toBe('yesterday, 18:55')
  })

  it('describes records as they are now', async () => {
    const s = createMemoryService()
    const logged = await change(s, 'Logged Upper A')
    expect(logged).toMatchObject({ date: '2026-11-30', who: 'Claude', area: 'sessions', to: '/training/sessions/s-2026-11-30' })
    expect(logged.details).toHaveLength(4)
    expect(logged.details[0]).toBe('Bench press: 10, 9, 8 reps at 70 kg')
  })

  it('offers undo for seven days only', async () => {
    const s = createMemoryService()
    const changes = await s.listChanges()
    const recent = changes.filter((c) => c.date >= '2026-11-24')
    const older = changes.filter((c) => c.date < '2026-11-24')
    expect(recent.every((c) => c.undo !== null)).toBe(true)
    expect(recent.some((c) => c.date === '2026-11-24')).toBe(true)
    expect(older.length).toBeGreaterThan(0)
    expect(older.every((c) => c.undo === null)).toBe(true)
    await expect(s.undoChange(older[0].id)).rejects.toThrow('can no longer be undone')
    await expect(s.undoChange('nope')).rejects.toThrow()
  })

  it('undoes a logged meal once', async () => {
    const s = createMemoryService()
    const count = (await s.listMeals()).length
    const meal = await change(s, 'Logged a meal: Chicken rice bowl')
    const listener = vi.fn()
    s.subscribe(listener)
    await s.undoChange(meal.id)
    expect(listener).toHaveBeenCalled()
    expect(await s.listMeals()).toHaveLength(count - 1)
    expect(await change(s, 'Logged a meal: Chicken rice bowl')).toMatchObject({ undone: true, undo: null })
    await expect(s.undoChange(meal.id)).rejects.toThrow()
  })

  it('undoes a logged session', async () => {
    const s = createMemoryService()
    await s.undoChange((await change(s, 'Logged Upper A')).id)
    expect(await s.getSession('s-2026-11-30')).toBeNull()
    expect((await change(s, 'Logged Upper A')).to).toBeUndefined()
  })

  it('undoes a scan, an ache entry and a note', async () => {
    const s = createMemoryService()
    await s.undoChange((await change(s, 'Added a body scan')).id)
    expect(await reading(s, '2026-11-30')).toBeUndefined()
    await s.undoChange((await change(s, 'Added an ache entry: Left knee')).id)
    expect((await s.listAches())[0].entries.at(-1)!.date).toBe('2026-11-24')
    const notes = (await s.listNotes()).length
    await s.undoChange((await change(s, 'Added a note')).id)
    expect(await s.listNotes()).toHaveLength(notes - 1)
  })

  it('cannot undo a record that is already gone', async () => {
    const s = createMemoryService()
    await s.deleteReading('2026-11-30')
    expect((await change(s, 'Added a body scan')).undo).toBeNull()
    await expect(s.undoChange((await change(s, 'Added a body scan')).id)).rejects.toThrow()
  })

  it('records a fixed reading and undoes it', async () => {
    const s = createMemoryService()
    await s.fixReading('2026-11-30', 'weightKg', 81.9)
    const [first] = await s.listChanges()
    expect(first).toMatchObject({ who: 'You', area: 'body', summary: 'Fixed weight for 30 Nov', details: ['82.2 kg to 81.9 kg'], date: '2026-12-01' })
    await s.undoChange(first.id)
    expect((await reading(s, '2026-11-30'))!.weightKg).toBe(82.2)
  })

  it('will not undo an older fix over a newer one', async () => {
    const s = createMemoryService()
    await s.fixReading('2026-11-30', 'weightKg', 81.9)
    const [older] = await s.listChanges()
    await s.fixReading('2026-11-30', 'weightKg', 81.5)
    await expect(s.undoChange(older.id)).rejects.toThrow('changed since')
    expect((await reading(s, '2026-11-30'))!.weightKg).toBe(81.5)
  })

  it('restores a deleted measure and a deleted day', async () => {
    const s = createMemoryService()
    await s.deleteReading('2026-11-30', 'waistCm')
    await s.undoChange((await s.listChanges())[0].id)
    expect((await reading(s, '2026-11-30'))!.waistCm).toBe(85)
    const before = await s.listBodyReadings()
    await s.deleteReading('2026-11-23')
    await s.undoChange((await s.listChanges())[0].id)
    expect(await s.listBodyReadings()).toEqual(before)
    // The same record is back, so the change that added it reads true again.
    expect(await change(s, 'Added a body reading')).toMatchObject({ to: '/body/scans/2026-11-23' })
  })

  it('records a confirmed summary', async () => {
    const s = createMemoryService({ state: 'after' })
    await s.confirmSession('s-2026-12-01')
    const [first] = await s.listChanges()
    expect(first).toMatchObject({ who: 'You', summary: 'Confirmed the summary of Lower A' })
    await s.undoChange(first.id)
    expect((await session(s, 's-2026-12-01')).confirmed).toBe(false)
  })

  it('shows today’s workout once it has sets, and can take it back', async () => {
    const s = createMemoryService()
    expect((await s.listChanges()).some(todaysWorkout)).toBe(false)
    await s.setDemoState('after')
    const [first] = await s.listChanges()
    expect(first).toMatchObject({ date: '2026-12-01', time: '18:50', who: 'Claude', summary: 'Logged Lower A' })
    expect((await s.getProfile()).agent.lastHeard).toBe('today, 18:50')
    await s.undoChange(first.id)
    expect((await s.getDay()).state).toBe('before')
    expect(await s.getSession('s-2026-12-01')).toBeNull()
    expect((await s.listChanges())[0]).toMatchObject({ summary: 'Logged Lower A', undone: true })
  })

  it('keeps the undone change when today is logged again', async () => {
    const s = createMemoryService({ state: 'after' })
    await s.undoChange((await s.listChanges())[0].id)
    await s.startSession()
    await s.logSet({ reps: 10 })
    await s.logSet({ reps: 9 })
    const today = (await s.listChanges()).filter(todaysWorkout)
    expect(today.map((c) => [c.summary, c.undone])).toEqual([['Logging Lower A', false], ['Logged Lower A', true]])
    expect(new Set(today.map((c) => c.id)).size).toBe(2)
  })

  it('credits sets you tap to you', async () => {
    const s = createMemoryService()
    await s.startSession()
    expect((await s.listChanges()).some(todaysWorkout)).toBe(false)
    await s.logSet({ reps: 10 })
    expect((await s.listChanges())[0]).toMatchObject({ who: 'You', summary: 'Logging Lower A' })
  })

  it('forgets changes to a demo day that is rebuilt', async () => {
    const s = createMemoryService({ state: 'after' })
    await s.confirmSession('s-2026-12-01')
    await s.setDemoState('before')
    expect((await s.listChanges()).some(todaysWorkout)).toBe(false)
  })
})

describe('agents and keys', () => {
  it('starts with Claude connected and no keys', async () => {
    const s = createMemoryService()
    expect(await s.listAccess()).toEqual([{ id: 'agent-claude', kind: 'agent', name: 'Claude', addedOn: '2026-09-07', keyHint: 'demo-key-0001', lastHeard: 'today, 12:30' }])
  })

  it('shows a plainly fake key once and keeps only its start', async () => {
    const s = createMemoryService()
    const { access, key } = await s.createAccess({ kind: 'key', name: '  Phone shortcut ' })
    expect(key).toBe('demo-key-0002-not-a-real-secret')
    expect(access).toMatchObject({ kind: 'key', name: 'Phone shortcut', keyHint: 'demo-key-0002', addedOn: '2026-12-01', lastHeard: null })
    expect(JSON.stringify(await s.listAccess())).not.toContain(key)
    expect(JSON.stringify(await s.exportData())).not.toContain(key)
    expect((await s.listChanges())[0]).toMatchObject({ who: 'You', area: 'settings', summary: 'Made a key: Phone shortcut', undo: null })
  })

  it('needs a short name that is not taken', async () => {
    const s = createMemoryService()
    await expect(s.createAccess({ kind: 'key', name: '   ' })).rejects.toThrow('Enter a name')
    await expect(s.createAccess({ kind: 'agent', name: 'claude' })).rejects.toThrow('already used')
    await expect(s.createAccess({ kind: 'key', name: 'x'.repeat(41) })).rejects.toThrow('40 characters')
  })

  it('revokes and reconnects', async () => {
    const s = createMemoryService()
    await s.revokeAccess('agent-claude')
    expect(await s.listAccess()).toEqual([])
    expect((await s.listChanges())[0].summary).toBe('Revoked an agent: Claude')
    await expect(s.revokeAccess('agent-claude')).rejects.toThrow()
    const { key } = await s.createAccess({ kind: 'agent', name: 'Claude' })
    expect(key).toBe('demo-key-0002-not-a-real-secret')
    expect((await s.listAccess())[0]).toMatchObject({ kind: 'agent', lastHeard: null })
  })
})

describe('health data', () => {
  it('can be turned off, which deletes it everywhere', async () => {
    const s = createMemoryService()
    expect(await s.getAccount()).toEqual({ deleted: false, healthData: true, healthAgreedOn: '2026-09-07' })
    await s.setHealthData(false)
    expect(await s.getAccount()).toMatchObject({ healthData: false })
    for (const list of [s.listMeals(), s.listSavedMeals(), s.listBodyReadings(), s.listAches()]) expect(await list).toEqual([])
    expect((await s.listNotes()).some((n) => n.health)).toBe(false)
    const changes = await s.listChanges()
    expect(changes[0]).toMatchObject({ summary: 'Turned off health data', who: 'You', undo: null })
    expect(JSON.stringify(changes)).not.toMatch(/knee|82\.2|Chicken/i)
    const data = await s.exportData()
    expect(JSON.stringify(data)).not.toMatch(/knee|82\.2|Chicken/i)
    expect(data.sessions.length).toBeGreaterThan(40)
  })

  it('can be turned on again, empty', async () => {
    const s = createMemoryService()
    await s.setHealthData(false)
    await s.setHealthData(true)
    expect(await s.getAccount()).toMatchObject({ healthData: true, healthAgreedOn: '2026-12-01' })
    expect(await s.listMeals()).toEqual([])
  })

  it('does not bring deleted health records back through undo', async () => {
    const s = createMemoryService()
    await s.fixReading('2026-11-30', 'weightKg', 81.9)
    const [fix] = await s.listChanges()
    await s.setHealthData(false)
    await expect(s.undoChange(fix.id)).rejects.toThrow()
    expect(await s.listBodyReadings()).toEqual([])
  })
})

describe('export and delete', () => {
  it('exports what the store holds', async () => {
    const s = createMemoryService()
    const data = await s.exportData()
    expect(data.exportedOn).toBe('2026-12-01')
    expect(data.sessions).toHaveLength((await s.listSessions()).length)
    expect(data.meals).toHaveLength((await s.listMeals()).length)
    expect(data.bodyReadings).toHaveLength(13)
    expect(data.goals).toHaveLength(3)
    expect(data.access).toHaveLength(1)
  })

  it('deletes the account and everything in it', async () => {
    const s = createMemoryService({ state: 'after' })
    await s.deleteAccount()
    expect(await s.getAccount()).toMatchObject({ deleted: true })
    for (const list of [s.listSessions(), s.listMeals(), s.listBodyReadings(), s.listSavedMeals(), s.listAches(), s.listGoals(), s.listHabits(), s.listBenchmarks(), s.listNotes(), s.listAccess(), s.listChanges(), s.listCheckIns()]) {
      expect(await list).toEqual([])
    }
    await s.setDemoState('during')
    expect(await s.listSessions()).toEqual([])
    expect((await s.getDay()).state).toBe('none')
  })
})

describe('editing by hand', () => {
  const REF = { sessionId: 's-2026-11-30', exerciseIndex: 0, setIndex: 1 }

  function clocked() {
    let now = 5_000_000
    return { s: createMemoryService({ nowMs: () => now }), wait: (minutes: number) => (now += minutes * 60_000) }
  }

  it('is closed until you open it, and closes after an hour', async () => {
    const { s, wait } = clocked()
    expect(await s.getManualEdit()).toEqual({ minutesLeft: 0 })
    await expect(s.editSet({ ...REF, reps: 10, weight: 70 })).rejects.toThrow('closed')
    await expect(s.deleteSet(REF)).rejects.toThrow('closed')
    await s.openManualEdit()
    expect(await s.getManualEdit()).toEqual({ minutesLeft: 60 })
    wait(59.5)
    expect(await s.getManualEdit()).toEqual({ minutesLeft: 1 })
    wait(0.5)
    expect(await s.getManualEdit()).toEqual({ minutesLeft: 0 })
    await expect(s.editSet({ ...REF, reps: 10, weight: 70 })).rejects.toThrow('closed')
  })

  it('can be closed early', async () => {
    const { s } = clocked()
    await s.openManualEdit()
    await s.closeManualEdit()
    expect(await s.getManualEdit()).toEqual({ minutesLeft: 0 })
  })

  it('edits a set, which changes the totals, and undoes it', async () => {
    const { s } = clocked()
    const before = volumeKg(await session(s, REF.sessionId))
    await s.openManualEdit()
    await s.editSet({ ...REF, reps: 10, weight: 70 })
    expect(volumeKg(await session(s, REF.sessionId))).toBe(before + 70)
    const [first] = await s.listChanges()
    expect(first).toMatchObject({ who: 'You', area: 'sessions', summary: 'Edited a set: Bench press, set 2', details: ['9 reps at 70 kg to 10 reps at 70 kg'] })
    await s.undoChange(first.id)
    expect(volumeKg(await session(s, REF.sessionId))).toBe(before)
  })

  it('deletes a set, and undo puts it back where it was', async () => {
    const { s } = clocked()
    const before = (await session(s, REF.sessionId)).exercises[0].sets
    await s.openManualEdit()
    await s.deleteSet(REF)
    expect(workingSets((await session(s, REF.sessionId)).exercises[0].sets).map((x) => x.reps)).toEqual([10, 8])
    await s.undoChange((await s.listChanges())[0].id)
    expect((await session(s, REF.sessionId)).exercises[0].sets).toEqual(before)
  })

  it('refuses impossible values, missing sets and a running workout', async () => {
    const s = createMemoryService({ state: 'during' })
    await s.openManualEdit()
    for (const reps of [-1, 2.5, 101, Number.NaN]) await expect(s.editSet({ ...REF, reps, weight: 70 })).rejects.toThrow('Reps')
    for (const weight of [-1, 501, Number.NaN]) await expect(s.editSet({ ...REF, reps: 10, weight })).rejects.toThrow('Weight')
    await expect(s.deleteSet({ ...REF, setIndex: 9 })).rejects.toThrow('not found')
    await expect(s.deleteSet({ sessionId: 's-2026-12-01', exerciseIndex: 0, setIndex: 0 })).rejects.toThrow('still running')
  })
})
