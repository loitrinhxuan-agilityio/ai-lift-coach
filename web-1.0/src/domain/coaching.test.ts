import { recommend } from './coaching'
import type { Exercise, ExerciseEntry, LiftSet, Target } from './types'

const make = (equipment: Exercise['equipment']): Exercise => ({
  id: equipment, name: equipment, aliases: [], equipment, main: ['chest'], also: [], notes: [],
})
const barbell = make('barbell')
const dumbbell = make('dumbbell')
const bodyweight = make('bodyweight')
const cardio = make('cardio')

const hit = [10, 10, 10]
const miss = [10, 9, 8]

function e(date: string, weight: number, reps: number[], target: Target = { sets: 3, reps: 10, weight }): ExerciseEntry {
  return { date, target, sets: reps.map((r) => ({ weight, reps: r })) }
}
const bw = (date: string, reps: number[]) => e(date, 0, reps)
const three = (weight: number, reps: number): LiftSet[] => [1, 2, 3].map(() => ({ weight, reps }))
const withSets = (sets: LiftSet[]): ExerciseEntry => ({ date: '2026-11-28', target: { sets: 3, reps: 10, weight: 60 }, sets })

describe('increase', () => {
  it('adds 2.5 kg to a barbell lift', () => {
    expect(recommend(barbell, [e('2026-11-28', 60, hit)])).toMatchObject({ action: 'increase', target: { sets: 3, reps: 10, weight: 62.5 } })
  })
  it('adds 2.5 kg to machine, cable and kettlebell lifts', () => {
    for (const kind of ['machine', 'cable', 'kettlebell'] as const) {
      expect(recommend(make(kind), [e('2026-11-28', 40, hit)])!.target.weight).toBe(42.5)
    }
  })
  it('adds 2 kg per dumbbell', () => {
    expect(recommend(dumbbell, [e('2026-11-28', 20, hit)])!.target.weight).toBe(22)
  })
  it('adds one rep to a bodyweight lift', () => {
    const result = recommend(bodyweight, [e('2026-11-28', 0, [8, 8, 8], { sets: 3, reps: 8, weight: 0 })])!
    expect(result.target).toEqual({ sets: 3, reps: 9, weight: 0 })
  })
  it('explains what was done and the change', () => {
    expect(recommend(barbell, [e('2026-11-28', 60, hit)])!.reason).toBe('All 3 sets reached 10 reps at 60 kg on 28 Nov. Add 2.5 kg.')
  })
})

describe('hold', () => {
  it('holds after a first miss and names the sets', () => {
    const result = recommend(barbell, [e('2026-11-28', 60, miss)])!
    expect(result).toMatchObject({ action: 'hold', target: { weight: 60, reps: 10 } })
    expect(result.reason).toBe('1 of 3 sets reached 10 reps at 60 kg on 28 Nov (10, 9, 8). Stay at 60 kg.')
  })
  it('restarts the miss count after a deload', () => {
    const history = [e('2026-11-14', 60, miss), e('2026-11-21', 60, miss), e('2026-11-28', 52.5, miss)]
    expect(recommend(barbell, history)!.action).toBe('hold')
  })
  it('resets the miss count after a hit', () => {
    const history = [e('2026-11-14', 60, miss), e('2026-11-21', 60, hit), e('2026-11-28', 62.5, miss)]
    expect(recommend(barbell, history)!.action).toBe('hold')
  })
  it('counts a session with too few sets as a miss', () => {
    expect(recommend(barbell, [e('2026-11-28', 60, [10, 10])])!.action).toBe('hold')
  })
})

describe('deload', () => {
  it('takes about 10% off after two misses in a row and names both dates', () => {
    const result = recommend(barbell, [e('2026-11-21', 60, miss), e('2026-11-28', 60, miss)])!
    expect(result).toMatchObject({ action: 'deload', target: { weight: 52.5 } })
    expect(result.reason).toBe('Missed twice in a row: 10, 9, 8 reps at 60 kg on 21 Nov and 28 Nov. Down 7.5 kg to 52.5 kg.')
  })
  it('tells the two misses apart when they differ', () => {
    const result = recommend(barbell, [e('2026-11-21', 60, [10, 9, 8]), e('2026-11-28', 60, [9, 8, 8])])!
    expect(result.reason).toBe('Missed twice in a row: 10, 9, 8 reps at 60 kg on 21 Nov, then 9, 8, 8 at 60 kg on 28 Nov. Down 7.5 kg to 52.5 kg.')
  })
  it('says when the weight is already at the smallest step', () => {
    const result = recommend(dumbbell, [e('2026-11-21', 2, miss), e('2026-11-28', 2, miss)])!
    expect(result.reason).toBe('Missed twice in a row: 10, 9, 8 reps at 2 kg on 21 Nov and 28 Nov. Stay at 2 kg, the smallest step.')
    expect(result.change).toBe(0)
  })
  it('words a bodyweight step back in reps', () => {
    const result = recommend(bodyweight, [bw('2026-11-21', miss), bw('2026-11-28', miss)])!
    expect(result.reason).toBe('Missed twice in a row: 10, 9, 8 reps on 21 Nov and 28 Nov. Down 1 rep to 9 reps.')
    expect(result.change).toBe(-1)
  })
  it('does not lose a step to floating point error', () => {
    expect(recommend(barbell, [e('2026-11-21', 100, miss), e('2026-11-28', 100, miss)])!.target.weight).toBe(90)
  })
  it('rounds a dumbbell deload down to 2 kg and never below one step', () => {
    expect(recommend(dumbbell, [e('2026-11-21', 20, miss), e('2026-11-28', 20, miss)])!.target.weight).toBe(18)
    expect(recommend(dumbbell, [e('2026-11-21', 2, miss), e('2026-11-28', 2, miss)])!.target.weight).toBe(2)
  })
  it('lowers bodyweight reps', () => {
    expect(recommend(bodyweight, [bw('2026-11-21', miss), bw('2026-11-28', miss)])!.target.reps).toBe(9)
  })
})

describe('which sets count', () => {
  it('ignores warm-up sets', () => {
    const entry = withSets([{ weight: 40, reps: 3, warmup: true }, ...three(60, 10)])
    expect(recommend(barbell, [entry])!.target.weight).toBe(62.5)
  })
  it('judges mixed weights at the heaviest', () => {
    const entry = withSets([{ weight: 60, reps: 10 }, { weight: 60, reps: 10 }, { weight: 55, reps: 10 }])
    expect(recommend(barbell, [entry])).toMatchObject({ action: 'hold', target: { weight: 60 } })
  })
  it('skips an entry with only warm-ups', () => {
    const warmups: ExerciseEntry = { date: '2026-11-28', target: { sets: 3, reps: 10, weight: 62.5 }, sets: [{ weight: 40, reps: 5, warmup: true }] }
    expect(recommend(barbell, [e('2026-11-21', 60, hit), warmups])!.target.weight).toBe(62.5)
  })
})

it('gives no recommendation for cardio or without history', () => {
  expect(recommend(cardio, [e('2026-11-28', 0, hit)])).toBeNull()
  expect(recommend(barbell, [])).toBeNull()
})

it('reports how far the next target moves', () => {
  expect(recommend(barbell, [e('2026-11-28', 60, hit)])!.change).toBe(2.5)
  expect(recommend(dumbbell, [e('2026-11-28', 20, hit)])!.change).toBe(2)
  expect(recommend(bodyweight, [bw('2026-11-28', hit)])!.change).toBe(1)
  expect(recommend(barbell, [e('2026-11-28', 60, miss)])!.change).toBe(0)
  expect(recommend(barbell, [e('2026-11-21', 60, miss), e('2026-11-28', 60, miss)])!.change).toBe(-7.5)
})
