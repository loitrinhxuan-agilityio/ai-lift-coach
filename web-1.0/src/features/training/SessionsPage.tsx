import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { countedSessions, sessionsInRange, totalMinutes } from '../../domain/calc'
import { addDays, toUtc, weekStart } from '../../domain/dates'
import { formatRange, formatSpan, formatWeekday, plural } from '../../domain/format'
import type { Session } from '../../domain/types'
import { Card, CARD_TITLE, METRIC } from '../../ui/Card'
import { Segmented } from '../../ui/Segmented'
import { EmptyState } from '../../ui/States'
import { Segments } from '../today/dashboard/graphics'
import { KIND_LABEL, sessionSummary } from './sessionText'
import { useTraining, type TrainingData } from './TrainingLayout'

type Filter = 'all' | 'strength' | 'cardio' | 'outdoor'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'outdoor', label: 'Outdoors' },
]

const matches = (filter: Filter, { kind }: Session) =>
  filter === 'all' || kind === filter || (filter === 'cardio' && kind === 'outdoor')

export function SessionsPage() {
  return <List {...useTraining()} />
}

function List({ day, sessions, profile }: TrainingData) {
  const [filter, setFilter] = useState<Filter>('all')
  const counted = countedSessions(sessions)
  const recent = sessionsInRange(counted, addDays(day.today, -6), day.today)
  const from = weekStart(day.today)
  const thisWeek = sessionsInRange(counted, from, addDays(from, 6))

  const weeks = new Map<string, Session[]>()
  for (const session of sessions.filter((s) => matches(filter, s))) {
    const week = weekStart(session.date)
    weeks.set(week, [...(weeks.get(week) ?? []), session])
  }

  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        <Card>
          <h2 className={CARD_TITLE}>Last 7 days</h2>
          <p className={`mt-2 ${METRIC}`}>{recent.length}</p>
          <p className="text-xs text-muted">{recent.length === 1 ? 'session' : 'sessions'} · {formatSpan(totalMinutes(recent))}</p>
        </Card>
        <div role="group" aria-label="This week">
          <Card className="h-full">
            <div className="flex items-center justify-between">
              <h2 className={CARD_TITLE}>This week</h2>
              <Link to="/plan" className="-my-3 inline-flex min-h-11 items-center gap-1 text-[13px] font-medium text-text-2 hover:underline">Plan<ChevronRight aria-hidden className="size-3.5" /></Link>
            </div>
            <p className={`mt-2 ${METRIC}`}>{thisWeek.length} <span className="text-xs text-muted">of {profile.weeklySessions} sessions</span></p>
            <div className="mt-3"><Segments done={thisWeek.length} total={profile.weeklySessions} /></div>
          </Card>
        </div>
      </div>

      <Segmented<Filter> label="Show" value={filter} onChange={setFilter} options={FILTERS} />

      {weeks.size === 0 && <EmptyState title="No sessions of this kind" />}
      {[...weeks].map(([week, list]) => (
        <section key={week} className="space-y-2">
          <h2 className="px-1 text-xs font-medium text-muted">
            {formatRange(week, addDays(week, 6))} · {plural(list.length, 'session')}
          </h2>
          <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface md:rounded-[18px]">
            {list.map((session) => (
              <li key={session.id}>
                <Link to={`/training/sessions/${session.id}`} className="flex items-center gap-4 p-3 hover:bg-surface-2">
                  <span className="w-12 text-center">
                    <span className={`block ${METRIC}`}>{toUtc(session.date).getUTCDate()}</span>
                    <span className="block text-xs text-muted uppercase">{formatWeekday(session.date).slice(0, 3)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-sm font-medium">{session.name}</span>
                    <span className="ml-2 text-xs text-muted">{KIND_LABEL[session.kind]}</span>
                    {session.end === null && <span className="ml-2 rounded-full bg-tint-warn px-2 py-0.5 text-xs">In progress</span>}
                    <span className="block text-xs text-muted tabular-nums">{sessionSummary(session)}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
