import { targetSetsHit } from './calc'
import { addDays, weekStart } from './dates'
import type { IsoDate, PlanDay, ProgramPhase, Session } from './types'

export type DayMarkState = 'done' | 'changed' | 'underway' | 'missed' | 'planned' | 'rest'

export const DAY_STATE_LABEL: Record<DayMarkState, string> = {
  done: 'Done as planned',
  changed: 'Done, changed',
  underway: 'In progress',
  missed: 'Missed',
  planned: 'Planned',
  rest: 'Rest',
}

export interface ProgramDay {
  date: IsoDate
  plan: PlanDay | null
  sessions: Session[]
  state: DayMarkState
}

export interface ProgramWeek {
  number: number
  from: IsoDate
  to: IsoDate
  current: boolean
  days: ProgramDay[]
}

/** Monday and Sunday of a program week; week 1 holds the first day of the log. */
export function programWeekDates(startDate: IsoDate, week: number): [from: IsoDate, to: IsoDate] {
  const from = addDays(weekStart(startDate), 7 * (week - 1))
  return [from, addDays(from, 6)]
}

/** As planned: the planned kind of session, with every target set hit. */
const asPlanned = (plan: PlanDay, session: Session) => {
  if (session.kind !== plan.kind) return false
  const { hit, planned } = targetSetsHit(session)
  return hit >= planned
}

function dayState(plan: PlanDay | null, sessions: Session[], date: IsoDate, today: IsoDate): DayMarkState {
  if (sessions.some((s) => s.end === null)) return 'underway'
  if (sessions.length > 0) return plan && sessions.some((s) => asPlanned(plan, s)) ? 'done' : 'changed'
  if (!plan) return 'rest'
  return date < today ? 'missed' : 'planned'
}

interface Input {
  days: PlanDay[]
  sessions: Session[]
  startDate: IsoDate
  weeks: number
  today: IsoDate
  /** Nothing is planned today, whatever the usual week says. */
  restToday: boolean
}

export function programWeeks({ days, sessions, startDate, weeks, today, restToday }: Input): ProgramWeek[] {
  return Array.from({ length: weeks }, (_, i) => {
    const [from, to] = programWeekDates(startDate, i + 1)
    return {
      number: i + 1,
      from,
      to,
      current: today >= from && today <= to,
      days: Array.from({ length: 7 }, (_, offset) => {
        const date = addDays(from, offset)
        const plan = restToday && date === today ? null : (days.find((d) => d.weekday === offset + 1) ?? null)
        const done = sessions.filter((s) => s.date === date)
        return { date, plan, sessions: done, state: dayState(plan, done, date, today) }
      }),
    }
  })
}

/** Planned days before today, and how many of them had a session. */
export function plannedDaysTrained(weeks: ProgramWeek[], today: IsoDate): { trained: number; planned: number } {
  const past = weeks.flatMap((w) => w.days).filter((d) => d.plan && d.date < today)
  return { trained: past.filter((d) => d.sessions.length > 0).length, planned: past.length }
}

export function phaseFor(phases: ProgramPhase[], week: number): ProgramPhase | undefined {
  return phases.find((phase) => week >= phase.from && week <= phase.to)
}
