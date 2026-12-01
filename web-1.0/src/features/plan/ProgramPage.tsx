import { addDays } from '../../domain/dates'
import { formatDay, formatRange, formatWeekday, plural } from '../../domain/format'
import { goalStatus } from '../../domain/goals'
import { phaseFor, plannedDaysTrained, programWeekDates, type ProgramWeek } from '../../domain/plan'
import type { ProgramPhase } from '../../domain/types'
import { Link } from 'react-router'
import { Card, CARD_TITLE } from '../../ui/Card'
import { RowLink } from '../../ui/CardLink'
import { PageHeader } from '../../ui/PageHeader'
import { EmptyState, QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { GoalChip } from '../goals/goalText'
import { Meter } from '../today/dashboard/graphics'
import { DayKey, DayMark } from './DayMark'
import { stateWords } from './dayText'
import { usePlan, weeksOf, type PlanData } from './usePlan'

const BACK = { to: '/plan', label: 'Plan' }
const ROW = 'grid grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] items-center gap-1'

export function ProgramPage() {
  const query = usePlan()
  return <QueryState query={query}>{(data) => <Program {...data} />}</QueryState>
}

/** "Done", the week it is in, or when it starts. */
function phaseState(phase: ProgramPhase, week: number, startDate: string): string {
  if (week > phase.to) return 'Done'
  if (week >= phase.from) return `Under way: week ${week - phase.from + 1} of ${phase.to - phase.from + 1}`
  return `Starts ${formatDay(programWeekDates(startDate, phase.from)[0])}`
}

function WeekRow({ week }: { week: ProgramWeek }) {
  const days = week.days.filter((d) => d.state !== 'rest').map((d) => `${formatWeekday(d.date).slice(0, 3)} ${stateWords(d).replace(' as planned', '')}`)
  return (
    <li>
      <Link to={`/plan/week/${week.number}`} className={`${ROW} min-h-11 rounded-lg px-1 py-1 hover:bg-surface-2 ${week.current ? 'bg-surface-2' : ''}`}>
        <span className="text-xs">
          <span className={week.current ? 'font-semibold' : 'text-muted'}>{`Week ${week.number}`}</span>
          <span className="sr-only">{`${week.current ? ', this week' : ''}: ${days.join('; ') || 'no training days'}`}</span>
          {week.current && <span aria-hidden className="block text-muted">Now</span>}
        </span>
        {week.days.map((day) => <DayMark key={day.date} state={day.state} className="h-6" />)}
      </Link>
    </li>
  )
}

function Program(data: PlanData) {
  const { day, profile, program, plan, sessions, goals, readings } = data
  const weeks = weeksOf(data)
  if (weeks.length === 0 || plan.days.length === 0) {
    return (
      <div className="space-y-4">
        <PageHeader back={BACK} title="Program" />
        <EmptyState title="No program yet">Ask Claude to suggest one.</EmptyState>
      </div>
    )
  }
  const { trained, planned } = plannedDaysTrained(weeks, day.today)

  return (
    <div className="space-y-4">
      <PageHeader back={BACK} title={program.name} meta={`Week ${program.week} of ${program.weeks} · ${program.phase} phase · ${formatRange(weeks[0].from, weeks.at(-1)!.to)}`} />
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
        <div className="space-y-2.5 md:space-y-3">
          <Card as="section" aria-label="Phases">
            <h2 className={CARD_TITLE}>Phases</h2>
            <ul className="mt-1 divide-y divide-line">
              {plan.phases.map((phase) => (
                <li key={phase.name} className="py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className={`text-sm ${phase === phaseFor(plan.phases, program.week) ? 'font-semibold' : 'font-medium'}`}>{phase.name}</h3>
                    <span className="text-xs text-muted">{phase.from === phase.to ? `Week ${phase.from}` : `Weeks ${phase.from} to ${phase.to}`}</span>
                  </div>
                  <p className="mt-1 mb-2 text-sm text-text-2">{phase.about}</p>
                  <Meter fraction={Math.max(0, program.week - phase.from + 1) / (phase.to - phase.from + 1)} />
                  <p className="mt-1.5 text-xs text-muted">{phaseState(phase, program.week, profile.startDate)}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card as="section" aria-label="Weeks" className="space-y-3">
            <div>
              <h2 className={CARD_TITLE}>Weeks</h2>
              <p className="text-xs text-muted">{`${trained} of ${planned} planned days trained before today.`}</p>
            </div>
            <DayKey />
            <div>
              <div aria-hidden className={`${ROW} px-1 pb-1 text-center text-xs text-muted`}>
                <span />
                {Array.from({ length: 7 }, (_, i) => <span key={i}>{formatWeekday(addDays(weeks[0].from, i)).slice(0, 2)}</span>)}
              </div>
              <ul className="space-y-0.5">
                {weeks.map((week) => <WeekRow key={week.number} week={week} />)}
              </ul>
            </div>
          </Card>
        </div>

        <div className="space-y-2.5 md:space-y-3">
          <Card as="section" aria-label="Goals">
            <h2 className={CARD_TITLE}>Goals</h2>
            {goals.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No goals set.</p>
            ) : (
              <ul className="mt-1 divide-y divide-line">
                {goals.map((goal) => {
                  const { fraction, status } = goalStatus(goal, sessions, readings, day.today)
                  return (
                    <li key={goal.id}>
                      <Link to={`/goals/${goal.id}`} className="block py-2.5 underline-offset-4 hover:underline">
                        <span className="flex items-start justify-between gap-3">
                          <span className="text-sm font-medium">{goal.title}</span>{' '}
                          <GoalChip status={status} />
                        </span>{' '}
                        <span className="mt-2 mb-1.5 block"><Meter fraction={fraction} /></span>
                        <span className="block text-xs text-muted">{`${Math.round(fraction * 100)}% of the way`}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          <Card as="section" aria-label="Programs">
            <h2 className={CARD_TITLE}>Programs</h2>
            <ul className="mt-1 text-sm">
              <RowLink to={`/plan/week/${program.week}`}>
                <span>
                  <span className="block font-medium">{program.name}</span>{' '}
                  <span className="block text-xs text-muted">{`Current · ${plural(program.weeks, 'week')}`}</span>
                </span>{' '}
                <span className="text-xs text-muted">{`Week ${program.week}`}</span>
              </RowLink>
            </ul>
            <p className="border-t border-line py-3 text-xs text-muted">{`No earlier programs: this one began with your log on ${formatDay(profile.startDate)}.`}</p>
            <TellClaude phrase="What program would you suggest after this one, and why?" />
          </Card>
        </div>
      </div>
    </div>
  )
}
