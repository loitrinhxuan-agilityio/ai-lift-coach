import type { ComponentPropsWithoutRef } from 'react'

interface Props extends ComponentPropsWithoutRef<'div'> {
  /** A card with its own heading or label is a section. */
  as?: 'div' | 'section'
}

/** The one card of the app: flat, thinly bordered, rounder on wider screens. */
export function Card({ as: Tag = 'div', className = '', ...rest }: Props) {
  return <Tag {...rest} className={`rounded-[14px] border border-line bg-surface p-4 md:rounded-[18px] ${className}`} />
}

/** A card's heading. */
export const CARD_TITLE = 'text-[13px] font-medium'
/** The figure a small card is about. */
export const METRIC = 'text-xl leading-none font-normal tracking-[-0.02em] tabular-nums md:text-[22px]'
