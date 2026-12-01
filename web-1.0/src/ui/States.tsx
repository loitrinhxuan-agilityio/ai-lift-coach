import type { ReactNode } from 'react'
import type { Query } from '../domain/types'

export function QueryState<T>({ query, children }: { query: Query<T>; children: (data: T) => ReactNode }) {
  if (query.status === 'loading') return <p role="status" className="py-8 text-muted">Loading…</p>
  if (query.status === 'error') return <p role="alert" className="py-8">Could not load. {query.error.message}</p>
  return <>{children(query.data)}</>
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-6 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  )
}
