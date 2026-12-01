import { Check, Play, X } from 'lucide-react'
import { DAY_STATE_LABEL, type DayMarkState } from '../../domain/plan'

/* Each state differs by shape (filled, outlined, dashed, icon), not by colour. Words always go with it. */
const MARK: Record<DayMarkState, string> = {
  done: 'border border-text bg-text text-bg',
  changed: 'border-2 border-text text-text',
  underway: 'border border-text bg-surface-2 text-text',
  missed: 'border border-line-strong bg-surface-2 text-muted',
  planned: 'border border-dashed border-muted',
  rest: '',
}
const ICON = { done: Check, changed: Check, underway: Play, missed: X }

export function DayMark({ state, className = '' }: { state: DayMarkState; className?: string }) {
  const Icon = state in ICON ? ICON[state as keyof typeof ICON] : null
  return (
    <span aria-hidden data-state={state} className={`flex items-center justify-center rounded-md ${MARK[state]} ${className}`}>
      {Icon && <Icon className="size-3.5" />}
      {state === 'rest' && <span className="h-0.5 w-2 rounded-full bg-line-strong" />}
    </span>
  )
}

const ALL = Object.keys(DAY_STATE_LABEL) as DayMarkState[]

/** What each mark means; given the states on show, only those. */
export function DayKey({ shown = ALL }: { shown?: DayMarkState[] }) {
  return (
    <ul aria-label="Key" className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {ALL.filter((state) => shown.includes(state)).map((state) => (
        <li key={state} className="flex items-center gap-1.5">
          <DayMark state={state} className="size-5" />
          {DAY_STATE_LABEL[state]}
        </li>
      ))}
    </ul>
  )
}
