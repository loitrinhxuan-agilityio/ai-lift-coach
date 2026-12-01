import { Card } from '../../ui/Card'
import { StatusChip } from '../../ui/StatusChip'
import { SettingsSubpage } from './SettingsSubpage'

export const CURRENT_PLAN = 'Free'

const PLANS = [
  { name: CURRENT_PLAN, price: 'Price not set', about: 'Everything in this demo.', current: true },
  { name: 'Pro', price: 'Price not set', about: 'Not offered. What it would include has not been decided.', current: false },
]

export function SubscriptionPage() {
  return (
    <SettingsSubpage title="Subscription" meta={`You are on the ${CURRENT_PLAN} plan`}>
      <div className="grid gap-2.5 md:grid-cols-2 md:gap-3">
        {PLANS.map((plan) => (
          <Card key={plan.name} as="section" aria-label={plan.name}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg leading-snug font-medium">{plan.name}</h2>
              <StatusChip label={plan.current ? 'Current' : 'Sample'} />
            </div>
            <p className="mt-2 text-sm tabular-nums">{plan.price}</p>
            <p className="mt-1 text-sm text-muted">{plan.about}</p>
          </Card>
        ))}
      </div>
      <p className="text-sm text-muted">These plans are placeholders and no price has been decided. No payment is taken, and the plan cannot be changed here.</p>
    </SettingsSubpage>
  )
}
