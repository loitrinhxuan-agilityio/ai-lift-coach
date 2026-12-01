import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { useQuery } from '../../data/useQuery'
import { e1rm, exerciseHistory, muscleHighlight, muscleSets, newBestCount, sessionMinutes, sessionsInRange, targetSetsHit, volumeKg, workingSets, type MuscleSets } from '../../domain/calc'
import { recommend } from '../../domain/coaching'
import { addDays } from '../../domain/dates'
import { EFFORT_LABEL, FEEL_LABEL, formatDay, formatDuration, formatKg, formatPace, formatTarget, formatWeekday, plural } from '../../domain/format'
import type { Exercise, LiftSet, Session, SessionExercise } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE, METRIC } from '../../ui/Card'
import { MuscleFigure } from '../../ui/MuscleFigure'
import { MuscleLegend, MuscleList } from '../../ui/MuscleKey'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { REASON, tidy } from '../today/PlanRows'

interface Data {
  sessions: Session[]
  exercises: Exercise[]
}

export function SessionDetailPage() {
  const { id = '' } = useParams()
  const query = useQuery<Data>(async (s) => {
    const [sessions, exercises] = await Promise.all([s.listSessions(), s.listExercises()])
    return { sessions, exercises }
  })
  return (
    <QueryState query={query}>
      {({ sessions, exercises }) => {
        const index = sessions.findIndex((s) => s.id === id)
        if (index < 0) return <Missing />
        // Sessions arrive newest first.
        return <Detail session={sessions[index]} previous={sessions[index + 1]} next={sessions[index - 1]} sessions={sessions} exercises={exercises} />
      }}
    </QueryState>
  )
}

function Missing() {
  return (
    <StatePage title="Session not found" text="It may have been removed, or the page was reloaded and the demo data reset.">
      <Link to="/training/sessions" className={PRIMARY}>Back to Sessions</Link>
    </StatePage>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card>
      <h2 className={CARD_TITLE}>{label}</h2>
      <p className={`mt-2 ${METRIC}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </Card>
  )
}

function Detail({ session, previous, next, sessions, exercises }: Data & { session: Session; previous?: Session; next?: Session }) {
  const open = session.end === null
  return (
    <div className="space-y-4">
      <PageHeader
        back={{ to: '/training/sessions', label: 'Sessions' }}
        title={session.name}
        meta={`${formatWeekday(session.date)} ${formatDay(session.date)} · ${session.start}${open ? '' : ` – ${session.end}`}`}
        aside={open && <span className="rounded-full bg-tint-warn px-3 py-1 text-sm font-semibold">In progress</span>}
      />
      {session.cardio
        ? <CardioDetail session={session} sessions={sessions} exercises={exercises} />
        : <StrengthDetail session={session} sessions={sessions} exercises={exercises} />}
      <nav aria-label="Other sessions" className="flex flex-wrap justify-between gap-3">
        {previous ? <Link to={`/training/sessions/${previous.id}`} className={OUTLINE}><ChevronLeft aria-hidden className="size-4" />Previous: {formatDay(previous.date)}</Link> : <span />}
        {next && <Link to={`/training/sessions/${next.id}`} className={OUTLINE}>Next: {formatDay(next.date)}<ChevronRight aria-hidden className="size-4" /></Link>}
      </nav>
    </div>
  )
}

function HowItWent({ session, summary }: { session: Session; summary?: string }) {
  return (
    <Card as="section">
      <h2 className={CARD_TITLE}>How it went</h2>
      {summary && <p className="mt-1 text-sm">{summary}</p>}
      <dl className="mt-3 grid grid-cols-[auto_1fr_auto] gap-x-4 gap-y-1 border-t border-line pt-3 text-sm">
        <dt className="text-muted">Effort</dt>
        <dd className="font-semibold">{session.effort ? EFFORT_LABEL[session.effort] : 'Not set'}</dd>
        <dd className="text-xs text-muted">from {session.source}</dd>
        <dt className="text-muted">Felt</dt>
        <dd className="font-semibold">{session.feel ? FEEL_LABEL[session.feel] : 'Not set'}</dd>
        <dd className="text-xs text-muted">from {session.source}</dd>
      </dl>
    </Card>
  )
}

function Muscles({ trained, note }: { trained: MuscleSets; note: string }) {
  const counted = note === 'working sets'
  return (
    <Card as="section">
      <h2 className={CARD_TITLE}>Muscles this session</h2>
      <p className="text-xs text-muted">{note}</p>
      <div className="my-3 h-64"><MuscleFigure view="both" highlight={muscleHighlight(trained)} title="Muscles this session" /></div>
      <MuscleLegend />
      <MuscleList
        className="mt-3 border-t border-line"
        trained={trained}
        describe={(sets) => (counted ? (sets.main > 0 ? plural(sets.main, 'set') : `${sets.helping} helping`) : sets.main > 0 ? 'main' : 'helping')}
      />
    </Card>
  )
}
function StrengthDetail({ session, sessions, exercises }: Data & { session: Session }) {
  const sets = session.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)
  const { hit, planned } = targetSetsHit(session)
  const through = sessions.filter((s) => s.date <= session.date)
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Time" value={session.end === null ? '–' : `${sessionMinutes(session)} min`} />
        <Stat label="Working sets" value={String(sets)} />
        <Stat label="Volume" value={`${formatKg(Math.round(volumeKg(session)))} kg`} />
        <Stat label="New bests" value={String(newBestCount(sessions, session.date, session.date))} />
        <div className="max-md:col-span-2 *:h-full"><Stat label="Calories" value={session.end === null ? '–' : `${session.kcal} kcal`} note="estimate" /></div>
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          {session.exercises.map((logged) => (
            <ExerciseTable
              key={logged.exerciseId}
              logged={logged}
              exercise={exercises.find((e) => e.id === logged.exerciseId)!}
              lastTime={exerciseHistory(sessions.filter((s) => s.date < session.date), logged.exerciseId).at(-1)?.sets ?? []}
              advice={session.end === null ? null : recommend(exercises.find((e) => e.id === logged.exerciseId)!, exerciseHistory(through, logged.exerciseId))}
            />
          ))}
        </div>
        <div className="space-y-3">
          <HowItWent session={session} summary={`You did ${plural(sets, 'working set')} and hit ${hit} of ${planned} target sets.`} />
          <Muscles trained={muscleSets([session], exercises)} note="working sets" />
        </div>
      </div>
    </>
  )
}

const setText = (set: LiftSet | undefined) => (set ? (set.weight > 0 ? `${formatKg(set.weight)} × ${set.reps}` : `${set.reps} reps`) : '–')

function ExerciseTable({ logged, exercise, lastTime, advice }: { logged: SessionExercise; exercise: Exercise; lastTime: LiftSet[]; advice: ReturnType<typeof recommend> }) {
  const now = workingSets(logged.sets)
  const before = workingSets(lastTime)
  return (
    <Card as="section" aria-label={exercise.name}>
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <h2 className="text-base font-medium">{exercise.name}</h2>
          <Link to={`/training/exercises/${exercise.id}`} className="-my-2 inline-flex min-h-11 items-center gap-1 text-[13px] font-medium text-text-2 hover:underline">Exercise history<ChevronRight aria-hidden className="size-3.5" /></Link>
        </div>
        {now.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No sets logged.</p>
        ) : (
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-1 font-normal">Set</th>
                <th className="font-normal">This time</th>
                <th className="font-normal">Last time</th>
                <th className="text-right font-normal">Est. 1RM</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {now.map((set, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="py-1.5 text-muted">{i + 1}</td>
                  <td className="font-semibold">{setText(set)}</td>
                  <td className="text-muted">{setText(before[i])}</td>
                  <td className="text-right">{set.weight > 0 ? Math.round(e1rm(set.weight, set.reps)) : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {advice && (
          <div className="mt-3 border-t border-line pt-3">
            <p className="text-lg font-semibold tabular-nums">Next time: {tidy(formatTarget(advice.target, exercise.equipment))}</p>
            <p className={REASON}>{tidy(advice.reason)}</p>
          </div>
        )}
    </Card>
  )
}

function CardioDetail({ session, sessions, exercises }: Data & { session: Session }) {
  const { exerciseId, distanceKm, seconds } = session.cardio!
  const same = sessions.filter((s) => s.cardio?.exerciseId === exerciseId && s.date <= session.date)
  const pace = (s: Session) => s.cardio!.seconds / s.cardio!.distanceKm
  const month = same.filter((s) => s.date.slice(0, 7) === session.date.slice(0, 7))
  const recent = sessionsInRange(same, addDays(session.date, -27), session.date)
  const average = recent.reduce((sum, s) => sum + s.cardio!.seconds, 0) / recent.reduce((sum, s) => sum + s.cardio!.distanceKm, 0)
  const exercise = exercises.find((e) => e.id === exerciseId)!
  const trained: MuscleSets = {}
  exercise.main.forEach((m) => (trained[m] = { main: 1, helping: 0 }))
  exercise.also.forEach((m) => (trained[m] = { main: 0, helping: 1 }))

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Distance" value={`${formatKg(distanceKm)} km`} />
        <Stat label="Time" value={formatDuration(seconds)} />
        <Stat label="Pace" value={`${formatPace(seconds, distanceKm)} /km`} />
        <Stat label="Calories" value={`${session.kcal} kcal`} note="estimate" />
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <Card as="section">
            <h2 className={CARD_TITLE}>Against your history</h2>
            <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
              <dt className="text-muted">Best pace so far</dt>
              <dd>{formatDuration(Math.min(...same.map(pace)))} /km</dd>
              <dt className="text-muted">This month</dt>
              <dd>{plural(month.length, 'session')} · {formatKg(month.reduce((sum, s) => sum + s.cardio!.distanceKm, 0))} km</dd>
              <dt className="text-muted">Average pace, 4 weeks</dt>
              <dd>{formatDuration(average)} /km</dd>
            </dl>
          </Card>
          <HowItWent session={session} />
        </div>
        <Muscles trained={trained} note="from the activity, an estimate" />
      </div>
    </>
  )
}
