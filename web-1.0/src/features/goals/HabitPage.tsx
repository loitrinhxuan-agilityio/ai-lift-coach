import { Link, useParams } from 'react-router'
import { addDays } from '../../domain/dates'
import { habitWeeks } from '../../domain/goals'
import { formatRange } from '../../domain/format'
import { PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'
import { Segments } from '../today/dashboard/graphics'
import { useGoalData, type GoalData } from './GoalsPage'

const BACK = { to: '/goals', label: 'Goals' }

export function HabitPage() {
  const { id = '' } = useParams()
  const query = useGoalData()
  return <QueryState query={query}>{(data) => <Detail id={id} {...data} />}</QueryState>
}

function Detail({ id, day, habits, sessions, meals }: GoalData & { id: string }) {
  const habit = habits.find((h) => h.id === id)
  if (!habit) {
    return (
      <StatePage back={BACK} title="Habit not found" text="It may have been removed, or the page was reloaded.">
        <Link to="/goals" className={PRIMARY}>See your goals</Link>
      </StatePage>
    )
  }
  const weeks = habitWeeks(habit, sessions, meals, day.today).reverse()
  const finished = weeks.filter((week) => !week.current)
  const met = finished.filter((week) => week.met).length

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={BACK} title={habit.title} meta={`This week: ${weeks[0].done} of ${habit.perWeek} ${habit.unit} · met in ${met} of the ${finished.length} weeks before`} />
      <Card as="section" aria-label="Last 12 weeks">
        <h2 className={CARD_TITLE}>Last 12 weeks</h2>
        <ul className="mt-1 divide-y divide-line">
          {weeks.map((week) => (
            <li key={week.start} className="py-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm">{formatRange(week.start, addDays(week.start, 6))}</span>{' '}
                <span className="ml-auto text-xs text-muted tabular-nums">{`${week.done} of ${habit.perWeek}`}</span>{' '}
                <StatusChip label={week.met ? 'Met' : week.current ? 'So far' : 'Not met'} tone={week.met ? 'good' : week.current ? 'plain' : 'warn'} />
              </div>
              <div className="mt-2"><Segments done={week.done} total={Math.max(habit.perWeek, week.done)} /></div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
