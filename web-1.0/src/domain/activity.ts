import { addDays } from './dates'
import type { IsoDate } from './types'

export const UNDO_DAYS = 7

/** A change can be taken back for seven days. */
export function recentEnoughToUndo(date: IsoDate, today: IsoDate): boolean {
  return date >= addDays(today, -UNDO_DAYS)
}
