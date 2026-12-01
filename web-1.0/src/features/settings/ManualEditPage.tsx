import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { formatDay, formatKg, formatRepsAt, formatWeekday } from '../../domain/format'
import type { Exercise, LiftSet, Session, SetRef } from '../../domain/types'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Confirm } from '../../ui/Confirm'
import { ErrorNote, errorText, Notice } from '../../ui/Messages'
import { EmptyState, QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'
import { tidy } from '../today/PlanRows'
import { SettingsSubpage } from './SettingsSubpage'

/** Minutes of editing left, read again as time passes. Null while loading. */
function useMinutesLeft(): number | null {
  const service = useService()
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    let active = true
    const read = () => void service.getManualEdit().then(({ minutesLeft }) => active && setLeft(minutesLeft))
    read()
    const leave = service.subscribe(read)
    const timer = setInterval(read, 5000)
    return () => {
      active = false
      leave()
      clearInterval(timer)
    }
  }, [service])
  return left
}

export function ManualEditPage() {
  const service = useService()
  const left = useMinutesLeft()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [used, setUsed] = useState(false)
  const before = useRef(left)

  // The hour can run out while the screen is open.
  useEffect(() => {
    if (before.current && left === 0) setNotice('Editing is closed.')
    before.current = left
  }, [left])

  const run = (action: () => Promise<void>, done: string) => {
    setError('')
    setUsed(true)
    action().then(() => setNotice(done), (cause: unknown) => setError(errorText(cause)))
  }

  return (
    <SettingsSubpage title="Fix by hand" meta="Edit or delete logged sets for one hour">
      <Notice quiet text={notice} />
      <ErrorNote message={error} />
      {left === null ? (
        <p role="status" className="py-8 text-muted">Loading…</p>
      ) : left === 0 ? (
        <Card className="space-y-3">
          <StatusChip label="Closed" />
          <p className="text-sm text-text-2">Your log is normally changed by telling Claude. If that is not possible, open editing here for one hour of demo time.</p>
          <button type="button" autoFocus={used} className={PRIMARY} onClick={() => run(() => service.openManualEdit(), 'Editing is open for one hour.')}>Open editing for 1 hour</button>
        </Card>
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-3 text-sm">
              <StatusChip label="Open" tone="warn" />
              <span className="tabular-nums">{`${left} min left`}</span>
            </p>
            <button type="button" className={OUTLINE} onClick={() => run(() => service.closeManualEdit(), 'Editing is closed.')}>Close editing</button>
          </Card>
          <Sets announce={setNotice} />
        </>
      )}
    </SettingsSubpage>
  )
}

function Sets({ announce }: { announce(text: string): void }) {
  const query = useQuery(async (s) => {
    const [sessions, exercises] = await Promise.all([s.listSessions(), s.listExercises()])
    return { sessions, exercises }
  })
  return <QueryState query={query}>{(data) => <Picker {...data} announce={announce} />}</QueryState>
}

function Picker({ sessions, exercises, announce }: { sessions: Session[]; exercises: Exercise[]; announce(text: string): void }) {
  const [chosen, setChosen] = useState('')
  const finished = sessions.filter((s) => s.end !== null && s.exercises.length > 0)
  const session = finished.find((s) => s.id === chosen) ?? finished[0]
  if (!session) return <EmptyState title="No finished strength sessions to edit">A running workout is logged on its own screen.</EmptyState>

  return (
    <>
      <label className="block text-sm">
        Session
        <select value={session.id} onChange={(event) => setChosen(event.target.value)} className="mt-1 block min-h-11 w-full max-w-sm rounded-xl border border-line-strong bg-surface px-3 text-base">
          {finished.map((s) => (
            <option key={s.id} value={s.id}>{`${formatWeekday(s.date).slice(0, 3)} ${formatDay(s.date)} · ${s.name}`}</option>
          ))}
        </select>
      </label>
      {session.exercises.map((logged, exerciseIndex) => (
        <Lift
          key={`${session.id}-${logged.exerciseId}`}
          exercise={exercises.find((e) => e.id === logged.exerciseId)!}
          sets={logged.sets}
          at={{ sessionId: session.id, exerciseIndex }}
          announce={announce}
        />
      ))}
    </>
  )
}

interface LiftProps {
  exercise: Exercise
  sets: LiftSet[]
  at: Omit<SetRef, 'setIndex'>
  announce(text: string): void
}

function Lift({ exercise, sets, at, announce }: LiftProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <Card as="section" aria-label={exercise.name}>
      <h2 ref={heading} tabIndex={-1} className={CARD_TITLE}>{exercise.name}</h2>
      {sets.length === 0 ? (
        <p className="mt-1 text-sm text-muted">No sets logged.</p>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {sets.map((set, setIndex) => (
            <SetRow
              key={setIndex}
              exercise={exercise}
              set={set}
              at={{ ...at, setIndex }}
              announce={announce}
              onDeleted={() => heading.current?.focus()}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}

const FIELD = 'mt-1 block min-h-11 w-24 rounded-xl border border-line-strong bg-bg px-3 text-base tabular-nums'
const ACTION = `${TEXT_LINK} min-w-11 cursor-pointer px-2`
/** An empty field is not zero. */
const read = (text: string) => (text.trim() === '' ? Number.NaN : Number(text))

function SetRow({ exercise, set, at, announce, onDeleted }: { exercise: Exercise; set: LiftSet; at: SetRef; announce(text: string): void; onDeleted(): void }) {
  const service = useService()
  const [mode, setMode] = useState<'show' | 'edit' | 'delete'>('show')
  /** The button to return to after a form or question closes. */
  const [back, setBack] = useState<'edit' | 'delete' | null>(null)
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')
  const [error, setError] = useState('')
  const number = at.setIndex + 1
  const name = `${exercise.name} set ${number}`
  const done = formatRepsAt(set.reps, set.weight, exercise.equipment)
  const close = (to: 'edit' | 'delete') => {
    setError('')
    setBack(to)
    setMode('show')
  }

  const save = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await service.editSet({ ...at, weight: read(weight), reps: read(reps) })
      announce(`Saved ${name}`)
      close('edit')
    } catch (cause) {
      setError(errorText(cause))
    }
  }

  const remove = async () => {
    // The Delete button comes back and takes the focus, until the set is gone.
    close('delete')
    try {
      await service.deleteSet(at)
      announce(`Deleted ${name}`)
      onDeleted()
    } catch (cause) {
      setError(errorText(cause))
    }
  }

  return (
    <li className="space-y-2 py-1.5">
      <div className="flex flex-wrap items-center gap-x-3">
        <span className="w-12 text-xs text-muted">{`Set ${number}`}</span>{' '}
        <span className="min-w-0 flex-1 text-sm tabular-nums">{tidy(done)}</span>
        {mode === 'show' && (
          <span className="ml-auto flex">
            <button type="button" autoFocus={back === 'edit'} aria-label={`Edit ${name}`} className={ACTION} onClick={() => { setWeight(formatKg(set.weight)); setReps(String(set.reps)); setError(''); setMode('edit') }}>Edit</button>
            <button type="button" autoFocus={back === 'delete'} aria-label={`Delete ${name}`} className={ACTION} onClick={() => { setError(''); setMode('delete') }}>Delete</button>
          </span>
        )}
      </div>
      {mode === 'edit' && (
        <form onSubmit={save} noValidate className="flex flex-wrap items-end gap-2">
          <label className="text-xs text-muted">
            Weight
            <input type="number" inputMode="decimal" step="any" autoFocus aria-label={`Weight for ${name}, in kg`} value={weight} onChange={(event) => setWeight(event.target.value)} className={`${FIELD} text-text`} />
          </label>
          <label className="text-xs text-muted">
            Reps
            <input type="number" inputMode="numeric" step="1" aria-label={`Reps for ${name}`} value={reps} onChange={(event) => setReps(event.target.value)} className={`${FIELD} text-text`} />
          </label>
          <button type="submit" className={PRIMARY}>Save</button>
          <button type="button" className={OUTLINE} onClick={() => close('edit')}>Cancel</button>
        </form>
      )}
      {mode === 'delete' && (
        <Confirm question={`Delete set ${number} of ${exercise.name}, ${done}?`} yes="Delete" no="Keep it" onYes={remove} onNo={() => close('delete')} />
      )}
      <ErrorNote message={error} />
    </li>
  )
}
