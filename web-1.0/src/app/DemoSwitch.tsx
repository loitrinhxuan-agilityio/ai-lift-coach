import { useService } from '../data/context'
import { useQuery } from '../data/useQuery'
import type { DemoState } from '../domain/types'
import { Segmented } from '../ui/Segmented'

const OPTIONS: { value: DemoState; label: string }[] = [
  { value: 'none', label: 'Nothing planned' },
  { value: 'before', label: 'Before' },
  { value: 'during', label: 'During' },
  { value: 'after', label: 'After' },
]

/** A demo control, deliberately set apart from the product. */
export function DemoSwitch() {
  const service = useService()
  const day = useQuery((s) => s.getDay())
  const account = useQuery((s) => s.getAccount())
  // A deleted account has no day left to switch.
  if (day.status !== 'ready' || (account.status === 'ready' && account.data.deleted)) return null

  return (
    <aside className="mt-8 flex justify-end">
      <div className="flex max-w-full items-center gap-2 rounded-full border border-dashed border-muted py-1 pr-1 pl-3">
        <span aria-hidden className="text-xs font-semibold text-muted">Demo</span>
        <div className="[&_button]:min-h-0 [&_button]:px-2 [&_button]:py-1 [&_button]:text-xs">
          <Segmented label="Demo" options={OPTIONS} value={day.data.state} onChange={(state) => void service.setDemoState(state)} />
        </div>
      </div>
    </aside>
  )
}
