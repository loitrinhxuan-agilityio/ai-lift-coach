import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { formatMetric, METRICS, series, valueOf } from '../../domain/body'
import { formatDay, formatWeekday, plural } from '../../domain/format'
import type { BodyReading } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Confirm } from '../../ui/Confirm'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { EmptyState, QueryState } from '../../ui/States'
import { changeText } from './BodyPage'

const values = (reading: BodyReading) =>
  METRICS.flatMap((metric) => {
    const value = valueOf(reading, metric)
    return value === undefined ? [] : [{ metric, value }]
  })

const title = (reading: BodyReading) => (reading.bodyFatPct === undefined ? 'Readings' : 'Body scan')

export function ScansPage() {
  const query = useQuery((s) => s.listBodyReadings())
  return (
    <QueryState query={query}>
      {(readings) => (
        <div className="max-w-2xl space-y-4">
          <PageHeader back={{ to: '/body', label: 'Body' }} title="Scans and readings" meta={`${plural(readings.length, 'day')}, newest first`} />
          {readings.length === 0 ? (
            <EmptyState title="No readings yet">Tell Claude your weight or share a scan.</EmptyState>
          ) : (
            <Card as="section" aria-label="All readings" className="py-1.5! md:py-1.5!">
              <ul className="divide-y divide-line">
                {[...readings].reverse().map((reading) => (
                  <li key={reading.date}>
                    <Link to={`/body/scans/${reading.date}`} className="flex items-center gap-3 py-3 hover:underline">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{formatDay(reading.date)} · {title(reading)}</span>{' '}
                        <span className="block text-xs text-pretty text-muted">
                          {values(reading).slice(0, 4).map(({ metric, value }) => `${metric.name} ${formatMetric(value, metric)}`).join(' · ')}
                          {values(reading).length > 4 && ` · ${values(reading).length - 4} more`}
                        </span>
                      </span>
                      <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </QueryState>
  )
}

export function ScanPage() {
  const { id = '' } = useParams()
  const query = useQuery((s) => s.listBodyReadings())
  return <QueryState query={query}>{(readings) => <Scan id={id} readings={readings} />}</QueryState>
}

function Scan({ id, readings }: { id: string; readings: BodyReading[] }) {
  const service = useService()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const back = { to: '/body/scans', label: 'Scans and readings' }
  const reading = readings.find((r) => r.date === id)
  if (!reading) {
    return (
      <StatePage back={back} title="Readings not found" text="They may have been deleted, or the page was reloaded.">
        <Link to="/body/scans" className={PRIMARY}>See all readings</Link>
      </StatePage>
    )
  }
  const upTo = readings.filter((r) => r.date <= reading.date)

  const remove = async () => {
    // Leave first, so this screen does not report its own readings as missing.
    navigate('/body/scans')
    await service.deleteReading(reading.date).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause)))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={back} title={title(reading)} meta={`${formatWeekday(reading.date)} ${formatDay(reading.date)} · ${reading.source}`} />
      <Card as="section">
        <h2 className={CARD_TITLE}>Measured</h2>
        <dl className="mt-1 divide-y divide-line">
          {values(reading).map(({ metric, value }) => (
            <div key={metric.id} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2.5">
              <dt>
                <Link to={`/body/metrics/${metric.id}`} className="inline-block py-0.5 text-sm font-medium underline-offset-4 hover:underline">{metric.name}</Link>
              </dt>
              <dd className="text-lg font-semibold tabular-nums">{formatMetric(value, metric)}</dd>
              <dd className="col-span-2 text-xs text-muted">{changeText(series(upTo, metric), metric)}</dd>
            </div>
          ))}
        </dl>
      </Card>
      {asking ? (
        <Card>
          <Confirm question={`Delete everything measured on ${formatDay(reading.date)}?`} yes="Delete" no="Keep them" onNo={() => setAsking(false)} onYes={remove} />
        </Card>
      ) : (
        <button type="button" className={OUTLINE} onClick={() => setAsking(true)}>Delete these readings</button>
      )}
      {error && <p role="alert" className="rounded-xl bg-tint-bad p-3 text-sm">{error}</p>}
    </div>
  )
}
