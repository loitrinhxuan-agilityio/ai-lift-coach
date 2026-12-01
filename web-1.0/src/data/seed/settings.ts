import { PLATES } from '../../domain/calc'
import type { Access, CheckIn, Gym, Note } from '../../domain/types'
import { profile } from './history'

export const checkIns: CheckIn[] = [
  { id: 'morning', name: 'Morning look at the day’s plan', on: true },
  { id: 'weekly', name: 'Recap of the week on Monday', on: true },
  { id: 'stalls', name: 'A word when a lift stops moving', on: true },
]

export const gym: Gym = { barKg: 20, platesKg: PLATES, dumbbells: { min: 2, max: 50 }, kettlebellsKg: [] }

export const notes: Note[] = [
  { id: 'warm-up', area: 'training', text: 'Warm up the left knee for ten easy minutes before squats.', from: 'Claude', date: '2026-11-24', health: true },
  { id: 'units', area: 'units', text: 'Show weights in kilograms and distances in kilometres.', from: 'Claude', date: '2026-11-27' },
  { id: 'sundays', area: 'other', text: 'Keep Sundays free of training.', from: 'Claude', date: profile.startDate },
]

/** The seeded agent; when it was last heard is worked out by the store. */
export const access: Access[] = [
  { id: 'agent-claude', kind: 'agent', name: profile.agent.name, addedOn: profile.startDate, keyHint: 'demo-key-0001', lastHeard: null },
]
