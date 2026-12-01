import { useQuery } from '../../data/useQuery'
import { dayTargets } from '../../domain/food'
import type { BodyReading, FoodTargets } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'

interface Data {
  targets: FoodTargets
  readings: BodyReading[]
}

export function TargetsPage() {
  const query = useQuery<Data>(async (s) => {
    const [targets, readings] = await Promise.all([s.getFoodTargets(), s.listBodyReadings()])
    return { targets, readings }
  })
  return <QueryState query={query}>{(data) => <Targets {...data} />}</QueryState>
}

type Row = [name: string, value: string, why: string]

function Rows({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <Card as="section" aria-label={title}>
      <h2 className={CARD_TITLE}>{title}</h2>
      <dl className="mt-1 divide-y divide-line">
        {rows.map(([name, value, why]) => (
          <div key={name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2.5">
            <dt className="text-sm font-medium">{name}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
            <dd className="col-span-2 text-xs text-muted">{why}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function Targets({ targets, readings }: Data) {
  const training = dayTargets(targets, true)
  const rest = dayTargets(targets, false)
  const weight = [...readings].reverse().find((r) => r.weightKg !== undefined)?.weightKg
  const protein = weight ? `That is about ${(targets.protein / weight).toFixed(1)} g for each kg of your latest weight, to keep and build muscle.` : 'To keep and build muscle.'
  const kcal = (n: number) => `${n.toLocaleString('en-US')} kcal`

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={{ to: '/food', label: 'Food' }} title="Food targets" meta={`Focus: ${targets.focus.toLowerCase()}`} />
      <Rows
        title="Energy"
        rows={[
          ['Average day', kcal(targets.kcal), 'The figure the two kinds of day are set around.'],
          ['Training day', kcal(training.kcal), `${targets.trainingExtra} kcal more, on days with a planned workout.`],
          ['Rest day', kcal(rest.kcal), `${targets.restLess} kcal less. Calories burned are never added back.`],
        ]}
      />
      <Rows
        title="Each day"
        rows={[
          ['Protein', `${targets.protein} g`, protein],
          ['Fat', `${targets.fat} g`, 'A steady amount on every day.'],
          ['Carbs', `${training.carbs} g / ${rest.carbs} g`, 'Training day / rest day: the energy left after protein and fat.'],
          ['Fibre', `${targets.fibre} g`, 'A daily minimum; meals here do not record it yet.'],
        ]}
      />
      <Card>
        <TellClaude phrase="How were my food targets worked out?" />
      </Card>
    </div>
  )
}
