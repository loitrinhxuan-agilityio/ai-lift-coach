import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { CARD_TITLE } from './Card'

/** A card that opens a screen: a heading with an arrow, then its content. */
export function CardLink({ to, title, children, className = '' }: { to: string; title: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`flex flex-col rounded-[14px] border border-line bg-surface p-4 hover:border-line-strong md:rounded-[18px] ${className}`}>
      <h2 className={`flex items-start justify-between gap-2 ${CARD_TITLE}`}>
        {title}
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted" />
      </h2>{' '}
      {children}
    </Link>
  )
}

/** A row that opens a screen, for lists inside a card. */
export function RowLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="flex min-h-11 items-center justify-between gap-3 py-2 underline-offset-4 hover:underline">
        {children}
      </Link>
    </li>
  )
}
