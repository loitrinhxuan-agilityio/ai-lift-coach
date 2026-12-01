import type { ReactNode } from 'react'
import { PageHeader } from '../../ui/PageHeader'

/** A screen that hangs from Settings: a narrow column under the shared header. */
export function SettingsSubpage({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={{ to: '/settings', label: 'Settings' }} title={title} meta={meta} />
      {children}
    </div>
  )
}
