import type { ReactNode } from 'react'
import { Card } from './Card'
import { PageHeader } from './PageHeader'

interface Props {
  title: string
  text: string
  back?: { to: string; label: string }
  /** The way on from here. */
  children?: ReactNode
}

/** A screen with nothing to show: it says why and offers the next step. */
export function StatePage({ title, text, back, children }: Props) {
  return (
    <div className="space-y-4">
      <PageHeader title={title} back={back} />
      <Card className="space-y-3">
        <p className="text-sm text-text-2">{text}</p>
        {children}
      </Card>
    </div>
  )
}
