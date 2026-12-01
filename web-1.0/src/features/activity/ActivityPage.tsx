import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { recentEnoughToUndo, UNDO_DAYS } from '../../domain/activity'
import { DEMO_TODAY } from '../../domain/dates'
import { formatDay, formatWeekday } from '../../domain/format'
import type { Change, ChangeArea, IsoDate } from '../../domain/types'
import { TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Confirm } from '../../ui/Confirm'
import { ErrorNote, errorText, Notice } from '../../ui/Messages'
import { PageHeader } from '../../ui/PageHeader'
import { Segmented } from '../../ui/Segmented'
import { EmptyState, QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'

type Who = 'all' | Change['who']
type What = 'all' | ChangeArea

const WHO: { value: Who; label: string }[] = [
  { value: 'all', label: 'Everyone' },
  { value: 'Claude', label: 'Claude' },
  { value: 'You', label: 'You' },
]
const WHAT: { value: What; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sessions', label: 'Sessions' },
  { value: 'food', label: 'Food' },
  { value: 'body', label: 'Body' },
  { value: 'plan', label: 'Plan' },
  { value: 'settings', label: 'Settings' },
]

export function ActivityPage() {
  const query = useQuery((s) => s.listChanges())
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={{ to: '/settings', label: 'Settings' }} title="What changed" meta={`By you and your agent. Undo is available for ${UNDO_DAYS} days.`} />
      <QueryState query={query}>{(changes) => <History changes={changes} />}</QueryState>
    </div>
  )
}

function History({ changes }: { changes: Change[] }) {
  const [who, setWho] = useState<Who>('all')
  const [what, setWhat] = useState<What>('all')
  const [notice, setNotice] = useState('')
  if (changes.length === 0) return <EmptyState title="Nothing has changed yet">Changes show here as you and Claude make them.</EmptyState>

  const days = new Map<IsoDate, Change[]>()
  for (const change of changes) {
    if ((who === 'all' || change.who === who) && (what === 'all' || change.area === what)) {
      days.set(change.date, [...(days.get(change.date) ?? []), change])
    }
  }

  return (
    <>
      {/* Short words still get a wide target. Two rows on a phone, so the corners are less round. */}
      <div className="flex flex-col items-start gap-2 [&>div]:rounded-[26px] [&_button]:min-w-11">
        <Segmented<Who> label="Who" value={who} onChange={setWho} options={WHO} />
        <Segmented<What> label="What" value={what} onChange={setWhat} options={WHAT} />
      </div>
      <Notice quiet text={notice} />
      {days.size === 0 && <EmptyState title="No changes match">Choose another filter.</EmptyState>}
      {[...days].map(([date, list]) => (
        <Card key={date} as="section" className="pb-1! md:pb-1!">
          <h2 className={CARD_TITLE}>
            {`${formatWeekday(date)} ${formatDay(date)}`}
            {date === DEMO_TODAY && ' · today'}
            {!recentEnoughToUndo(date, DEMO_TODAY) && <span className="font-normal text-muted"> · too old to undo</span>}
          </h2>
          <ul className="mt-1 divide-y divide-line">
            {list.map((change) => <Item key={change.id} change={change} announce={setNotice} />)}
          </ul>
        </Card>
      ))}
    </>
  )
}

const ACTION = `${TEXT_LINK} min-w-11 cursor-pointer px-2`

function Item({ change, announce }: { change: Change; announce(text: string): void }) {
  const service = useService()
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  const [kept, setKept] = useState(false)
  const [error, setError] = useState('')
  const details = useRef<HTMLButtonElement>(null)
  const { id, summary } = change
  const panel = `details-${id}`

  const undo = async () => {
    // If it fails, the Undo button comes back and takes the focus.
    setKept(true)
    setAsking(false)
    setError('')
    try {
      await service.undoChange(id)
      announce(`Undone: ${summary}`)
      // The Undo button is gone, so the focus moves to its neighbour.
      details.current?.focus()
    } catch (cause) {
      setError(errorText(cause))
    }
  }

  return (
    <li data-change className="py-2.5">
      <div className="flex items-baseline gap-3">
        <span className="w-14 shrink-0 text-xs text-muted tabular-nums">{change.time}</span>{' '}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{summary}</p>{' '}
          <p className="text-xs text-muted">{change.who}</p>
        </div>{' '}
        {change.undone && <StatusChip label="Undone" />}
      </div>
      <div className="flex flex-wrap pl-15">
        <button ref={details} type="button" aria-label={`${open ? 'Hide details' : 'Details'} of ${summary}`} aria-expanded={open} aria-controls={open ? panel : undefined} className={ACTION} onClick={() => setOpen((value) => !value)}>
          {open ? 'Hide' : 'Details'}
        </button>
        {change.to && <Link to={change.to} aria-label={`Open ${summary}`} className={ACTION}>Open</Link>}
        {change.undo && !asking && (
          <button type="button" autoFocus={kept} aria-label={`Undo ${summary}`} className={ACTION} onClick={() => { setError(''); setAsking(true) }}>Undo</button>
        )}
      </div>
      {open && (
        <ul id={panel} className="ml-17 space-y-0.5 pb-1 text-xs text-text-2">
          {change.details.map((line, i) => <li key={i}>{line}</li>)}
        </ul>
      )}
      {asking && change.undo && (
        <div className="mt-1 rounded-xl border border-line-strong p-3">
          <Confirm question={`Undo this change? ${change.undo}`} yes="Undo it" no="Keep it" onYes={undo} onNo={() => { setKept(true); setAsking(false) }} />
        </div>
      )}
      <ErrorNote message={error} />
    </li>
  )
}
