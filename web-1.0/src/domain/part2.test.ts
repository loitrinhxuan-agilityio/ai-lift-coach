import { createMemoryService } from '../data/memory'
import { addDays } from './dates'
import { changeSince, METRICS, series } from './body'
import { dayTargets, foodTotals, recentDays } from './food'
import { benchmarkResults, goalStatus, habitWeeks } from './goals'

const load = async () => {
  const s = createMemoryService()
  const [sessions, readings, meals, targets, goals, habits, benchmarks] = await Promise.all([
    s.listSessions(), s.listBodyReadings(), s.listMeals(), s.getFoodTargets(), s.listGoals(), s.listHabits(), s.listBenchmarks(),
  ])
  return { s, sessions, readings, meals, targets, goals, habits, benchmarks }
}

describe('food', () => {
  it('gives more energy on a training day and works carbs out from the rest', async () => {
    const { targets } = await load()
    expect(dayTargets(targets, true)).toEqual({ kcal: 2550, protein: 160, fat: 70, carbs: 320 })
    expect(dayTargets(targets, false)).toEqual({ kcal: 2250, protein: 160, fat: 70, carbs: 245 })
  })

  it('adds up a day from its meals', async () => {
    const { meals } = await load()
    expect(foodTotals(meals, '2026-12-01')).toEqual({ kcal: 1175, protein: 90, carbs: 144, fat: 26, meals: 2 })
    expect(foodTotals(meals, '2027-01-01')).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0, meals: 0 })
  })

  it('lists the last seven days, oldest first, ending today', async () => {
    const { meals } = await load()
    const days = recentDays(meals, '2026-12-01', 7)
    expect(days.map((d) => d.date)).toEqual(Array.from({ length: 7 }, (_, i) => addDays('2026-11-25', i)))
    expect(days.at(-1)!.kcal).toBe(1175)
  })
})

describe('body', () => {
  const metric = (id: string) => METRICS.find((m) => m.id === id)!

  it('reads each measure oldest first and skips readings without it', async () => {
    const { readings } = await load()
    expect(series(readings, metric('weight'))).toHaveLength(13)
    expect(series(readings, metric('body-fat')).map((p) => p.value)).toEqual([21, 20, 19])
    expect(series(readings, metric('fat-mass')).at(-1)!.value).toBe(15.6)
  })

  it('compares the latest value with the one before it', async () => {
    const { readings } = await load()
    expect(changeSince(series(readings, metric('body-fat')))).toEqual({ by: -1, since: '2026-10-19' })
    expect(changeSince(series(readings, metric('body-fat')).slice(0, 1))).toBeNull()
  })

  it('fixes one value and deletes it without losing the others', async () => {
    const { s } = await load()
    await s.fixReading('2026-11-30', 'waistCm', 84)
    let latest = (await s.listBodyReadings()).find((r) => r.date === '2026-11-30')!
    expect(latest.waistCm).toBe(84)
    await s.deleteReading('2026-11-30', 'waistCm')
    latest = (await s.listBodyReadings()).find((r) => r.date === '2026-11-30')!
    expect(latest.waistCm).toBeUndefined()
    expect(latest.weightKg).toBe(82.2)
  })

  it('removes a whole reading, and one with nothing left', async () => {
    const { s } = await load()
    await s.deleteReading('2026-11-23')
    await s.deleteReading('2026-09-14', 'weightKg')
    await s.deleteReading('2026-09-14', 'waistCm')
    await s.deleteReading('2026-09-14', 'restingHr')
    const dates = (await s.listBodyReadings()).map((r) => r.date)
    expect(dates).not.toContain('2026-11-23')
    expect(dates).not.toContain('2026-09-14')
  })

  it.each([[0], [-3], [Number.NaN], [100000]])('refuses the value %s', async (value) => {
    const { s } = await load()
    await expect(s.fixReading('2026-11-30', 'weightKg', value)).rejects.toThrow(/between/)
  })
})

describe('goals', () => {
  it.each([
    ['body-fat', 19, 'behind'],
    ['back-squat', 85, 'on pace'],
    ['five-km', 1668, 'on pace'],
  ])('measures %s from the records', async (id, now, status) => {
    const { goals, sessions, readings } = await load()
    const result = goalStatus(goals.find((g) => g.id === id)!, sessions, readings, '2026-12-01')
    expect(result.now).toBe(now)
    expect(result.status).toBe(status)
    expect(result.fraction).toBeGreaterThan(0)
    expect(result.fraction).toBeLessThan(1)
  })

  it('says when there is nothing to measure', async () => {
    const { goals } = await load()
    expect(goalStatus(goals[0], [], [], '2026-12-01')).toMatchObject({ now: null, status: 'no data', fraction: 0 })
  })

  it('counts a habit week by week, the current one unfinished', async () => {
    const { habits, sessions, meals } = await load()
    const weeks = habitWeeks(habits.find((h) => h.id === 'train')!, sessions, meals, '2026-12-01')
    expect(weeks).toHaveLength(12)
    expect(weeks.at(-1)).toEqual({ start: '2026-11-30', done: 1, met: false, current: true })
    expect(weeks.at(-2)).toEqual({ start: '2026-11-23', done: 4, met: true, current: false })
  })

  it('lists benchmark results oldest first with the best marked', async () => {
    const { benchmarks, sessions } = await load()
    const runs = benchmarkResults(benchmarks.find((b) => b.id === 'run-5k')!, sessions)
    expect(runs.at(-1)).toMatchObject({ date: '2026-11-28', value: 1668, best: true })
    expect(runs.filter((r) => r.best)).toHaveLength(1)
  })
})
