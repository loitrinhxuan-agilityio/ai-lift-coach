import { Link, useParams } from 'react-router'
import { toUtc } from '../../domain/dates'
import { goalSeries, goalStatus } from '../../domain/goals'
import { formatDay, formatDayYear, formatDuration, formatKg } from '../../domain/format'
import type { Goal, IsoDate } from '../../domain/types'
import { PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { LineChart } from '../../ui/LineChart'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { useGoalData, type GoalData } from './GoalsPage'
import { GoalChip, GoalFigures } from './goalText'

const BACK = { to: '/goals', label: 'Goals' }
const MEASURES = { bodyfat: 'Body fat, from body scans', lift: 'Heaviest set logged', time: 'Fastest time over the distance' }

/** The change still needed in each month left. */
function monthly(goal: Goal, now: number, today: IsoDate): string {
  const months = (toUtc(goal.due).getTime() - toUtc(today).getTime()) / 86_400_000 / 30.44
  if (months <= 0) return 'The due date has passed.'
  const each = Math.abs(goal.target - now) / months
  const amount = goal.kind === 'time' ? `${Math.round(each)} s` : goal.unit === '%' ? `${formatKg(Math.round(each * 10) / 10)}%` : `${formatKg(Math.round(each * 10) / 10)} ${goal.unit}`
  return `About ${amount} a month to arrive on time.`
}

export function GoalPage() {
  const { id = '' } = useParams()
  const query = useGoalData()
  return <QueryState query={query}>{(data) => <Detail id={id} {...data} />}</QueryState>
}

function Detail({ id, day, goals, sessions, readings }: GoalData & { id: string }) {
  const goal = goals.find((g) => g.id === id)
  if (!goal) {
    return (
      <StatePage back={BACK} title="Goal not found" text="It may have been removed, or the page was reloaded.">
        <Link to="/goals" className={PRIMARY}>See your goals</Link>
      </StatePage>
    )
  }
  const { now, status } = goalStatus(goal, sessions, readings, day.today)
  const records = goalSeries(goal, sessions, readings)
  const format = goal.kind === 'time' ? formatDuration : undefined
  const facts: [string, string][] = [
    ['Measured by', MEASURES[goal.kind]],
    ['Due', formatDayYear(goal.due)],
    ['Why', goal.why],
    ['Set', `${formatDay(goal.setOn)} by ${goal.setBy}`],
  ]

  return (
    <div className="space-y-4">
      <PageHeader back={BACK} title={goal.title} meta={`Due ${formatDayYear(goal.due)}`} aside={<GoalChip status={status} />} />
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
        <Card as="section" aria-label="Progress" className="space-y-4">
          <GoalFigures goal={goal} now={now} />
          {now !== null && status !== 'reached' && <p className="border-t border-line pt-3 text-sm">{monthly(goal, now, day.today)}</p>}
          <LineChart label={`${goal.title} so far`} unit={goal.kind === 'time' ? '' : goal.unit} format={format} points={records.map((r) => ({ label: formatDay(r.date), value: r.value }))} />
        </Card>
        <div className="space-y-2.5 md:space-y-3">
          <Card as="section">
            <h2 className={CARD_TITLE}>Details</h2>
            <dl className="mt-1 divide-y divide-line text-sm">
              {facts.map(([term, value]) => (
                <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2">
                  <dt className="text-muted">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card>
            <TellClaude phrase={`How am I doing on my goal “${goal.title}”?`} />
          </Card>
        </div>
      </div>
    </div>
  )
}
