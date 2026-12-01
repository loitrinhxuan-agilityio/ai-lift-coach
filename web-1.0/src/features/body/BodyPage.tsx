import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { useQuery } from '../../data/useQuery'
import { changeSince, formatMetric, METRICS, series, type Metric, type Point } from '../../domain/body'
import { goalStatus } from '../../domain/goals'
import { formatDay, formatKg } from '../../domain/format'
import type { Ache, BodyReading, DayState, FoodTargets, Goal, Session } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { CardLink, RowLink } from '../../ui/CardLink'
import { LineChart } from '../../ui/LineChart'
import { PageHeader } from '../../ui/PageHeader'
import { EmptyState, QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { GoalChip, goalValue } from '../goals/goalText'
import { Meter } from '../today/dashboard/graphics'

interface Data {
  day: DayState
  readings: BodyReading[]
  goals: Goal[]
  sessions: Session[]
  aches: Ache[]
  targets: FoodTargets
}

export function BodyPage() {
  const query = useQuery<Data>(async (s) => {
    const [day, readings, goals, sessions, aches, targets] = await Promise.all([
      s.getDay(), s.listBodyReadings(), s.listGoals(), s.listSessions(), s.listAches(), s.getFoodTargets(),
    ])
    return { day, readings, goals, sessions, aches, targets }
  })
  return <QueryState query={query}>{(data) => <Body {...data} />}</QueryState>
}

/** "Down 1% since 19 Oct", never judged as good or bad. */
export function changeText(points: Point[], metric: Metric): string {
  const change = changeSince(points)
  if (!change) return 'First reading'
  if (change.by === 0) return `Same as ${formatDay(change.since)}`
  const size = formatMetric(Math.abs(change.by), metric).replace('level ', '')
  return `${change.by > 0 ? 'Up' : 'Down'} ${size} since ${formatDay(change.since)}`
}

function Body({ day, readings, goals, sessions, aches, targets }: Data) {
  const [weight, ...others] = METRICS
  const weights = series(readings, weight)
  const latest = weights.at(-1)
  const goal = goals.find((g) => g.kind === 'bodyfat')
  const status = goal && goalStatus(goal, sessions, readings, day.today)

  return (
    <div className="space-y-4">
      <PageHeader title="Body" meta={`Focus: ${targets.focus.toLowerCase()}`} />
      {readings.length === 0 && <EmptyState title="No readings yet">Tell Claude your weight or share a scan.</EmptyState>}
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-4">
        {latest && (
          <CardLink to="/body/metrics/weight" title="Weight">
            <span className="mt-2 text-4xl font-semibold tracking-[-0.02em] tabular-nums">{formatMetric(latest.value, weight)}</span>{' '}
            <span className="text-xs text-muted">{`${formatDay(latest.date)} · ${changeText(weights, weight)}`}</span>
            <span className="mt-3 block">
              <LineChart label="Weight trend" unit="kg" points={weights.map((p) => ({ label: formatDay(p.date), value: p.value }))} />
            </span>
          </CardLink>
        )}
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3">
          {others.map((metric) => {
            const points = series(readings, metric)
            const last = points.at(-1)
            if (!last) return null
            return (
              <li key={metric.id}>
                <CardLink to={`/body/metrics/${metric.id}`} title={metric.name} className="h-full">
                  <span className="mt-2 text-xl tabular-nums md:text-[22px]">{formatMetric(last.value, metric)}</span>{' '}
                  <span className="mt-1 text-xs text-muted">{changeText(points, metric)}</span>{' '}
                  <span className="text-xs text-muted">{`on ${formatDay(last.date)}`}</span>
                </CardLink>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="grid items-start gap-2.5 md:grid-cols-2 md:gap-3 lg:gap-4">
        {goal && status && (
          <CardLink to={`/goals/${goal.id}`} title={goal.title} className="gap-3">
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <GoalChip status={status.status} />{' '}
              <span className="text-muted">{status.now === null ? 'No reading yet' : `${goalValue(goal, status.now)} now, from ${goalValue(goal, goal.start)}`}</span>
            </span>
            <Meter fraction={status.fraction} />
          </CardLink>
        )}
        <Card as="section" aria-label="Aches and pains">
          <h2 className={CARD_TITLE}>Aches and pains</h2>
          <ul className="mt-1 divide-y divide-line text-sm">
            {aches.map((ache) => {
              const now = ache.entries.at(-1)!
              return (
                <RowLink key={ache.id} to={`/body/aches/${ache.id}`}>
                  <span>
                    <span className="block font-medium">{ache.area}</span>{' '}
                    <span className="block text-xs text-muted">{`${formatKg(now.level)} of 10 on ${formatDay(now.date)}`}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                </RowLink>
              )
            })}
            {aches.length === 0 && <li className="py-2 text-muted">None recorded.</li>}
          </ul>
        </Card>
      </div>

      <Card className="space-y-3">
        <Link to="/body/scans" className="flex min-h-11 items-center justify-between gap-3 text-sm font-medium underline-offset-4 hover:underline">
          All scans and readings
          <ChevronRight aria-hidden className="size-4 text-muted" />
        </Link>
        <div className="border-t border-line pt-3">
          {/* A blank for the weight, so pasting it unchanged records nothing. */}
          <TellClaude phrase="I weigh __ kg this morning" />
        </div>
      </Card>
    </div>
  )
}
