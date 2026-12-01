import { createMemoryService } from '../data/memory'
import { mealsCsv, readingsCsv, setsCsv, toCsv } from './export'

it('quotes commas, quotes and line breaks', () => {
  expect(toCsv([['a', 'b'], ['one, two', 'say "hi"'], ['line\nbreak', 3]])).toBe('a,b\r\n"one, two","say ""hi"""\r\n"line\nbreak",3\r\n')
})

it('writes a missing value as an empty cell', () => {
  expect(toCsv([[undefined, 0]])).toBe(',0\r\n')
})

it('keeps text from being read as a spreadsheet formula, but leaves numbers alone', () => {
  expect(toCsv([['=1+1', '+x', '-y', '@z', -3]])).toBe("'=1+1,'+x,'-y,'@z,-3\r\n")
})

it('lists every set and run, oldest first', async () => {
  const s = createMemoryService()
  const [sessions, exercises] = await Promise.all([s.listSessions(), s.listExercises()])
  const rows = setsCsv(sessions, exercises).trimEnd().split('\r\n')
  expect(rows[0]).toBe('date,session,exercise,set,weight_kg,reps,effort,distance_km,seconds')
  expect(rows[1]).toBe('2026-09-07,Upper A,Bench press,1,40,10,,,')
  const sets = sessions.flatMap((x) => x.exercises).reduce((n, e) => n + e.sets.length, 0)
  const runs = sessions.filter((x) => x.cardio).length
  expect(rows).toHaveLength(1 + sets + runs)
  expect(rows).toContain('2026-09-12,Easy run,Running,,,,,5,1800')
})

it('lists meals and body readings', async () => {
  const s = createMemoryService()
  const [meals, readings] = await Promise.all([s.listMeals(), s.listBodyReadings()])
  expect(mealsCsv(meals).trimEnd().split('\r\n')).toHaveLength(meals.length + 1)
  const rows = readingsCsv(readings).trimEnd().split('\r\n')
  expect(rows[0]).toBe('date,weight_kg,waist_cm,body_fat_pct,muscle_kg,visceral_fat,bmr_kcal,resting_hr,source')
  expect(rows.at(-1)).toBe('2026-11-30,82.2,85,19,36,7,1750,58,Body scan')
})
