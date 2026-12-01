import type { IsoDate } from './types'

/** The demo clock. Never read "today" from the system clock. */
export const DEMO_TODAY: IsoDate = '2026-12-01'

const DAY_MS = 86_400_000

export function toUtc(date: IsoDate): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

const toIso = (date: Date): IsoDate => date.toISOString().slice(0, 10)

export function addDays(date: IsoDate, n: number): IsoDate {
  return toIso(new Date(toUtc(date).getTime() + n * DAY_MS))
}

/** Monday of the week containing `date`. */
export function weekStart(date: IsoDate): IsoDate {
  return addDays(date, -((toUtc(date).getUTCDay() + 6) % 7))
}
