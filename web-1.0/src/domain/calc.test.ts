import {
  bestLifts, currentPosition, e1rm, exerciseHistory, heaviestSet, sessionPace, topSetSeries, weeklyNewBests, weeklyVolume, improvedLiftCount, muscleHighlight, muscleSets, newBestCount, platesPerSide,
  sessionsInRange, targetSetsHit, totalMinutes, totalVolumeKg, trainingLoad, volumeKg, weekStreak, weightAverage, yearWeeks,
} from './calc'
import type { Exercise, LiftSet, Session } from './types'

const three = (weight: number, reps: number): LiftSet[] => [1, 2, 3].map(() => ({ weight, reps }))

function s(date: string, sets: LiftSet[], opts: Partial<Session> = {}): Session {
  return {
    id: `s-${date}`, date, start: '18:00', end: '19:00', kind: 'strength', name: 'Test', kcal: 200,
    source: 'Claude', confirmed: true,
    exercises: [{ exerciseId: 'back-squat', target: { sets: 3, reps: 10, weight: 100 }, sets }],
    ...opts,
  }
}
const on = (date: string) => s(date, three(100, 10))

const squat: Exercise = {
  id: 'back-squat', name: 'Back squat', aliases: [], equipment: 'barbell',
  main: ['quads', 'glutes'], also: ['lowerBack'], notes: [],
}

it('estimates a one-rep max', () => {
  expect(e1rm(100, 5)).toBeCloseTo(116.67, 2)
})

it('ignores warm-up sets in volume', () => {
  expect(volumeKg(s('2026-11-30', [{ weight: 40, reps: 10, warmup: true }, { weight: 100, reps: 5 }, { weight: 100, reps: 5 }]))).toBe(1000)
  expect(totalVolumeKg([on('2026-11-30'), on('2026-11-24')])).toBe(6000)
})

it('counts minutes of finished sessions only', () => {
  expect(totalMinutes([on('2026-11-30'), s('2026-12-01', [], { end: null })])).toBe(60)
})

it('keeps sessions inside an inclusive range', () => {
  const all = [on('2026-11-23'), on('2026-11-24'), on('2026-11-30'), on('2026-12-01')]
  expect(sessionsInRange(all, '2026-11-24', '2026-11-30').map((x) => x.date)).toEqual(['2026-11-24', '2026-11-30'])
})

it('counts main and helping muscle sets', () => {
  const m = muscleSets([on('2026-11-30')], [squat])
  expect(m.quads).toEqual({ main: 3, helping: 0 })
  expect(m.lowerBack).toEqual({ main: 0, helping: 3 })
  expect(m.chest).toBeUndefined()
})

it('adds no muscle sets for cardio', () => {
  const run = s('2026-11-28', [], { kind: 'outdoor', exercises: [], cardio: { exerciseId: 'back-squat', distanceKm: 5, seconds: 1700 } })
  expect(muscleSets([run], [squat])).toEqual({})
})

it('counts a week streak that an empty current week does not break', () => {
  expect(weekStreak([on('2026-11-17'), on('2026-11-24')], '2026-12-01').current).toBe(2)
  expect(weekStreak([on('2026-11-17'), on('2026-11-24'), on('2026-11-30')], '2026-12-01').current).toBe(3)
  expect(weekStreak([on('2026-11-03'), on('2026-11-24')], '2026-12-01')).toEqual({ current: 1, best: 1 })
  expect(weekStreak([], '2026-12-01')).toEqual({ current: 0, best: 0 })
})

it('finds best lifts and counts new bests', () => {
  const first = s('2026-11-17', three(100, 5))
  const heavier = s('2026-11-30', three(105, 5))
  expect(bestLifts([first, heavier])['back-squat']).toMatchObject({ weight: 105, reps: 5, date: '2026-11-30' })
  expect(newBestCount([first], '2026-11-17', '2026-11-17')).toBe(0)
  expect(newBestCount([first, heavier], '2026-11-30', '2026-12-06')).toBe(1)
  expect(newBestCount([heavier, s('2026-12-01', three(100, 5))], '2026-12-01', '2026-12-01')).toBe(0)
})

it('compares recent load with the four weeks before', () => {
  const load = ['2026-10-28', '2026-11-04', '2026-11-11', '2026-11-18', '2026-11-26'].map((d) => s(d, [{ weight: 100, reps: 10 }]))
  expect(trainingLoad(load, '2026-12-01')).toEqual({ ratio: 1, weeklyBaselineKg: 1000, band: 'building' })
  expect(trainingLoad([], '2026-12-01')).toBeNull()
  expect(trainingLoad(load.slice(0, 4), '2026-12-01')?.band).toBe('low')
})

it('averages weight over seven days', () => {
  const readings = [
    { date: '2026-11-25', weightKg: 82 }, { date: '2026-11-30', weightKg: 83 }, { date: '2026-11-24', weightKg: 90 },
  ].map((reading) => ({ ...reading, source: 'Claude' }))
  expect(weightAverage(readings, '2026-12-01')).toBe(82.5)
  expect(weightAverage([], '2026-12-01')).toBeNull()
})

it('lists exercise history oldest first without unfinished sessions', () => {
  const earlier = on('2026-11-17')
  const later = on('2026-11-24')
  const open = s('2026-12-01', [{ weight: 100, reps: 4 }], { end: null })
  expect(exerciseHistory([open, later, earlier], 'back-squat').map((e) => e.date)).toEqual(['2026-11-17', '2026-11-24'])
  expect(exerciseHistory([earlier], 'bench-press')).toEqual([])
})

it('finds the next set to do', () => {
  const session = s('2026-12-01', three(100, 10), { end: null })
  session.exercises.push({ exerciseId: 'leg-press', target: { sets: 3, reps: 10, weight: 80 }, sets: [] })
  expect(currentPosition(session)).toEqual({ exerciseIndex: 1, setNumber: 1 })
  session.exercises[1].sets = three(80, 10)
  expect(currentPosition(session)).toBeNull()
})

it('splits a barbell load into plates per side', () => {
  expect(platesPerSide(75)).toEqual([25, 2.5])
  expect(platesPerSide(70)).toEqual([25])
  expect(platesPerSide(20)).toEqual([])
  expect(platesPerSide(15)).toEqual([])
})

it('describes each week of the year', () => {
  const weeks = yearWeeks([on('2026-11-30')], '2026-09-07', '2026-12-01')
  expect(weeks).toHaveLength(52)
  expect(weeks[0].start).toBe('2026-01-05')
  expect(weeks.filter((w) => w.state === 'future')).toHaveLength(4)
  expect(weeks.filter((w) => w.state === 'before')).toHaveLength(35)
  expect(weeks.filter((w) => w.state === 'trained')).toHaveLength(1)
  expect(weeks.filter((w) => w.state === 'rest')).toHaveLength(12)
})

it('counts target sets hit', () => {
  const session = s('2026-12-01', [{ weight: 100, reps: 10 }, { weight: 100, reps: 9 }, { weight: 90, reps: 10 }, { weight: 40, reps: 10, warmup: true }])
  expect(targetSetsHit(session)).toEqual({ hit: 1, planned: 3 })
})

it('turns set counts into highlight levels', () => {
  expect(muscleHighlight({ quads: { main: 3, helping: 0 }, lowerBack: { main: 0, helping: 3 } })).toEqual({ quads: 'main', lowerBack: 'also' })
})

it('counts lifts that are now better than their first session', () => {
  expect(improvedLiftCount([on('2026-11-17')])).toBe(0)
  expect(improvedLiftCount([s('2026-11-30', three(105, 10)), on('2026-11-17')])).toBe(1)
  expect(improvedLiftCount([s('2026-11-30', three(95, 10)), on('2026-11-17')])).toBe(0)
})

it('compares bodyweight lifts by reps', () => {
  const first = s('2026-11-17', three(0, 8))
  const more = s('2026-11-30', three(0, 10))
  expect(bestLifts([first, more])['back-squat']).toMatchObject({ weight: 0, reps: 10, date: '2026-11-30' })
  expect(improvedLiftCount([first, more])).toBe(1)
  expect(newBestCount([first, more], '2026-11-30', '2026-12-06')).toBe(1)
  expect(improvedLiftCount([more, s('2026-12-01', three(0, 9))])).toBe(0)
})

it('finds the heaviest set, then the most reps, then the latest day', () => {
  const sessions = [
    s('2026-11-10', three(80, 12)),
    s('2026-11-17', [{ weight: 85, reps: 9 }, { weight: 120, reps: 3, warmup: true }]),
    s('2026-11-24', [{ weight: 85, reps: 10 }]),
    s('2026-11-26', [{ weight: 85, reps: 10 }]),
  ]
  expect(heaviestSet(sessions, 'back-squat')).toEqual({ weight: 85, reps: 10, date: '2026-11-26' })
  expect(heaviestSet(sessions, 'bench-press')).toBeNull()
})

it('sums volume for each recent week, oldest first', () => {
  const weeks = weeklyVolume([on('2026-11-17'), on('2026-11-30'), on('2026-12-01')], '2026-12-01', 3)
  expect(weeks).toEqual([
    { date: '2026-11-16', value: 3000 },
    { date: '2026-11-23', value: 0 },
    { date: '2026-11-30', value: 6000 },
  ])
})

it('counts new bests for each recent week', () => {
  const sessions = [s('2026-11-17', three(100, 5)), s('2026-11-30', three(105, 5))]
  expect(weeklyNewBests(sessions, '2026-12-01', 3).map((w) => w.value)).toEqual([0, 0, 1])
})

it('lists the heaviest set of a lift per session, most recent last', () => {
  const sessions = [s('2026-11-30', three(105, 5)), s('2026-11-17', [{ weight: 90, reps: 5 }, { weight: 100, reps: 3 }]), on('2026-11-24')]
  expect(topSetSeries(sessions, 'back-squat', 2)).toEqual([{ date: '2026-11-24', value: 100 }, { date: '2026-11-30', value: 105 }])
  expect(topSetSeries(sessions, 'bench-press', 2)).toEqual([])
})

it('says whether the week is on pace', () => {
  expect(sessionPace(1, 4, '2026-12-01')).toBe('onTrack') // Tuesday
  expect(sessionPace(0, 4, '2026-12-01')).toBe('behind')
  expect(sessionPace(0, 4, '2026-11-30')).toBe('onTrack') // Monday: nothing is due yet
  expect(sessionPace(4, 4, '2026-12-03')).toBe('met')
  expect(sessionPace(2, 4, '2026-12-06')).toBe('behind') // Sunday
  expect(sessionPace(3, 4, '2026-12-06')).toBe('onTrack')
})
