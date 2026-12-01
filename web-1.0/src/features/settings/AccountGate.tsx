import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useQuery } from '../../data/useQuery'
import { PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { PageHeader } from '../../ui/PageHeader'

/** Once the account is deleted, every signed-in screen gives way to the confirmation. */
export function AccountGate({ children }: { children: ReactNode }) {
  const account = useQuery((s) => s.getAccount())
  // Screens are not held back while the account is read.
  if (account.status === 'ready' && account.data.deleted) return <AccountDeleted />
  return children
}

function AccountDeleted() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const heading = root.current?.querySelector('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus()
  }, [])

  return (
    <div ref={root} className="max-w-2xl space-y-4">
      <PageHeader title="Account deleted" />
      <Card className="space-y-3">
        <p className="text-sm text-text-2">Your demo account and its records were removed from this page. Nothing was sent anywhere.</p>
        <p className="text-sm text-muted">Starting again reloads the page with the original demo data.</p>
        {/* A plain link, so the whole page loads again. */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="/today" className={PRIMARY}>Start the demo again</a>
          <Link to="/" className={TEXT_LINK}>Go to the front page</Link>
        </div>
      </Card>
    </div>
  )
}
