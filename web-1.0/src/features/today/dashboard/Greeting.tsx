import { formatDay, formatWeekday } from '../../../domain/format'
import type { IsoDate } from '../../../domain/types'

/** The right padding leaves room for the account button, which sits in this row. */
export function Greeting({ name, today }: { name: string; today: IsoDate }) {
  return (
    <header className="flex min-h-9 max-md:min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 pr-14">
      {/* One quiet line: today's weights below are what should be read first. */}
      <h1 className="text-xl leading-tight tracking-[-0.01em] md:text-[22px]">
        <span className="font-light text-muted">Hi,</span> <span className="font-semibold">{name}</span>
      </h1>
      <p className="text-xs text-muted">{formatWeekday(today)} {formatDay(today)}</p>
    </header>
  )
}
