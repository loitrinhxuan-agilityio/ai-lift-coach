import { EmptyState } from '../ui/States'
import { PageHeader } from '../ui/PageHeader'

export function ComingSoon({ title, part }: { title: string; part: number }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} />
      <EmptyState title={`Coming in Part ${part}`}>This screen is not built yet.</EmptyState>
    </div>
  )
}
