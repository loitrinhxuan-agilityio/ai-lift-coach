import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

interface Props {
  title: string
  /** Facts about the page, written under its name. */
  meta?: string
  /** The screen this one hangs from. */
  back?: { to: string; label: string }
  aside?: ReactNode
}

export function PageHeader({ title, meta, back, aside }: Props) {
  return (
    // The right padding keeps the heading and its aside clear of the account button.
    <header className="pr-14">
      {back && (
        <Link to={back.to} className="flex min-h-11 w-fit items-center gap-1 text-sm text-muted hover:text-text">
          <ChevronLeft aria-hidden className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2 max-md:min-h-11">
        <div>
          <h1 className="text-xl leading-tight font-semibold tracking-[-0.01em] text-balance md:text-[22px]">{title}</h1>
          {meta && <p className="mt-0.5 text-xs text-muted">{meta}</p>}
        </div>
        {aside}
      </div>
    </header>
  )
}
