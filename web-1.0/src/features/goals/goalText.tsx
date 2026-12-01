import type { GoalStatus } from '../../domain/goals'
import { formatDuration, formatKg } from '../../domain/format'
import type { Goal } from '../../domain/types'
import { StatusChip } from '../../ui/StatusChip'

/** For example "19%", "85 kg" or "27:48". */
export function goalValue(goal: Goal, value: number): string {
  if (goal.kind === 'time') return formatDuration(value)
  return goal.unit === '%' ? `${formatKg(value)}%` : `${formatKg(value)} ${goal.unit}`
}

const STATUS = {
  reached: { label: 'Reached', tone: 'good' },
  'on pace': { label: 'On pace', tone: 'good' },
  behind: { label: 'Behind pace', tone: 'warn' },
  'no data': { label: 'No record yet', tone: 'plain' },
} as const

export function GoalChip({ status }: { status: GoalStatus['status'] }) {
  return <StatusChip {...STATUS[status]} />
}

/** Start, now and target side by side. */
export function GoalFigures({ goal, now }: { goal: Goal; now: number | null }) {
  const figures: [string, string][] = [
    ['Start', goalValue(goal, goal.start)],
    ['Now', now === null ? '–' : goalValue(goal, now)],
    ['Target', goalValue(goal, goal.target)],
  ]
  return (
    <span className="grid grid-cols-3 gap-3">
      {figures.map(([label, value]) => (
        <span key={label} className="block">
          <span className="block text-xs text-muted">{label}</span>
          <span className="block text-xl tabular-nums">{value}</span>{' '}
        </span>
      ))}
    </span>
  )
}
