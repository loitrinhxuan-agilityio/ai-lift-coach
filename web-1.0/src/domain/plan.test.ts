import { phaseFor, plannedDaysTrained, programWeekDates, programWeeks } from './plan'
import type { PlanDay, Session } from './types'

const DAYS: PlanDay[] = [
  { weekday: 1, name: 'Upper A', minutes: 60, kind: 'strength', exerciseIds: ['bench-press'] },
  { weekday: 2, name: 'Lower A', minutes: 55, kind: 'strength', exerciseIds: ['back-squat'] },
  { weekday: 4, name: 'Upper B', minutes: 55, kind: 'strength', exerciseIds: ['pull-up'] },
  { weekday: 6, name: 'Easy run', minutes: 30, kind: 'outdoor', exerciseIds: ['running'] },
]

function lift(date: string, reps: number[], end: string | null = '19:00'): Session {
  return {
    id: `s-${date}`, date, start: '18:00', end, kind: 'strength', name: 'Upper A', kcal: 0, source: 'Claude', confirmed: true,
    exercises: [{ exerciseId: 'bench-press', target: { sets: 3, reps: 10, weight: 40 }, sets: reps.map((r) => ({ reps: r, weight: 40 })) }],
  }
}

const run = (date: string): Session => ({
  id: `s-${date}`, date, start: '08:00', end: '08:30', kind: 'outdoor', name: 'Easy run', exercises: [],
  cardio: { exerciseId: 'running', distanceKm: 5, seconds: 1800 }, kcal: 0, source: 'Claude', confirmed: true,
})

const START = '2026-09-07'
const week = (n: number, sessions: Session[], today: string, restToday = false) =>
  programWeeks({ days: DAYS, sessions, startDate: START, weeks: 16, today, restToday })[n - 1]
const states = (...args: Parameters<typeof week>) => week(...args).days.map((d) => d.state)

it('counts program weeks from the Monday the log began', () => {
  expect(programWeekDates(START, 1)).toEqual(['2026-09-07', '2026-09-13'])
  expect(programWeekDates(START, 13)).toEqual(['2026-11-30', '2026-12-06'])
  expect(programWeekDates('2026-09-09', 1)).toEqual(['2026-09-07', '2026-09-13'])
})

it('gives every week seven days, Monday first', () => {
  const weeks = programWeeks({ days: DAYS, sessions: [], startDate: START, weeks: 16, today: '2026-12-01', restToday: false })
  expect(weeks).toHaveLength(16)
  expect(weeks[12]).toMatchObject({ number: 13, from: '2026-11-30', to: '2026-12-06', current: true })
  expect(weeks[12].days.map((d) => d.date)[6]).toBe('2026-12-06')
  expect(weeks.filter((w) => w.current)).toHaveLength(1)
})

it('tells done, changed, missed, planned and rest days apart', () => {
  const sessions = [lift('2026-09-07', [10, 10, 10]), lift('2026-09-08', [10, 9, 8]), run('2026-09-12'), run('2026-09-13')]
  expect(states(1, sessions, '2026-09-14')).toEqual(['done', 'changed', 'rest', 'missed', 'rest', 'done', 'changed'])
  expect(states(2, sessions, '2026-09-14')).toEqual(['planned', 'planned', 'rest', 'planned', 'rest', 'planned', 'rest'])
})

it('calls a session of the wrong kind changed', () => {
  expect(states(1, [run('2026-09-07')], '2026-09-08')[0]).toBe('changed')
})

it('shows a running workout as in progress', () => {
  expect(states(1, [lift('2026-09-08', [10], null)], '2026-09-08')[1]).toBe('underway')
})

it('plans nothing today when the day is marked as rest', () => {
  expect(states(1, [], '2026-09-08', true)[1]).toBe('rest')
  expect(week(1, [], '2026-09-08', true).days[1].plan).toBeNull()
  expect(week(2, [], '2026-09-08', true).days[1].plan?.name).toBe('Lower A')
})

it('counts planned days trained, leaving out today and later', () => {
  const sessions = [lift('2026-09-07', [10, 10, 10]), lift('2026-09-08', [10, 9, 8])]
  const weeks = programWeeks({ days: DAYS, sessions, startDate: START, weeks: 2, today: '2026-09-12', restToday: false })
  expect(plannedDaysTrained(weeks, '2026-09-12')).toEqual({ trained: 2, planned: 3 })
})

it('finds the phase of a week', () => {
  const phases = [{ name: 'Base', from: 1, to: 6, about: '' }, { name: 'Build', from: 7, to: 14, about: '' }]
  expect(phaseFor(phases, 7)?.name).toBe('Build')
  expect(phaseFor(phases, 15)).toBeUndefined()
})
