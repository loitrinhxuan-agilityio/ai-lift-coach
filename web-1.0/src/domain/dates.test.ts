import { addDays, weekStart, DEMO_TODAY } from './dates'
import { formatDay, formatDuration, formatRange, formatSpan, formatKg, formatPace, formatTarget, formatWeekday } from './format'

it('finds the Monday of a week', () => {
  expect(weekStart('2026-12-01')).toBe('2026-11-30')
  expect(weekStart('2026-11-30')).toBe('2026-11-30')
  expect(weekStart('2026-11-29')).toBe('2026-11-23')
})

it('adds days across month ends', () => {
  expect(addDays('2026-12-01', -1)).toBe('2026-11-30')
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  expect(DEMO_TODAY).toBe('2026-12-01')
})

it('formats values', () => {
  expect(formatDay('2026-11-28')).toBe('28 Nov')
  expect(formatWeekday('2026-12-01')).toBe('Tuesday')
  expect(formatSpan(0)).toBe('0 min')
  expect(formatSpan(55)).toBe('55 min')
  expect(formatSpan(240)).toBe('4 h')
  expect(formatSpan(65)).toBe('1 h 5 min')
  expect(formatDuration(1660)).toBe('27:40')
  expect(formatDuration(65)).toBe('1:05')
  expect(formatPace(1668, 5)).toBe('5:34')
  expect(formatKg(60)).toBe('60')
  expect(formatKg(62.5)).toBe('62.5')
})

it('describes a target for each kind of load', () => {
  const target = { sets: 3, reps: 10, weight: 75 }
  expect(formatTarget(target, 'barbell')).toBe('3 × 10 at 75 kg')
  expect(formatTarget({ ...target, weight: 16 }, 'dumbbell')).toBe('3 × 10 at 16 kg per hand')
  expect(formatTarget({ ...target, weight: 0 }, 'bodyweight')).toBe('3 × 10')
})

it('writes a date range with months only where needed', () => {
  expect(formatRange('2026-11-23', '2026-11-29')).toBe('23 – 29 Nov')
  expect(formatRange('2026-11-30', '2026-12-06')).toBe('30 Nov – 6 Dec')
})
