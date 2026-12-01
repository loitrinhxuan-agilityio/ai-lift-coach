const TONE = { good: 'bg-tint-good text-good', warn: 'bg-tint-warn text-warn', plain: 'bg-surface-2 text-text-2' }

/** A status in words; the colour only repeats it. */
export function StatusChip({ label, tone = 'plain' }: { label: string; tone?: keyof typeof TONE }) {
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[tone]}`}>{label}</span>
}
