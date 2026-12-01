import type { Point } from '../../../domain/calc'

/* Small pictures of the figure above them. Decorative to screen readers: the words carry the facts. */

/** One segment per planned item. Given a label, it is read out as a picture. */
export function Segments({ done, total, label }: { done: number; total: number; label?: string }) {
  return (
    <span {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} data-graphic className="flex w-full gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} data-part={i < done ? 'done' : 'todo'} className={`h-1.5 flex-1 rounded-full ${i < done ? 'bg-text' : 'bg-text/15'}`} />
      ))}
    </span>
  )
}

/** One bar per point, scaled to the largest. */
export function Bars({ points }: { points: Point[] }) {
  const max = Math.max(1, ...points.map((p) => p.value))
  return (
    <span aria-hidden data-graphic className="flex h-10 w-full items-end gap-1">
      {points.map((point, i) => (
        <span
          key={point.date}
          data-part="bar"
          className={`flex-1 rounded-sm ${i === points.length - 1 ? 'bg-text' : 'bg-chart/70'}`}
          style={{ height: `${Math.max(6, (point.value / max) * 100)}%` }}
        />
      ))}
    </span>
  )
}

export function Arc({ fraction }: { fraction: number }) {
  return (
    <svg aria-hidden data-graphic data-fraction={String(fraction)} viewBox="0 0 100 54" className="mx-auto h-12">
      <path d="M6 50A44 44 0 0 1 94 50" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-text/15" />
      {fraction > 0 && (
        <path d="M6 50A44 44 0 0 1 94 50" fill="none" strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray={`${fraction} 1`} className="stroke-text" />
      )}
    </svg>
  )
}

export function Meter({ fraction }: { fraction: number }) {
  return (
    <span aria-hidden data-graphic data-fraction={String(fraction)} className="block h-1.5 w-full overflow-hidden rounded-full bg-text/15">
      <span className="block h-full rounded-full bg-text" style={{ width: `${Math.min(1, fraction) * 100}%` }} />
    </span>
  )
}
