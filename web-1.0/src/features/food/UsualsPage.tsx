import { Link, useParams } from 'react-router'
import { useQuery } from '../../data/useQuery'
import { dayTargets } from '../../domain/food'
import { formatDay, plural } from '../../domain/format'
import type { DayState, FoodTargets, Meal, SavedMeal } from '../../domain/types'
import { Amount } from '../../ui/Amount'
import { PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { CardLink } from '../../ui/CardLink'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { EmptyState, QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'

const FOOD = { to: '/food', label: 'Food' }
const macros = (meal: SavedMeal) => `${meal.protein} g protein · ${meal.carbs} g carbs · ${meal.fat} g fat`

export function UsualsPage() {
  const query = useQuery((s) => s.listSavedMeals())
  return (
    <QueryState query={query}>
      {(saved) => (
        <div className="space-y-4">
          <PageHeader back={FOOD} title="Usual meals" meta={`${plural(saved.length, 'meal')} saved`} />
          {saved.length === 0 && <EmptyState title="No usual meals yet">Ask Claude to save a meal you eat often.</EmptyState>}
          <ul className="grid gap-2.5 md:grid-cols-2 md:gap-3">
            {saved.map((meal) => (
              <li key={meal.id}>
                <CardLink to={`/food/usuals/${meal.id}`} title={meal.name} className="h-full">
                  <span className="mt-2 text-xl tabular-nums">{meal.kcal} kcal</span>{' '}
                  <span className="mt-1 text-xs text-muted">{macros(meal)}</span>
                </CardLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </QueryState>
  )
}

interface Data {
  day: DayState
  saved: SavedMeal[]
  meals: Meal[]
  targets: FoodTargets
}

export function UsualPage() {
  const { id = '' } = useParams()
  const query = useQuery<Data>(async (s) => {
    const [day, saved, meals, targets] = await Promise.all([s.getDay(), s.listSavedMeals(), s.listMeals(), s.getFoodTargets()])
    return { day, saved, meals, targets }
  })
  return <QueryState query={query}>{(data) => <Usual id={id} {...data} />}</QueryState>
}

function Usual({ id, day, saved, meals, targets }: Data & { id: string }) {
  const meal = saved.find((m) => m.id === id)
  const back = { to: '/food/usuals', label: 'Usual meals' }
  if (!meal) {
    return (
      <StatePage back={back} title="Meal not found" text="It may have been removed, or the page was reloaded.">
        <Link to="/food/usuals" className={PRIMARY}>See usual meals</Link>
      </StatePage>
    )
  }
  const last = [...meals].reverse().find((m) => m.name === meal.name)
  const target = dayTargets(targets, day.plan !== null)
  const when = !last ? 'Not eaten since the log began.' : last.date === day.today ? `Last eaten today at ${last.time}.` : `Last eaten on ${formatDay(last.date)} at ${last.time}.`

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={back} title={meal.name} meta={`${meal.kcal} kcal · ${meal.protein} g protein`} />
      <Card as="section">
        <h2 className={CARD_TITLE}>What is in it</h2>
        <ul className="mt-1 divide-y divide-line text-sm">
          {meal.items.map((item) => <li key={item} className="py-2">{item}</li>)}
        </ul>
        <p className="border-t border-line pt-3 text-xs text-muted">{when}</p>
      </Card>
      <Card as="section">
        <h2 className={CARD_TITLE}>Share of today’s targets</h2>
        <div className="mt-3 space-y-3">
          <Amount label="Energy" now={meal.kcal} of={target.kcal} unit="kcal" />
          <Amount label="Protein" now={meal.protein} of={target.protein} unit="g" />
          <Amount label="Carbs" now={meal.carbs} of={target.carbs} unit="g" />
          <Amount label="Fat" now={meal.fat} of={target.fat} unit="g" />
        </div>
      </Card>
      <Card>
        {/* A blank for the amount, so pasting it unchanged records nothing. */}
        <TellClaude phrase={`I had __ servings of my usual ${meal.name.charAt(0).toLowerCase()}${meal.name.slice(1)}`} />
      </Card>
    </div>
  )
}
