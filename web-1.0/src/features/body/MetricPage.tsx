import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { formatMetric, METRICS, series, type Metric, type Point } from '../../domain/body'
import { addDays, DEMO_TODAY } from '../../domain/dates'
import { formatDay, formatKg } from '../../domain/format'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Confirm } from '../../ui/Confirm'
import { LineChart } from '../../ui/LineChart'
import { PageHeader } from '../../ui/PageHeader'
import { Segmented } from '../../ui/Segmented'
import { StatePage } from '../../ui/StatePage'
import { EmptyState, QueryState } from '../../ui/States'
import { Tabs } from '../../ui/Tabs'

const BACK = { to: '/body', label: 'Body' }
type Range = '7' | '30' | '91' | '365' | 'all'
const RANGES: { value: Range; label: string }[] = [
  { value: '7', label: '1 wk' }, { value: '30', label: '1 mo' }, { value: '91', label: '3 mo' },
  { value: '365', label: '1 yr' }, { value: 'all', label: 'All' },
]

export function MetricPage() {
  const { id = '' } = useParams()
  const metric = METRICS.find((m) => m.id === id)
  const query = useQuery((s) => s.listBodyReadings())
  if (!metric) {
    return (
      <StatePage back={BACK} title="Measure not found" text="There is no measure with that address.">
        <Link to="/body" className={PRIMARY}>Go to Body</Link>
      </StatePage>
    )
  }
  return <QueryState query={query}>{(readings) => <Measure key={metric.id} metric={metric} points={series(readings, metric)} />}</QueryState>
}

function Measure({ metric, points }: { metric: Metric; points: Point[] }) {
  const [range, setRange] = useState<Range>('all')
  const latest = points.at(-1)
  const shown = range === 'all' ? points : points.filter((p) => p.date >= addDays(DEMO_TODAY, -Number(range)))

  return (
    <div className="space-y-4">
      <PageHeader back={BACK} title={metric.name} meta={latest ? `${formatMetric(latest.value, metric)} on ${formatDay(latest.date)} · ${latest.source}` : undefined} />
      <Tabs label="Measures" tabs={METRICS.map((m) => [m.name, `/body/metrics/${m.id}`])} />
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
        <div className="space-y-2.5 md:space-y-3">
          <Card className="space-y-3">
            <Segmented<Range> label="Range" value={range} onChange={setRange} options={RANGES} />
            {shown.length === 0 ? (
              <p className="py-6 text-sm text-muted">{points.length === 0 ? 'No readings yet' : 'No readings in this range'}</p>
            ) : (
              <LineChart label={metric.name} unit={metric.unit === 'level' ? '' : metric.unit} points={shown.map((p) => ({ label: formatDay(p.date), value: p.value }))} />
            )}
          </Card>
          <Card as="section">
            <h2 className={CARD_TITLE}>About this measure</h2>
            <p className="mt-1 text-sm text-text-2">{metric.about}</p>
          </Card>
        </div>
        {shown.length === 0 ? (
          <EmptyState title="Nothing to list" />
        ) : (
          <Card as="section" aria-label="Readings">
            <h2 className={CARD_TITLE}>Readings</h2>
            <ul className="mt-1 divide-y divide-line">
              {[...shown].reverse().map((point) => <Reading key={point.date} metric={metric} point={point} />)}
            </ul>
          </Card>
        )}
      </div>
    </div>
  )
}

/** One day's value, which can be fixed or deleted unless it is calculated. */
function Reading({ metric, point }: { metric: Metric; point: Point }) {
  const service = useService()
  const [mode, setMode] = useState<'show' | 'fix' | 'delete'>('show')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const day = formatDay(point.date)
  const shown = formatMetric(point.value, metric)
  const fail = (cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause))

  const save = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await service.fixReading(point.date, metric.field!, text.trim() === '' ? Number.NaN : Number(text))
      setMode('show')
    } catch (cause) {
      fail(cause)
    }
  }

  return (
    <li className="py-2">
      <div className="flex flex-wrap items-center gap-x-3">
        <span className="min-w-0 flex-1">
          <span className="block text-sm">{day}</span>{' '}
          <span className="block text-xs text-muted">{point.source}</span>
        </span>{' '}
        <span className="text-base font-semibold tabular-nums">{shown}</span>
        {metric.field && mode === 'show' && (
          <span className="flex">
            <button type="button" aria-label={`Fix the reading of ${day}`} className={`cursor-pointer px-2 ${TEXT_LINK}`} onClick={() => { setText(formatKg(point.value)); setError(''); setMode('fix') }}>Fix</button>
            <button type="button" aria-label={`Delete the reading of ${day}`} className={`cursor-pointer px-2 ${TEXT_LINK}`} onClick={() => setMode('delete')}>Delete</button>
          </span>
        )}
      </div>
      {mode === 'fix' && (
        <form onSubmit={save} noValidate className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            step="any"
            autoFocus
            aria-label={`${metric.name} on ${day}, in ${metric.unit}`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="min-h-11 w-28 rounded-xl border border-line-strong bg-bg px-3 text-base tabular-nums"
          />
          <button type="submit" className={PRIMARY}>Save</button>
          <button type="button" className={OUTLINE} onClick={() => setMode('show')}>Cancel</button>
          {error && <p role="alert" className="w-full rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
        </form>
      )}
      {mode === 'delete' && (
        <div className="mt-2">
          <Confirm question={`Delete ${shown} from ${day}?`} yes="Delete" no="Keep it" onNo={() => setMode('show')} onYes={() => service.deleteReading(point.date, metric.field).catch(fail)} />
          {error && <p role="alert" className="mt-2 rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
        </div>
      )}
    </li>
  )
}
