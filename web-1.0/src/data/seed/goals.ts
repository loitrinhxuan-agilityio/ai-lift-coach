import type { Ache, Benchmark, Goal, Habit } from '../../domain/types'

/** The first goal is the one Today shows. */
export const goals: Goal[] = [
  { id: 'body-fat', title: 'Body fat to 16%', kind: 'bodyfat', unit: '%', start: 21, target: 16, due: '2027-02-28', setOn: '2026-09-07', setBy: 'Claude', why: 'Get leaner while the lifts keep going up.' },
  { id: 'back-squat', title: 'Squat 100 kg', kind: 'lift', exerciseId: 'back-squat', unit: 'kg', start: 60, target: 100, due: '2027-04-30', setOn: '2026-09-07', setBy: 'Claude', why: 'A round number to work towards on the main lower-body lift.' },
  { id: 'five-km', title: '5 km under 26:00', kind: 'time', exerciseId: 'running', distanceKm: 5, unit: 's', start: 1800, target: 1560, due: '2027-03-31', setOn: '2026-09-07', setBy: 'Claude', why: 'Keep fitness for running while lifting four days a week.' },
]

export const habits: Habit[] = [
  { id: 'train', title: 'Train 4 times a week', kind: 'sessions', perWeek: 4, unit: 'sessions' },
  { id: 'protein', title: '150 g protein, 5 days a week', kind: 'protein', perWeek: 5, grams: 150, unit: 'days' },
]

export const benchmarks: Benchmark[] = [
  { id: 'run-5k', title: '5 km time', exerciseId: 'running', measure: 'time', distanceKm: 5 },
  { id: 'pull-ups', title: 'Pull-ups in one set', exerciseId: 'pull-up', measure: 'reps' },
]

export const aches: Ache[] = [
  {
    id: 'left-knee', area: 'Left knee',
    entries: [
      { date: '2026-11-10', level: 4, note: 'At the bottom of squats.' },
      { date: '2026-11-17', level: 5, note: 'Squats felt heavy.' },
      { date: '2026-11-24', level: 3, note: 'Better after a longer warm-up.' },
      { date: '2026-11-30', level: 2, note: 'Only on stairs.' },
    ],
  },
]
