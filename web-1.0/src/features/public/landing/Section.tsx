import type { ReactNode } from 'react'
import { COLUMN } from '../styles'

interface Props {
  id: string
  title: string
  intro?: ReactNode
  /** Heading beside the content on wide screens, for sections that are lists. */
  beside?: boolean
  children: ReactNode
}

/** A part of the front page, which a header link can jump to. */
export function Section({ id, title, intro, beside = false, children }: Props) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="border-t border-line py-16 focus:outline-none md:py-24">
      <div className={`${COLUMN} ${beside ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16' : ''}`}>
        <div>
          <h2 id={`${id}-title`} className="max-w-[22ch] text-[28px] leading-tight font-semibold tracking-[-0.025em] text-balance md:text-4xl">{title}</h2>
          {intro && <p className="mt-4 max-w-[58ch] text-base text-pretty text-text-2 md:text-lg">{intro}</p>}
        </div>
        <div className={beside ? 'mt-8 min-w-0 lg:mt-0' : 'mt-10'}>{children}</div>
      </div>
    </section>
  )
}
