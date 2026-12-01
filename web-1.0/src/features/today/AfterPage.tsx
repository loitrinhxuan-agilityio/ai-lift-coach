import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { muscleHighlight, muscleSets, sessionMinutes, targetSetsHit, workingSets } from '../../domain/calc'
import { EFFORT_LABEL, FEEL_LABEL, formatDay, formatDone, formatTarget, formatWeekday, plural } from '../../domain/format'
import type { Exercise, PlannedWorkout, Session } from '../../domain/types'
import { PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { MuscleFigure } from '../../ui/MuscleFigure'
import { MuscleLegend, MuscleList } from '../../ui/MuscleKey'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { sessionSummary } from '../training/sessionText'
import { Segments } from './dashboard/graphics'
import { TARGET, tidy } from './PlanRows'

const TODAY = { to: '/today', label: 'Today' }

interface Data {
  session: Session | null
  next: PlannedWorkout | null
  exercises: Exercise[]
}

export function AfterPage() {
  const { id = '' } = useParams()
  const query = useQuery<Data>(async (s) => {
    const [session, next, exercises] = await Promise.all([s.getSession(id), s.getNextWorkout(), s.listExercises()])
    return { session, next, exercises }
  }, [id])
  return <QueryState query={query}>{(data) => <After {...data} />}</QueryState>
}

function After({ session, next, exercises }: Data) {
  const service = useService()
  const [error, setError] = useState('')

  if (!session || session.end === null) {
    return (
      <StatePage back={TODAY} title="Workout not found" text="It may still be running, or the page was reloaded and the demo data reset.">
        <Link to="/today" className={PRIMARY}>Go to Today</Link>
      </StatePage>
    )
  }

  const byId = new Map(exercises.map((e) => [e.id, e]))
  const sets = session.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)
  const { hit, planned } = targetSetsHit(session)
  const trained = muscleSets([session], exercises)
  if (session.cardio) byId.get(session.cardio.exerciseId)?.main.forEach((m) => (trained[m] = { main: 1, helping: 0 }))
  const first = next?.exercises[0]

  const confirm = () =>
    service.confirmSession(session.id).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause)))

  return (
    <div className="space-y-4">
      <PageHeader
        back={TODAY}
        title={`${session.name}, done`}
        meta={`${formatWeekday(session.date)} ${formatDay(session.date)} · ${session.start} – ${session.end}`}
      />
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
        <Card as="section" aria-label="Summary">
          <p className="text-xs text-muted">{sessionMinutes(session)} min{sets > 0 && ` · ${plural(sets, 'set')}`}</p>
          {session.cardio && <p className={`mt-1 ${TARGET}`}>{sessionSummary(session)}</p>}
          {planned > 0 && (
            <>
              <p className={`mt-1 mb-3 ${TARGET}`}>{hit} of {planned} target sets hit</p>
              <Segments done={hit} total={planned} label={`${hit} of ${planned} sets reached their target`} />
            </>
          )}
          {session.exercises.length > 0 && (
            <ul aria-label="What you lifted" className="mt-3 divide-y divide-line border-t border-line">
              {session.exercises.map((logged) => {
                const exercise = byId.get(logged.exerciseId)!
                const lift = targetSetsHit({ ...session, exercises: [logged] })
                return (
                  <li key={logged.exerciseId} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                    <span className="text-sm font-medium">{exercise.name}</span>{' '}
                    <span className="text-xs text-muted tabular-nums">{lift.hit} of {lift.planned} sets on target</span>
                    <span className="w-full text-base font-semibold tabular-nums">{tidy(formatDone(workingSets(logged.sets), exercise.equipment))}</span>
                  </li>
                )
              })}
            </ul>
          )}
          <dl className="grid grid-cols-[auto_1fr_auto] gap-x-4 gap-y-1 border-t border-line py-3 text-sm">
            <dt className="text-muted">Effort</dt>
            <dd className="font-semibold">{session.effort ? EFFORT_LABEL[session.effort] : 'Not set'}</dd>
            <dd className="text-xs text-muted">from {session.source}</dd>
            <dt className="text-muted">Felt</dt>
            <dd className="font-semibold">{session.feel ? FEEL_LABEL[session.feel] : 'Not set'}</dd>
            <dd className="text-xs text-muted">from {session.source}</dd>
          </dl>
          <button type="button" disabled={session.confirmed} onClick={confirm} className={`w-full ${PRIMARY}`}>
            {session.confirmed ? 'Confirmed' : 'Confirm summary'}
          </button>
          <p role="status" className="mt-2 text-center text-xs text-muted">
            {session.confirmed ? 'You confirmed this summary.' : 'Confirm once the numbers match what you did.'}
          </p>
          {error && <p role="alert" className="mt-2 rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
          <Link to={`/training/sessions/${session.id}`} className={`${TEXT_LINK} w-full`}>See the session</Link>
        </Card>

        <div className="space-y-2.5 md:space-y-3">
          {next && (
            <Card as="section" aria-label="Next workout">
              <h2 className={CARD_TITLE}>Next: {next.name}</h2>
              <p className="text-xs text-muted">{formatWeekday(next.date)} {formatDay(next.date)}</p>
              {first && (
                <div className="mt-3 border-t border-line pt-3">
                  <p className="text-sm text-text-2">{byId.get(first.exerciseId)!.name}</p>
                  <p className={TARGET}>{tidy(formatTarget(first.target, byId.get(first.exerciseId)!.equipment))}</p>
                </div>
              )}
            </Card>
          )}
          <Card as="section">
            <h2 className={CARD_TITLE}>Muscles trained</h2>
            <div className="my-3 h-64"><MuscleFigure view="both" highlight={muscleHighlight(trained)} title="Muscles trained" /></div>
            <MuscleLegend />
            {!session.cardio && <MuscleList trained={trained} className="mt-3 border-t border-line" />}
          </Card>
        </div>
      </div>
    </div>
  )
}
