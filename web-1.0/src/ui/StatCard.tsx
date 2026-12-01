import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

interface Props {
  title: string
  value: string
  /** What the value counts, written under it. */
  unit: string
  footer?: ReactNode
  graphic?: ReactNode
  to: string
  /** Only for a real status, which the footer also states in words. */
  tone?: 'good' | 'warn' | 'bad'
  className?: string
}

/** In a measure such as "1 h 45 min", the unit letters are small so the digits keep their size. */
function Value({ text }: { text: string }) {
  if (!/^\d/.test(text)) return <span className="text-[0.7em]">{text}</span>
  return (
    <>
      {text.split(/([a-z]+)/).map((part, i) =>
        i % 2 === 1 ? <span key={i} data-unit className="text-[length:max(12px,0.6em)] tracking-normal">{part}</span> : part,
      )}
    </>
  )
}

export function StatCard({ title, value, unit, footer, graphic, to, tone, className = '' }: Props) {
  return (
    <Link
      to={to}
      data-tone={tone}
      className={`flex min-h-42 flex-col rounded-[14px] border p-3.5 hover:border-line-strong md:rounded-[18px] md:p-4.5 ${tone ? `tone-${tone}` : 'border-line bg-surface'} ${className}`}
    >
      <h2 className="flex items-start justify-between gap-2 text-[13px] font-medium">
        {title}
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted" />
      </h2>
      <span className="mt-3 text-xl leading-none font-normal tracking-[-0.02em] whitespace-nowrap tabular-nums md:text-[22px]">
        <Value text={value} />
      </span>{' '}
      <span className="mt-1.5 text-xs text-muted">{unit}</span>
      <span className="flex flex-1 items-end py-2">{graphic}</span>
      {footer && <span className="flex flex-wrap justify-between gap-x-2 text-xs text-muted">{footer}</span>}
    </Link>
  )
}
