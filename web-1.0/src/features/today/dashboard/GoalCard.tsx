import { CalendarDays, PersonStanding } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { weightAverage } from '../../../domain/calc'
import { addDays } from '../../../domain/dates'
import { formatDay, formatKg } from '../../../domain/format'
import type { BodyReading, Goal, IsoDate, Program } from '../../../domain/types'

/** A date that does not break across two lines. */
const day = (date: IsoDate) => formatDay(date).replace(' ', '\u00a0')

/** Every figure carries its date; an average needs at least three readings. */
function bodyFacts(readings: BodyReading[], today: IsoDate) {
  const past = readings.filter((r) => r.date <= today).sort((a, b) => a.date.localeCompare(b.date))
  const latest = [...past].reverse().find((r) => r.weightKg !== undefined)
  const fat = [...past].reverse().find((r) => r.bodyFatPct !== undefined)
  const waist = [...past].reverse().find((r) => r.waistCm !== undefined)
  const thisWeek = past.filter((r) => r.weightKg !== undefined && r.date >= addDays(today, -6)).length
  const average = thisWeek >= 3 ? weightAverage(past, today) : null
  const measures = [
    average !== null
      ? `Weight, 7-day average: ${formatKg(Math.round(average * 10) / 10)}\u00a0kg`
      : latest && `Weight ${formatKg(latest.weightKg!)}\u00a0kg on ${day(latest.date)}`,
    waist && `Waist ${waist.waistCm}\u00a0cm on ${day(waist.date)}`,
  ]
  // A line may break between measures, never inside one.
  const unbroken = measures.filter((m): m is string => Boolean(m)).map((m) => m.replace(/ /g, '\u00a0'))
  return { fat, measures: unbroken.join('\u00a0· ') }
}

interface Props {
  goal: Goal
  program: Program
  readings: BodyReading[]
  today: IsoDate
  className?: string
}

function Row({ Icon, children }: { Icon: typeof CalendarDays; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2">
        <Icon aria-hidden className="size-3.5 text-text-2" />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

/** The goal and the program each open their own page. */
export function GoalCard({ goal, program, readings, today, className = '' }: Props) {
  const { fat, measures } = bodyFacts(readings, today)
  return (
    <div className={`divide-y divide-line rounded-[14px] border border-line bg-surface px-4 md:rounded-[18px] min-[85rem]:grid min-[85rem]:grid-cols-[3fr_2fr] min-[85rem]:gap-x-4 min-[85rem]:divide-x min-[85rem]:divide-y-0 ${className}`}>
      <Row Icon={PersonStanding}>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h2 className="text-lg leading-snug font-medium">
            <Link to={`/goals/${goal.id}`} className="inline-block underline-offset-4 hover:underline">{goal.title}</Link>
          </h2>
          <span className="text-xs text-muted">by {day(goal.due)}</span>
        </div>
        <p className="text-xs text-muted">
          {fat ? `Now ${fat.bodyFatPct}${goal.unit} on ${day(fat.date)}, started at ${goal.start}${goal.unit}.` : 'No reading yet.'}
        </p>
        <p className="mt-1 text-xs font-medium text-text-2">{measures}</p>
      </Row>
      <Row Icon={CalendarDays}>
        <h2 className="text-sm font-medium">
          <Link to="/plan/program" className="-my-0.5 inline-block py-0.5 underline-offset-4 hover:underline">{program.name}</Link>
        </h2>
        <p className="text-xs text-muted">{`Week ${program.week} of ${program.weeks}, ${program.phase.toLowerCase()} phase.`}</p>
      </Row>
    </div>
  )
}
