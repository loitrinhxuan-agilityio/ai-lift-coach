import { ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { muscleSets, sessionsInRange } from '../../domain/calc'
import { addDays } from '../../domain/dates'
import { formatDay, formatWeekday, MUSCLE_LABEL, plural } from '../../domain/format'
import type { DayState, Exercise, Muscle, Session } from '../../domain/types'
import { PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { MuscleFigure } from '../../ui/MuscleFigure'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { sessionSummary } from '../training/sessionText'
import { suggestedPhrase } from './dashboard/phrase'
import { PlanRows } from './PlanRows'

const TODAY = { to: '/today', label: 'Today' }

interface Data {
  day: DayState
  sessions: Session[]
  exercises: Exercise[]
}

export function BeforePage() {
  const query = useQuery<Data>(async (s) => {
    const [day, sessions, exercises] = await Promise.all([s.getDay(), s.listSessions(), s.listExercises()])
    return { day, sessions, exercises }
  })
  return <QueryState query={query}>{(data) => <Before {...data} />}</QueryState>
}

function Before({ day, sessions, exercises }: Data) {
  const service = useService()
  const navigate = useNavigate()
  const busy = useRef(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  if (day.state === 'after') {
    return (
      <StatePage back={TODAY} title="Today's workout is done" text="Nice work. The summary is ready.">
        <Link to={`/today/after/${day.sessionId}`} className={PRIMARY}>See the summary</Link>
      </StatePage>
    )
  }
  if (day.state === 'during') {
    return (
      <StatePage back={TODAY} title="Workout in progress" text="Pick up where you left off.">
        <Link to="/today/during" className={PRIMARY}>Continue</Link>
      </StatePage>
    )
  }
  const plan = day.plan
  if (!plan) return <StatePage back={TODAY} title="Nothing planned" text="Rest today, or tell Claude what you did." />

  const start = async () => {
    if (busy.current) return
    busy.current = true
    setStarting(true)
    setError('')
    try {
      await service.startSession()
      navigate('/today/during')
    } catch (cause) {
      busy.current = false
      setStarting(false)
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const earlier = sessions.filter((s) => s.date < day.today)
  const last = earlier[0]
  const since = addDays(day.today, -2)
  const recent = muscleSets(sessionsInRange(sessions, since, addDays(day.today, -1)), exercises)
  const worked = (Object.keys(recent) as Muscle[]).filter((muscle) => recent[muscle]!.main > 0)
  const recovering = Object.fromEntries(worked.map((muscle) => [muscle, 'main'])) as Partial<Record<Muscle, 'main'>>
  const title = worked.length > 0 ? 'Still recovering' : 'All recovered'

  return (
    <div className="space-y-4">
      <PageHeader
        back={TODAY}
        title={plan.name}
        meta={`${formatWeekday(plan.date)} ${formatDay(plan.date)} · about ${plan.minutes} min · ${plural(plan.exercises.length, 'lift')}`}
      />
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-4">
        <Card as="section" aria-label="Today’s targets" className="pt-1.5 md:pt-2">
          <PlanRows linked plan={plan} earlier={earlier} exercises={exercises} />
          <button type="button" className={`mt-3 w-full ${PRIMARY}`} disabled={starting} onClick={start}>Start workout</button>
          {error && <p role="alert" className="mt-2 rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
          <div className="mt-3 border-t border-line pt-3">
            <TellClaude phrase={suggestedPhrase(day, sessions, exercises)} />
          </div>
        </Card>

        <div className="space-y-2.5 md:space-y-3">
          <Card as="section">
            <h2 className={CARD_TITLE}>{title}</h2>
            <p className="mt-1 text-xs text-pretty text-muted">
              {worked.length > 0
                ? `Main muscles trained since ${formatDay(since)}: ${worked.map((muscle) => MUSCLE_LABEL[muscle]).join(', ')}.`
                : `No muscle has been a main muscle since ${formatDay(since)}.`}
            </p>
            <div className="mt-3 h-64"><MuscleFigure view="both" highlight={recovering} title={title} /></div>
          </Card>
          {last && (
            <Card as="section" className="py-1.5! md:py-2!">
              <Link to={`/training/sessions/${last.id}`} className="flex min-h-14 items-center justify-between gap-3">
                <span>
                  <span className="block text-xs text-muted">Last session</span>{' '}
                  <span className="block text-sm font-medium">{last.name} · {formatDay(last.date)}</span>{' '}
                  <span className="block text-xs text-muted tabular-nums">{sessionSummary(last)}</span>
                </span>
                <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
