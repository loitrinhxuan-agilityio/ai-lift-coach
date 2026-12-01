import { Link, useParams } from 'react-router'
import { useQuery } from '../../data/useQuery'
import { formatDay } from '../../domain/format'
import { PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { LineChart } from '../../ui/LineChart'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'

const BACK = { to: '/body', label: 'Body' }

export function AchePage() {
  const { id = '' } = useParams()
  const query = useQuery((s) => s.listAches())
  return (
    <QueryState query={query}>
      {(aches) => {
        const ache = aches.find((a) => a.id === id)
        if (!ache) {
          return (
            <StatePage back={BACK} title="Ache not found" text="It may have been removed, or the page was reloaded.">
              <Link to="/body" className={PRIMARY}>Go to Body</Link>
            </StatePage>
          )
        }
        const now = ache.entries.at(-1)!
        return (
          <div className="max-w-2xl space-y-4">
            <PageHeader back={BACK} title={ache.area} meta={`${now.level} of 10 on ${formatDay(now.date)} · 0 is none, 10 is the worst`} />
            <Card>
              <LineChart label={`${ache.area} level`} unit="of 10" points={ache.entries.map((e) => ({ label: formatDay(e.date), value: e.level }))} />
            </Card>
            <Card as="section" aria-label="Entries">
              <h2 className={CARD_TITLE}>Entries</h2>
              <ul className="mt-1 divide-y divide-line">
                {[...ache.entries].reverse().map((entry) => (
                  <li key={entry.date} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span>
                      <span className="block text-sm">{formatDay(entry.date)}</span>{' '}
                      <span className="block text-xs text-muted">{entry.note}</span>
                    </span>{' '}
                    <span className="text-base font-semibold whitespace-nowrap tabular-nums">{entry.level} of 10</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line pt-3 text-xs text-muted">Pain that is sharp, rising or lasting is worth showing to a professional.</p>
            </Card>
            <Card>
              <TellClaude phrase={`My ${ache.area.toLowerCase()} is __ out of 10 today`} />
            </Card>
          </div>
        )
      }}
    </QueryState>
  )
}
