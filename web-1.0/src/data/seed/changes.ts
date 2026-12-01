import type { Change, IsoDate } from '../../domain/types'

/** What a seeded change points at; the store describes it from the record itself. */
export type SeedRecord =
  | { session: string }
  | { meal: string }
  | { reading: IsoDate }
  | { ache: string; date: IsoDate }
  | { note: string }
  /** Set up when the log began: described by the store, never undone. */
  | { setup: 'goals' | 'program' | 'food' | 'agent' }

export type SeedChange = [date: IsoDate, time: string, who: Change['who'], record: SeedRecord]

/** Newest first. Claude's latest here is the moment it was "last heard". */
export const seedChanges: SeedChange[] = [
  ['2026-12-01', '12:30', 'Claude', { meal: 'm-2026-12-01-chicken-rice' }],
  ['2026-12-01', '07:30', 'Claude', { meal: 'm-2026-12-01-porridge' }],
  ['2026-11-30', '19:30', 'Claude', { meal: 'm-2026-11-30-salmon' }],
  ['2026-11-30', '19:05', 'Claude', { ache: 'left-knee', date: '2026-11-30' }],
  ['2026-11-30', '18:55', 'Claude', { session: 's-2026-11-30' }],
  ['2026-11-30', '16:00', 'Claude', { meal: 'm-2026-11-30-yogurt' }],
  ['2026-11-30', '12:30', 'Claude', { meal: 'm-2026-11-30-chicken-rice' }],
  ['2026-11-30', '07:10', 'Claude', { reading: '2026-11-30' }],
  ['2026-11-28', '08:40', 'Claude', { session: 's-2026-11-28' }],
  ['2026-11-27', '12:10', 'Claude', { note: 'units' }],
  ['2026-11-24', '19:10', 'Claude', { session: 's-2026-11-24' }],
  ['2026-11-23', '07:15', 'Claude', { reading: '2026-11-23' }],
  ['2026-09-07', '19:40', 'Claude', { setup: 'goals' }],
  ['2026-09-07', '19:35', 'Claude', { setup: 'program' }],
  ['2026-09-07', '19:30', 'Claude', { setup: 'food' }],
  ['2026-09-07', '07:00', 'You', { setup: 'agent' }],
]
