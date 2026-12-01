interface Props {
  label: string
  now: number
  of: number
  unit: string
}

/** How much of a target is done, in words and as a bar. */
export function Amount({ label, now, of, unit }: Props) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="text-text-2">{label}</span>{' '}
        <span className="tabular-nums">{`${now.toLocaleString('en-US')} of ${of.toLocaleString('en-US')} ${unit}`}</span>
      </div>
      <span aria-hidden className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-text/15">
        <span className="block h-full rounded-full bg-text" style={{ width: `${Math.min(1, of === 0 ? 0 : now / of) * 100}%` }} />
      </span>
    </div>
  )
}
