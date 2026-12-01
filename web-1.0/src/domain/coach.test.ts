import { createMemoryService } from '../data/memory'
import type { DemoState } from './types'
import { currentLoad, lastWeek, loadDetail, stepBacks } from './coach'
import { sessionsInRange, totalVolumeKg, trainingLoad } from './calc'

async function seed(state: DemoState = 'before') {
  const s = createMemoryService({ state })
  const [day, sessions, exercises, meals, habits] = await Promise.all([s.getDay(), s.listSessions(), s.listExercises(), s.listMeals(), s.listHabits()])
  return { s, day, sessions, exercises, meals, habits }
}

it('compares whole days, so today counts once its workout is finished', async () => {
  const before = await seed('before')
  expect(currentLoad(before.sessions, '2026-12-01')!.end).toBe('2026-11-30')
  expect(currentLoad(before.sessions, '2026-12-01')!.ratio).toBe(trainingLoad(before.sessions, '2026-11-30')!.ratio)
  const during = await seed('during')
  expect(currentLoad(during.sessions, '2026-12-01')!.end).toBe('2026-11-30')
  const after = await seed('after')
  expect(currentLoad(after.sessions, '2026-12-01')!.end).toBe('2026-12-01')
})

it('has no load without four earlier weeks of lifting', () => {
  expect(currentLoad([], '2026-12-01')).toBeNull()
})

it('says what the load percentage compares', () => {
  expect(loadDetail({ ratio: 1.234, end: '2026-11-30' })).toBe('123% of your weekly average from the 4 weeks before, in the 7 days to 30 Nov. Runs are not counted.')
})

it('lists planned lifts that need a step back, until they are done', async () => {
  const { s, day, sessions, exercises } = await seed()
  expect(stepBacks(day, sessions, exercises)).toEqual([
    { exerciseId: 'back-squat', title: 'Back squat: lower the weight to 75 kg', detail: 'Missed twice in a row. See its history.' },
  ])
  await s.setDemoState('after')
  expect(stepBacks(await s.getDay(), await s.listSessions(), exercises)).toEqual([])
  await s.setDemoState('none')
  expect(stepBacks(await s.getDay(), await s.listSessions(), exercises)).toEqual([])
})

it('sums up the full week before this one', async () => {
  const { sessions, meals, habits } = await seed()
  const recap = lastWeek(sessions, meals, habits, '2026-12-01')
  expect(recap).toMatchObject({ from: '2026-11-23', to: '2026-11-29', sessions: 4 })
  expect(recap.volumeKg).toBe(totalVolumeKg(sessionsInRange(sessions, '2026-11-23', '2026-11-29')))
  expect(recap.volumeBeforeKg).toBe(totalVolumeKg(sessionsInRange(sessions, '2026-11-16', '2026-11-22')))
  expect(recap.minutes).toBeGreaterThan(150)
  expect(recap.protein).toMatchObject({ grams: 150, perWeek: 5 })
  expect(recap.protein!.days).toBeGreaterThan(0)
  expect(recap.protein!.days).toBeLessThanOrEqual(7)
})

it('leaves protein out when there is no protein habit or no meals', async () => {
  const { sessions, habits } = await seed()
  expect(lastWeek(sessions, [], habits, '2026-12-01').protein).toBeNull()
  expect(lastWeek(sessions, [], [], '2026-12-01').protein).toBeNull()
})
