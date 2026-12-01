import { ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { benchmarkResults } from '../../domain/goals'
import { formatDay, formatDuration, plural } from '../../domain/format'
import { PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { RowLink } from '../../ui/CardLink'
import { LineChart } from '../../ui/LineChart'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { EmptyState, QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'
import { useGoalData, type GoalData } from './GoalsPage'

const BACK = { to: '/goals', label: 'Goals' }

export function BenchmarkPage() {
  const { id = '' } = useParams()
  const query = useGoalData()
  return <QueryState query={query}>{(data) => <Detail id={id} {...data} />}</QueryState>
}

function Detail({ id, benchmarks, sessions }: GoalData & { id: string }) {
  const benchmark = benchmarks.find((b) => b.id === id)
  if (!benchmark) {
    return (
      <StatePage back={BACK} title="Benchmark not found" text="It may have been removed, or the page was reloaded.">
        <Link to="/goals" className={PRIMARY}>See your goals</Link>
      </StatePage>
    )
  }
  const time = benchmark.measure === 'time'
  const results = benchmarkResults(benchmark, sessions)
  const best = results.find((r) => r.best)
  const write = (value: number) => (time ? formatDuration(value) : plural(value, 'rep'))

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={BACK} title={benchmark.title} meta={best ? `Best: ${write(best.value)} on ${formatDay(best.date)} · ${time ? 'lower is faster' : 'most in one set'}` : 'No result yet'} />
      {results.length === 0 ? (
        <EmptyState title="No results yet">A session that includes it will show up here.</EmptyState>
      ) : (
        <>
          <Card>
            <LineChart label={benchmark.title} unit={time ? '' : 'reps'} format={time ? formatDuration : undefined} points={results.map((r) => ({ label: formatDay(r.date), value: r.value }))} />
          </Card>
          <Card as="section" aria-label="Results">
            <h2 className={CARD_TITLE}>Results</h2>
            <ul className="mt-1 divide-y divide-line text-sm">
              {[...results].reverse().map((result) => (
                <RowLink key={result.date} to={`/training/sessions/${result.sessionId}`}>
                  <span>{formatDay(result.date)}</span>{' '}
                  {result.best && <StatusChip label="Best" tone="good" />}{' '}
                  <span className="ml-auto font-semibold tabular-nums">{write(result.value)}</span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                </RowLink>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  )
}
