import { useQuery } from '../../data/useQuery'
import { weightStep } from '../../domain/coaching'
import { formatKg } from '../../domain/format'
import type { Gym } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Facts } from '../../ui/Facts'
import { EmptyState, QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { SettingsSubpage } from './SettingsSubpage'

const list = (weights: number[]) => `${weights.map(formatKg).join(', ')} kg`

export function GymPage() {
  const query = useQuery((s) => s.getGym())
  return (
    <SettingsSubpage title="Your gym" meta="What it has, so each target is a weight you can load">
      <QueryState query={query}>
        {(gym) => (
          <>
            {gym ? <Equipment gym={gym} /> : <EmptyState title="No equipment set yet">Tell Claude what your gym has.</EmptyState>}
            <Card>
              <TellClaude phrase="Can you check my gym’s equipment with me?" />
            </Card>
          </>
        )}
      </QueryState>
    </SettingsSubpage>
  )
}

function Equipment({ gym }: { gym: Gym }) {
  const step = (equipment: 'dumbbell' | 'machine') => formatKg(weightStep(equipment))
  return (
    <>
      <Card as="section" aria-label="Free weights">
        <h2 className={CARD_TITLE}>Free weights</h2>
        <div className="mt-1">
          <Facts
            rows={[
              ['Bar', `${formatKg(gym.barKg)} kg`],
              ['Plates, in pairs', list(gym.platesKg)],
              ['Dumbbells', `${formatKg(gym.dumbbells.min)} to ${formatKg(gym.dumbbells.max)} kg per hand, in ${step('dumbbell')} kg steps`],
              ['Kettlebells', gym.kettlebellsKg.length === 0 ? 'Not set' : list(gym.kettlebellsKg)],
            ]}
          />
        </div>
      </Card>
      <Card as="section" aria-label="Machines and cables">
        <h2 className={CARD_TITLE}>Machines and cables</h2>
        <div className="mt-1">
          <Facts rows={[['Weight changes', `${step('machine')} kg steps`]]} />
        </div>
        <p className="border-t border-line pt-3 text-xs text-muted">{`When every target set is hit, the next weight goes up one step. A barbell weight includes the ${formatKg(gym.barKg)} kg bar.`}</p>
      </Card>
    </>
  )
}
