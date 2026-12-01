import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { countedSessions, sessionsInRange, targetSetsHit } from '../../domain/calc'
import { formatDay, formatRange, formatWeekday, plural } from '../../domain/format'
import { DAY_STATE_LABEL, phaseFor, type DayMarkState, type ProgramDay } from '../../domain/plan'
import type { Exercise } from '../../domain/types'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'
import { TellClaude } from '../../ui/TellClaude'
import { sessionSummary } from '../training/sessionText'
import { usePlan, weeksOf, type PlanData } from './usePlan'

const BACK = { to: '/plan/program', label: 'Program' }
const TONE: Record<DayMarkState, 'good' | 'warn' | 'plain'> = {
  done: 'good', changed: 'warn', underway: 'warn', missed: 'warn', planned: 'plain', rest: 'plain',
}

export function WeekPage() {
  const { id = '' } = useParams()
  const query = usePlan()
  return <QueryState query={query}>{(data) => <Week id={id} {...data} />}</QueryState>
}

/** Why a finished day counts as changed. */
function changeReason({ plan, sessions }: ProgramDay): string {
  const session = sessions[0]
  if (!plan || session.kind !== plan.kind) return 'Not what was planned for this day.'
  const { hit, planned } = targetSetsHit(session)
  return `${hit} of ${planned} target sets hit.`
}

function Day({ day, today, exercises }: { day: ProgramDay; today: string; exercises: Exercise[] }) {
  const isToday = day.date === today
  return (
    <li className="grid gap-x-4 gap-y-1 py-3 md:grid-cols-[9rem_1fr]">
      <h2 className="text-xs text-muted md:pt-0.5">{`${formatWeekday(day.date)} ${formatDay(day.date)}${isToday ? ' · today' : ''}`}</h2>
      <div className="min-w-0">
        {day.state === 'rest' ? (
          <p className="text-sm text-muted">Rest</p>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {day.sessions.length > 0 ? <Done day={day} /> : <ToCome day={day} isToday={isToday} exercises={exercises} />}
            </div>{' '}
            <StatusChip label={DAY_STATE_LABEL[day.state]} tone={TONE[day.state]} />
          </div>
        )}
      </div>
    </li>
  )
}

/** What was logged on the day, each session opening its page. */
function Done({ day }: { day: ProgramDay }) {
  const planned = day.plan?.name
  return (
    <>
      {day.sessions.map((session) => (
        <Link key={session.id} to={`/training/sessions/${session.id}`} className="flex min-h-11 flex-col justify-center underline-offset-4 hover:underline">
          <span className="text-sm font-medium">{session.name}</span>{' '}
          <span className="text-xs text-muted tabular-nums">{sessionSummary(session)}</span>
        </Link>
      ))}
      {day.state === 'changed' && <p className="text-xs text-muted">{changeReason(day)}</p>}
      {planned && !day.sessions.some((s) => s.name === planned) && <p className="text-xs text-muted">{`Planned: ${planned}`}</p>}
      {day.state === 'underway' && <Link to="/today/during" className={TEXT_LINK}>Continue today’s workout</Link>}
    </>
  )
}

/** A planned day with nothing logged. Today's links to its targets. */
function ToCome({ day, isToday, exercises }: { day: ProgramDay; isToday: boolean; exercises: Exercise[] }) {
  const { name, minutes, kind, exerciseIds } = day.plan!
  return (
    <>
      <p className="text-sm font-medium">
        {name}
        <span className="font-normal text-muted">{` · about ${minutes} min`}</span>
      </p>
      {kind === 'strength' && <p className="mt-0.5 text-xs text-muted">{exerciseIds.map((id) => exercises.find((e) => e.id === id)!.name).join(', ')}</p>}
      {isToday && <Link to="/today/before" className={TEXT_LINK}>Today’s targets</Link>}
    </>
  )
}

function Week({ id, ...data }: PlanData & { id: string }) {
  const { day, profile, program, plan, sessions, exercises } = data
  const weeks = weeksOf(data)
  const week = weeks.find((w) => String(w.number) === id)
  if (!week) {
    return (
      <StatePage back={BACK} title="Week not found" text={`The program has weeks 1 to ${program.weeks}.`}>
        <Link to="/plan/program" className={PRIMARY}>See the program</Link>
      </StatePage>
    )
  }
  const done = countedSessions(sessionsInRange(sessions, week.from, week.to)).length
  const phase = phaseFor(plan.phases, week.number)
  const over = week.to < day.today
  const facts = [formatRange(week.from, week.to), phase && `${phase.name} phase`, `${done} of ${plural(profile.weeklySessions, 'session')}`]
  const [before, after] = [weeks[week.number - 2], weeks[week.number]]

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={BACK} title={`Week ${week.number}`} meta={facts.filter(Boolean).join(' · ')} />
      <Card className="py-1! md:py-1!">
        <ul aria-label="Days" className="divide-y divide-line">
          {week.days.map((d) => <Day key={d.date} day={d} today={day.today} exercises={exercises} />)}
        </ul>
      </Card>
      {!over && <p className="text-xs text-muted">Weights are worked out from your latest sets, so they show on the day.</p>}
      <Card>
        <TellClaude phrase={over ? `How did week ${week.number} go?` : `Can we move a session in week ${week.number}, and to when?`} />
      </Card>
      <nav aria-label="Other weeks" className="flex flex-wrap justify-between gap-3">
        {before ? <Link to={`/plan/week/${before.number}`} className={OUTLINE}><ChevronLeft aria-hidden className="size-4" />{`Week ${before.number}`}</Link> : <span />}
        {after && <Link to={`/plan/week/${after.number}`} className={OUTLINE}>{`Week ${after.number}`}<ChevronRight aria-hidden className="size-4" /></Link>}
      </nav>
    </div>
  )
}
