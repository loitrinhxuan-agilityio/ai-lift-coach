import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { currentPosition, exerciseHistory, platesPerSide, workingSets } from '../../domain/calc'
import { EFFORT_LABEL, formatDone, formatDuration, formatKg, formatRepsAt, formatTarget, plural } from '../../domain/format'
import type { DayState, Effort, Exercise, Session } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { Segments } from './dashboard/graphics'
import { suggestedPhrase } from './dashboard/phrase'
import { tidy } from './PlanRows'

const EFFORT_HINT: Record<Effort, string> = { easy: '3+ left', good: '2 left', hard: '1 left', allOut: 'none left' }
const ROUND = 'flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong hover:bg-surface-2'
const TODAY = { to: '/today', label: 'Today' }

interface Data {
  day: DayState
  session: Session | null
  sessions: Session[]
  exercises: Exercise[]
}

export function DuringPage() {
  const query = useQuery<Data>(async (s) => {
    const [day, sessions, exercises] = await Promise.all([s.getDay(), s.listSessions(), s.listExercises()])
    const session = day.state === 'during' ? sessions.find((x) => x.id === day.sessionId) ?? null : null
    return { day, session, sessions, exercises }
  })
  return <QueryState query={query}>{(data) => <During {...data} />}</QueryState>
}

function Timer({ startedAtMs }: { startedAtMs: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return <p className="rounded-full border border-line-strong px-3 py-1 text-sm font-semibold tabular-nums" aria-label="Session time">{formatDuration((now - startedAtMs) / 1000)}</p>
}

/** The plates as a picture beside the words that list them: taller means heavier. */
function Plates({ plates }: { plates: number[] }) {
  return (
    <span aria-hidden className="flex h-10 items-center gap-0.5">
      {plates.map((plate, i) => (
        <span key={i} className="w-2 rounded-sm bg-text-2" style={{ height: `${35 + (Math.min(plate, 25) / 25) * 65}%` }} />
      ))}
      <span className="h-1 w-10 rounded-full bg-line-strong" />
    </span>
  )
}

function During({ day, session, sessions, exercises }: Data) {
  const service = useService()
  const navigate = useNavigate()
  // The set an action was taken on. It stays blocked until the screen shows another one.
  const sent = useRef<string | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState('')
  // Ending with sets still to do is asked about once; 'kept' returns focus to the button.
  const [ending, setEnding] = useState<'no' | 'asking' | 'kept'>('no')

  const position = session && currentPosition(session)
  const current = position ? `${position.exerciseIndex}-${position.setNumber}` : null

  // Once the screen has moved on, that set may be acted on again (the demo can bring it back).
  useEffect(() => {
    if (sent.current !== null && sent.current !== current) {
      sent.current = null
      setPending(null)
    }
  }, [current])

  if (!session || !position || current === null) {
    return (
      <StatePage back={TODAY} title="No workout open" text="Start one from Before, or tell Claude you are starting.">
        <Link to="/today/before" className={PRIMARY}>Go to Before</Link>
      </StatePage>
    )
  }

  const saving = pending === current

  const run = async (action: () => Promise<void>) => {
    if (sent.current === current) return
    sent.current = current
    setPending(current)
    setError('')
    try {
      await action()
    } catch (cause) {
      sent.current = null
      setPending(null)
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const log = (reps: number, effort: Effort | undefined) =>
    run(async () => {
      const next = await service.logSet({ reps, effort })
      if (next.end !== null) navigate(`/today/after/${next.id}`)
    })

  const end = () =>
    run(async () => {
      const finished = await service.finishSession()
      navigate(finished ? `/today/after/${finished.id}` : '/today/before')
    })

  const byId = new Map(exercises.map((e) => [e.id, e]))
  const logged = session.exercises[position.exerciseIndex]
  const exercise = byId.get(logged.exerciseId)!
  const { target } = logged
  const done = workingSets(logged.sets)
  const allDone = session.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)
  const planned = session.exercises.reduce((n, e) => n + e.target.sets, 0)
  const previous = done.length > 0 ? logged : session.exercises[position.exerciseIndex - 1]
  const previousSet = previous?.sets.at(-1)
  const short = previousSet !== undefined && previousSet.reps < previous!.target.reps
  const history = exerciseHistory(sessions, exercise.id).at(-1)
  const plates = platesPerSide(target.weight)
  const coming = session.exercises.slice(position.exerciseIndex + 1)
  const rest = exercise.equipment === 'barbell' ? 'Rest 2–3 minutes' : 'Rest 60–90 seconds'

  return (
    <div className="space-y-4">
      <PageHeader
        back={TODAY}
        title={exercise.name}
        meta={`Exercise ${position.exerciseIndex + 1} of ${session.exercises.length} · set ${position.setNumber} of ${target.sets}`}
        aside={session.startedAtMs !== undefined && <Timer startedAtMs={session.startedAtMs} />}
      />
      <Segments done={allDone} total={planned} label={`${allDone} of ${planned} sets done`} />

      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
        <Card as="section" aria-label="This set" className="space-y-3">
          <p className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-balance tabular-nums md:text-4xl">
            {tidy(formatRepsAt(target.reps, target.weight, exercise.equipment))}
          </p>
          {exercise.equipment === 'barbell' && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-bg px-3 py-2">
              <p className="text-sm tabular-nums">
                {plates.length > 0 ? `Each side: ${plates.map(formatKg).join(' + ')} kg` : 'Empty bar'}
              </p>
              <Plates plates={plates} />
            </div>
          )}
          {history && <p className="text-sm text-muted">Last time: {formatDone(workingSets(history.sets), exercise.equipment).replace(' reps', '')}</p>}
          <SetForm key={`${exercise.id}-${position.setNumber}`} targetReps={target.reps} saving={saving} onDone={log} />
          {error && <p role="alert" className="rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
          <div className="border-t border-line pt-3">
            <TellClaude phrase={suggestedPhrase(day, sessions, exercises)} />
          </div>
        </Card>

        <div className="space-y-2.5 md:space-y-3">
          {short && <p className="rounded-[14px] bg-tint-warn p-4 text-sm md:rounded-[18px]"><strong className="font-semibold">Fewer reps than planned.</strong> Keep good form; the next target takes this into account.</p>}

          <Card as="section">
            <h2 className={CARD_TITLE}>Sets so far</h2>
            <p className="mt-1 text-sm text-text-2 tabular-nums">
              {done.length > 0 ? done.map((s, i) => `Set ${i + 1}: ${plural(s.reps, 'rep')}`).join(' · ') : 'None yet.'}
            </p>
            <p className="mt-3 border-t border-line pt-3 text-sm">{rest} <span className="text-muted">before the next set.</span></p>
          </Card>

          {coming.length > 0 && (
            <Card as="section">
              <h2 className={CARD_TITLE}>Then</h2>
              <ul className="mt-1 divide-y divide-line text-sm">
                {coming.map((next) => (
                  <li key={next.exerciseId} className="flex items-baseline justify-between gap-3 py-2">
                    <span className="text-text-2">{byId.get(next.exerciseId)!.name}</span>
                    <span className="font-semibold tabular-nums">{tidy(formatTarget(next.target, byId.get(next.exerciseId)!.equipment))}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {ending === 'asking' ? (
            <Card as="section" aria-label="End workout?">
              <p className="text-sm">{`End with ${allDone} of ${planned} sets logged? You can’t reopen it.`}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" autoFocus className={PRIMARY} onClick={() => setEnding('kept')}>Keep going</button>
                <button type="button" disabled={saving} className={OUTLINE} onClick={end}>End now</button>
              </div>
            </Card>
          ) : (
            <div>
              <button
                type="button"
                autoFocus={ending === 'kept'}
                disabled={saving}
                className={`w-full ${OUTLINE}`}
                onClick={() => (allDone > 0 ? setEnding('asking') : end())}
              >
                End workout
              </button>
              {allDone === 0 && <p className="mt-2 text-center text-xs text-muted">Nothing logged yet, so ending discards this workout.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Remounted for every set, so the counter and effort start fresh. */
function SetForm({ targetReps, saving, onDone }: { targetReps: number; saving: boolean; onDone(reps: number, effort?: Effort): void }) {
  const [reps, setReps] = useState(targetReps)
  const [effort, setEffort] = useState<Effort>()
  const change = (by: number) => setReps((value) => Math.min(100, Math.max(0, value + by)))
  const done = (event: MouseEvent) => {
    // The second click of a double click must not log the next set.
    if (event.detail > 1) return
    onDone(reps, effort)
  }

  return (
    <>
      <fieldset>
        <legend className="mb-2 text-sm text-muted">How hard was it? (optional)</legend>
        <div className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-4">
          {(Object.keys(EFFORT_LABEL) as Effort[]).map((value) => (
            <label key={value} className="flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border border-line-strong px-1 py-1.5 text-center text-sm hover:bg-surface-2 has-checked:border-text has-checked:bg-text has-checked:text-bg has-focus-visible:outline-2">
              <input type="radio" name="effort" className="sr-only" checked={effort === value} onChange={() => setEffort(value)} />
              <span className="block font-semibold">{EFFORT_LABEL[value]}</span>
              <span className="block text-xs">{EFFORT_HINT[value]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" aria-label="Fewer reps" className={ROUND} onClick={() => change(-1)}><Minus aria-hidden className="size-5" /></button>
        <span className="w-8 text-center text-xl font-semibold tabular-nums">{reps}</span>
        <button type="button" aria-label="More reps" className={ROUND} onClick={() => change(1)}><Plus aria-hidden className="size-5" /></button>
        <button type="button" disabled={saving} onClick={done} className={`min-h-12! flex-1 px-3! whitespace-nowrap max-[359px]:basis-full ${PRIMARY}`}>
          Done: {reps} reps
        </button>
      </div>
    </>
  )
}
