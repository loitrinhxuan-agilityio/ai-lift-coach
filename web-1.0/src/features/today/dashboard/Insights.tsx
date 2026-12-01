import { Activity, ChevronRight, TrendingDown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router'
import { currentLoad, LOAD_WORDS, loadDetail, stepBacks } from '../../../domain/coach'
import type { DayState, Exercise, Session } from '../../../domain/types'

const LOAD_ICON = { low: TrendingDown, building: Activity, pushing: TrendingUp, risky: TrendingUp }

interface Insight {
  key: string
  Icon: typeof Activity
  title: string
  detail: string
  /** Only set when the screen it opens exists. */
  to?: string
}

function collect(day: DayState, sessions: Session[], exercises: Exercise[]): Insight[] {
  const advice: Insight[] = stepBacks(day, sessions, exercises).map(({ exerciseId, title, detail }) => ({
    key: exerciseId,
    Icon: TrendingDown,
    title,
    detail,
    to: `/training/exercises/${exerciseId}`,
  }))

  const load = currentLoad(sessions, day.today)
  if (!load) return advice
  return [...advice, {
    key: 'load',
    Icon: LOAD_ICON[load.band],
    title: `Lifting: ${LOAD_WORDS[load.band]}`,
    detail: loadDetail(load),
  }]
}

export function Insights({ day, sessions, exercises, className = '' }: { day: DayState; sessions: Session[]; exercises: Exercise[]; className?: string }) {
  const insights = collect(day, sessions, exercises)
  return (
    <section className={`rounded-[14px] border border-line bg-surface px-4 py-4 md:rounded-[18px] md:px-5 ${className}`}>
      <h2 className="text-[13px] font-medium">Insights</h2>
      <ul className="mt-2 divide-y divide-line text-xs">
        {insights.map(({ key, Icon, title, detail, to }) => {
          const body = (
            <>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2">
                <Icon aria-hidden className="size-3.5 text-chart" />
              </span>
              <span className="flex-1">
                <span className="block text-[13px]">{title}</span>
                <span className="block text-pretty text-muted">{detail}</span>
              </span>
            </>
          )
          return (
            <li key={key}>
              {to ? (
                <Link to={to} className="flex min-h-11 items-center gap-3 py-2 hover:underline">
                  {body}
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                </Link>
              ) : (
                <div className="flex items-center gap-3 py-2">{body}</div>
              )}
            </li>
          )
        })}
        {insights.length === 0 && <li className="py-2 text-muted">Nothing to report yet.</li>}
      </ul>
    </section>
  )
}
