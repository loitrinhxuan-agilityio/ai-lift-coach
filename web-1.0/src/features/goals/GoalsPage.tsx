import { useQuery } from '../../data/useQuery'
import { benchmarkResults, goalStatus, habitWeeks } from '../../domain/goals'
import { formatDay, formatDayYear, formatDuration, plural } from '../../domain/format'
import type { Benchmark, BodyReading, DayState, FoodTargets, Goal, Habit, Meal, Session } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { CardLink, RowLink } from '../../ui/CardLink'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { Meter } from '../today/dashboard/graphics'
import { GoalChip, GoalFigures } from './goalText'

export interface GoalData {
  day: DayState
  goals: Goal[]
  habits: Habit[]
  benchmarks: Benchmark[]
  sessions: Session[]
  readings: BodyReading[]
  meals: Meal[]
  targets: FoodTargets
}

export function useGoalData() {
  return useQuery<GoalData>(async (s) => {
    const [day, goals, habits, benchmarks, sessions, readings, meals, targets] = await Promise.all([
      s.getDay(), s.listGoals(), s.listHabits(), s.listBenchmarks(), s.listSessions(), s.listBodyReadings(), s.listMeals(), s.getFoodTargets(),
    ])
    return { day, goals, habits, benchmarks, sessions, readings, meals, targets }
  })
}

export function GoalsPage() {
  const query = useGoalData()
  return <QueryState query={query}>{(data) => <Goals {...data} />}</QueryState>
}

function Goals({ day, goals, habits, benchmarks, sessions, readings, meals, targets }: GoalData) {
  return (
    <div className="space-y-4">
      <PageHeader title="Goals" meta={`Focus: ${targets.focus.toLowerCase()}`} />
      <ul className="grid gap-2.5 md:grid-cols-2 md:gap-3 lg:grid-cols-3 lg:gap-4">
        {goals.map((goal) => {
          const { now, fraction, status } = goalStatus(goal, sessions, readings, day.today)
          return (
            <li key={goal.id}>
              <CardLink to={`/goals/${goal.id}`} title={goal.title} className="h-full gap-3">
                <span><GoalChip status={status} /></span>{' '}
                <GoalFigures goal={goal} now={now} />
                <Meter fraction={fraction} />
                <span className="flex flex-wrap justify-between gap-x-3 text-xs text-muted">
                  <span>Due {formatDayYear(goal.due)}</span>{' '}
                  <span>{Math.round(fraction * 100)}% of the way</span>
                </span>
              </CardLink>
            </li>
          )
        })}
      </ul>

      <div className="grid items-start gap-2.5 md:grid-cols-2 md:gap-3 lg:gap-4">
        <Card as="section" aria-label="Habits">
          <h2 className={CARD_TITLE}>Habits</h2>
          <ul className="mt-1 divide-y divide-line text-sm">
            {habits.map((habit) => {
              const week = habitWeeks(habit, sessions, meals, day.today).at(-1)!
              return (
                <RowLink key={habit.id} to={`/goals/habits/${habit.id}`}>
                  <span>
                    <span className="block font-medium">{habit.title}</span>{' '}
                    <span className="block text-xs text-muted">{`${week.done} of ${habit.perWeek} ${habit.unit} this week`}</span>
                  </span>
                </RowLink>
              )
            })}
          </ul>
        </Card>
        <Card as="section" aria-label="Benchmarks">
          <h2 className={CARD_TITLE}>Benchmarks</h2>
          <ul className="mt-1 divide-y divide-line text-sm">
            {benchmarks.map((benchmark) => {
              const best = benchmarkResults(benchmark, sessions).find((r) => r.best)
              const value = !best ? null : benchmark.measure === 'time' ? formatDuration(best.value) : plural(best.value, 'rep')
              return (
                <RowLink key={benchmark.id} to={`/goals/benchmarks/${benchmark.id}`}>
                  <span>
                    <span className="block font-medium">{benchmark.title}</span>{' '}
                    <span className="block text-xs text-muted">{best ? `Best on ${formatDay(best.date)}` : 'No result yet'}</span>
                  </span>{' '}
                  {value && <span className="text-base font-semibold tabular-nums">{value}</span>}
                </RowLink>
              )
            })}
          </ul>
        </Card>
      </div>
    </div>
  )
}
