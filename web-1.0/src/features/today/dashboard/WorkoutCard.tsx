import { ChevronRight, Dumbbell } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { useService } from '../../../data/context'
import { currentPosition, sessionMinutes, targetSetsHit, workingSets } from '../../../domain/calc'
import { formatRepsAt, formatSpan, formatTarget, plural } from '../../../domain/format'
import type { DayState, Exercise, Session, Target } from '../../../domain/types'
import { PRIMARY, TEXT_LINK } from '../../../ui/buttons'
import { TellClaude } from '../../../ui/TellClaude'
import { PlanRows, REASON, TARGET, tidy } from '../PlanRows'
import { Segments } from './graphics'

interface Props {
  day: DayState
  sessions: Session[]
  exercises: Exercise[]
  /** What to paste to Claude at this point of the day. */
  phrase: string
  className?: string
}

/** For example "Set 3 of 3: 10 reps at 75 kg". */
function setLine(setNumber: number, { sets, reps, weight }: Target, equipment: Exercise['equipment']): string {
  return `Set ${setNumber} of ${sets}: ${formatRepsAt(reps, weight, equipment)}`
}

const WIDE = 'w-full justify-between!'

/** The card's one main step, as a link to a screen. */
function PrimaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link data-primary to={to} className={`mt-3 max-[359px]:mt-2 ${PRIMARY} ${WIDE}`}>
      {children}
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  )
}

interface ShellProps {
  title: string
  meta: string
  children?: ReactNode
  phrase: string
  /** Green is a status: only a finished workout earns it. */
  done?: boolean
  className?: string
}

function Shell({ title, meta, children, phrase, done = false, className }: ShellProps) {
  return (
    <section aria-label="Today’s workout" className={`rounded-[14px] border border-line bg-surface p-4 md:rounded-[18px] ${className ?? ''}`}>
      <div className="flex items-start gap-3">
        <span className={`flex size-7 shrink-0 items-center justify-center rounded-full max-[359px]:hidden ${done ? 'bg-tint-good' : 'bg-surface-2'}`}>
          <Dumbbell aria-hidden className={`size-3.5 ${done ? 'text-good' : 'text-text-2'}`} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-snug font-medium">{title}</h2>
          <p className="text-xs text-muted">{meta}</p>
        </div>
      </div>
      {children}
      {/* A row of the card, not a box inside it. */}
      <div className="mt-3 border-t border-line pt-3">
        <TellClaude phrase={phrase} />
      </div>
    </section>
  )
}

/** What to do today, and why. Sits where it is seen first. */
export function WorkoutCard({ day, sessions, exercises, phrase, className }: Props) {
  const service = useService()
  const navigate = useNavigate()
  const busy = useRef(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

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

  const byId = new Map(exercises.map((e) => [e.id, e]))
  const session = sessions.find((s) => s.id === day.sessionId)

  if (day.state === 'during' && session) {
    const position = currentPosition(session)
    const logged = position ? session.exercises[position.exerciseIndex] : null
    const done = session.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)
    const planned = session.exercises.reduce((n, e) => n + e.target.sets, 0)
    return (
      <Shell phrase={phrase} className={className} title={session.name} meta={`Workout in progress · ${done} of ${planned} sets done`}>
        <div className="mt-3">
          <Segments done={done} total={planned} label={`${done} of ${planned} sets done`} />
        </div>
        {logged && position && (
          <>
            <p className="mt-3 text-base font-medium">{byId.get(logged.exerciseId)!.name}</p>
            <p className={`${TARGET} text-balance`}>
              {tidy(setLine(position.setNumber, logged.target, byId.get(logged.exerciseId)!.equipment))}
            </p>
            {logged.sets.length > 0 && (
              <p className="text-sm text-text-2 tabular-nums">{`Done so far: ${workingSets(logged.sets).map((set) => set.reps).join(', ')} reps`}</p>
            )}
            <p className={`mt-1.5 ${REASON}`}>{tidy(day.plan?.exercises.find((e) => e.exerciseId === logged.exerciseId)?.reason ?? '')}</p>
            <ul className="mt-2.5 divide-y divide-line border-t border-line text-sm">
              {session.exercises.slice(position.exerciseIndex + 1).map(({ exerciseId, target }) => (
                <li key={exerciseId} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="text-text-2">{byId.get(exerciseId)!.name}</span>
                  <span className="text-base font-semibold tabular-nums">{tidy(formatTarget(target, byId.get(exerciseId)!.equipment))}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <PrimaryLink to="/today/during">Continue your workout</PrimaryLink>
      </Shell>
    )
  }

  if (day.state === 'after' && session) {
    const { hit, planned } = targetSetsHit(session)
    return (
      <Shell done phrase={phrase} className={className} title={session.name} meta="Workout done">
        <p className="mt-3 mb-2 text-lg leading-snug font-medium text-balance tabular-nums">{`${formatSpan(sessionMinutes(session))} · ${hit} of ${planned} target sets hit`}</p>
        <Segments done={hit} total={planned} label={`${hit} of ${planned} target sets hit`} />
        <ul className="mt-3 divide-y divide-line border-t border-line text-sm">
          {session.exercises.map((logged) => {
            const lift = targetSetsHit({ ...session, exercises: [logged] })
            return (
              <li key={logged.exerciseId} className="flex justify-between gap-3 py-2">
                <span>{byId.get(logged.exerciseId)!.name}</span>
                <span className="text-muted tabular-nums">{`${lift.hit} of ${lift.planned} sets`}</span>
              </li>
            )
          })}
        </ul>
        <PrimaryLink to={`/today/after/${session.id}`}>Review today’s workout</PrimaryLink>
      </Shell>
    )
  }

  const plan = day.plan
  if (day.state !== 'before' || !plan) {
    return <Shell phrase={phrase} className={className} title="Nothing planned" meta="Rest, or tell Claude what you did." />
  }

  const earlier = sessions.filter((s) => s.date < day.today)
  return (
    <Shell
      phrase={phrase}
      className={className}
      title={plan.name}
      meta={`Today’s workout · about ${plan.minutes} min · ${plural(plan.exercises.length, 'lift')}`}
    >
      <PlanRows plan={plan} earlier={earlier} exercises={exercises} className="mt-3 border-t border-line max-[359px]:mt-2" />
      <button
        data-primary
        type="button"
        disabled={starting}
        onClick={start}
        className={`mt-3 max-[359px]:mt-2 ${PRIMARY} ${WIDE}`}
      >
        Start workout
        <ChevronRight aria-hidden className="size-4" />
      </button>
      {error && <p role="alert" className="mt-2 rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
      <Link to="/today/before" className={`${TEXT_LINK} w-full`}>
        See the full plan
      </Link>
    </Shell>
  )
}
