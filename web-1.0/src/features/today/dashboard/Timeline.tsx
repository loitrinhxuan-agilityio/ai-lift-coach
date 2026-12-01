import { Link } from 'react-router'
import type { DayState, Session } from '../../../domain/types'

const FIRST_HOUR = 6
const LAST_HOUR = 21
const HOURS = [6, 9, 12, 15, 18, 21]

/** Where a clock time falls on the axis, from 0 to 100. */
function place(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return Math.min(100, Math.max(0, ((h + m / 60 - FIRST_HOUR) / (LAST_HOUR - FIRST_HOUR)) * 100))
}

export function Timeline({ day, sessions, className = '' }: { day: DayState; sessions: Session[]; className?: string }) {
  const today = sessions.filter((s) => s.date === day.today)
  const summary = today.map((s) => `${s.name}, ${s.end ? `${s.start} to ${s.end}` : `since ${s.start}`}`).join('; ') || 'nothing logged yet'

  return (
    <section className={`rounded-[14px] border border-line bg-surface px-4 py-4 md:rounded-[18px] md:px-5 ${className}`}>
      <h2 className="text-[13px] font-medium">Today’s timeline</h2>
      <div role="img" aria-label={`Today from ${FIRST_HOUR}:00 to ${LAST_HOUR}:00: ${summary}`} className="mt-5">
        <div className="relative h-2 rounded-full bg-text/10">
          {today.map((s) => (
            <span
              key={s.id}
              className="absolute inset-y-0 min-w-1.5 rounded-full bg-muscle"
              style={{ left: `${place(s.start)}%`, width: `${s.end ? Math.max(0, place(s.end) - place(s.start)) : 0}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted tabular-nums">
          {HOURS.map((hour) => <span key={hour}>{hour}:00</span>)}
        </div>
      </div>
      <ul className="mt-3 divide-y divide-line border-t border-line text-xs">
        {today.map((s) => (
          <li key={s.id}>
            <Link to={`/training/sessions/${s.id}`} className="flex min-h-10 items-center justify-between gap-3 hover:underline">
              <span className="font-medium">{s.name}</span>{' '}
              <span className="text-muted tabular-nums">{s.end ? `${s.start} – ${s.end}` : `since ${s.start}`}</span>
            </Link>
          </li>
        ))}
        {today.length === 0 && (
          <li className="py-3 text-muted">{day.plan ? `${day.plan.name}, about ${day.plan.minutes} min, not started` : 'No training today.'}</li>
        )}
      </ul>
    </section>
  )
}
