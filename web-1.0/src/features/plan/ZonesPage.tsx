import { useQuery } from '../../data/useQuery'
import { formatDay, formatDuration, plural } from '../../domain/format'
import { benchmarkResults } from '../../domain/goals'
import type { Benchmark, Session } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'
import { TellClaude } from '../../ui/TellClaude'

const FIVE_KM: Benchmark = { id: 'five-km', title: '5 km time', exerciseId: 'running', measure: 'time', distanceKm: 5 }

/** What the log holds for running, which is no test. */
function running(sessions: Session[]): string {
  const best = benchmarkResults(FIVE_KM, sessions).find((r) => r.best)
  if (!best) return 'No 5 km runs logged.'
  const name = sessions.find((s) => s.id === best.sessionId)!.name.toLowerCase()
  return `Your quickest logged 5 km is ${formatDuration(best.value)} on ${formatDay(best.date)}, from ${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}. It was not a test, so no paces are set from it.`
}

function riding(sessions: Session[]): string {
  const rides = sessions.filter((s) => s.cardio?.exerciseId === 'cycling').length
  return rides === 0 ? 'No rides logged.' : `${plural(rides, 'ride')} logged, none of them a test.`
}

export function ZonesPage() {
  const query = useQuery((s) => s.listSessions())
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={{ to: '/plan', label: 'Plan' }} title="Training zones" meta="Each is set from a hard test, not from everyday sessions" />
      <QueryState query={query}>
        {(sessions) => (
          <>
            {[
              ['Run', 'A timed 5 km at your best effort would set your running paces.', running(sessions)],
              ['Ride', 'A hard 20-minute ride with a power meter or heart rate would set your riding zones.', riding(sessions)],
              ['Swim', 'A timed 400 m and 200 m would set your swimming paces.', 'No swims logged.'],
            ].map(([name, test, logged]) => (
              <Card key={name} as="section" aria-label={name}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className={CARD_TITLE}>{name}</h2>
                  <StatusChip label="No test yet" />
                </div>
                <p className="mt-1 text-sm text-text-2">{test}</p>
                <p className="mt-2 border-t border-line pt-2 text-xs text-muted">{logged}</p>
              </Card>
            ))}
            <Card>
              <TellClaude phrase="How should I do a 5 km test run?" />
            </Card>
          </>
        )}
      </QueryState>
    </div>
  )
}
