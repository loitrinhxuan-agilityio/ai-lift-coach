import { Link } from 'react-router'
import { useQuery } from '../../data/useQuery'
import { addDays } from '../../domain/dates'
import { dayTargets, foodTotals, recentDays } from '../../domain/food'
import { formatDay, formatKg, formatWeekday, plural } from '../../domain/format'
import type { BodyReading, DayState, FoodTargets, Habit, Meal, SavedMeal } from '../../domain/types'
import { Amount } from '../../ui/Amount'
import { TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { CardLink, RowLink } from '../../ui/CardLink'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'

interface Data {
  day: DayState
  meals: Meal[]
  saved: SavedMeal[]
  targets: FoodTargets
  habits: Habit[]
  readings: BodyReading[]
}

export function FoodPage() {
  const query = useQuery<Data>(async (s) => {
    const [day, meals, saved, targets, habits, readings] = await Promise.all([
      s.getDay(), s.listMeals(), s.listSavedMeals(), s.getFoodTargets(), s.listHabits(), s.listBodyReadings(),
    ])
    return { day, meals, saved, targets, habits, readings }
  })
  return <QueryState query={query}>{(data) => <Food {...data} />}</QueryState>
}

const number = (n: number) => n.toLocaleString('en-US')

function Food({ day, meals, saved, targets, habits, readings }: Data) {
  const training = day.plan !== null
  const target = dayTargets(targets, training)
  const eaten = foodTotals(meals, day.today)
  const today = meals.filter((meal) => meal.date === day.today)
  const left = target.kcal - eaten.kcal
  const week = recentDays(meals, day.today, 7)
  const most = Math.max(target.kcal, ...week.map((d) => d.kcal))
  const grams = habits.find((h) => h.kind === 'protein')?.grams ?? target.protein
  const before = recentDays(meals, addDays(day.today, -1), 6)
  const reached = before.filter((d) => d.protein >= grams).length
  const weight = [...readings].reverse().find((r) => r.weightKg !== undefined)
  const extra = training ? `${targets.trainingExtra} kcal more` : `${targets.restLess} kcal less`

  return (
    <div className="space-y-4">
      <PageHeader title="Food today" meta={`${formatWeekday(day.today)} ${formatDay(day.today)} · ${training ? 'training day' : 'rest day'}`} />
      <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
        <div className="space-y-2.5 md:space-y-3">
          <Card as="section" aria-label="Left today">
            <div className="flex items-start justify-between gap-3">
              <h2 className={CARD_TITLE}>{left >= 0 ? 'Left today' : 'Over today'}</h2>
              <Link to="/food/targets" className={`-my-3 ${TEXT_LINK}`}>Targets</Link>
            </div>
            <p className="mt-1 text-4xl font-semibold tracking-[-0.02em] tabular-nums">{left >= 0 ? `${number(left)} kcal` : `${number(-left)} kcal over`}</p>
            <p className="text-xs text-muted">{`${number(eaten.kcal)} of ${number(target.kcal)} kcal eaten`}</p>
            <div className="mt-4 space-y-3 border-t border-line pt-3">
              <Amount label="Protein" now={eaten.protein} of={target.protein} unit="g" />
              <Amount label="Carbs" now={eaten.carbs} of={target.carbs} unit="g" />
              <Amount label="Fat" now={eaten.fat} of={target.fat} unit="g" />
            </div>
            <p className="mt-3 text-xs text-muted">{`${training ? 'Training day' : 'Rest day'}: ${extra} than your average. Calories burned are not added back.`}</p>
          </Card>

          <Card as="section" aria-label="Meals today">
            <h2 className={CARD_TITLE}>Meals today</h2>
            {today.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Nothing logged today. Tell Claude what you eat.</p>
            ) : (
              <ul className="mt-1 divide-y divide-line">
                {today.map((meal) => (
                  <li key={meal.id} className="flex items-baseline gap-3 py-2.5">
                    <span className="w-10 shrink-0 text-xs text-muted tabular-nums">{meal.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{meal.name}</span>{' '}
                      <span className="block text-xs text-muted">{`${meal.protein} g protein · from ${meal.source}`}</span>
                    </span>{' '}
                    <span className="text-base font-semibold whitespace-nowrap tabular-nums">{number(meal.kcal)} kcal</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2 border-t border-line pt-3">
              <TellClaude phrase="What should I eat to reach my protein today?" />
            </div>
          </Card>
        </div>

        <div className="space-y-2.5 md:space-y-3">
          <Card as="section" aria-label="Usual meals">
            <div className="flex items-start justify-between gap-3">
              <h2 className={CARD_TITLE}>Usual meals</h2>
              <Link to="/food/usuals" className={`-my-3 ${TEXT_LINK}`}>See all</Link>
            </div>
            <ul className="mt-1 divide-y divide-line text-sm">
              {saved.map((meal) => (
                <RowLink key={meal.id} to={`/food/usuals/${meal.id}`}>
                  <span>{meal.name}</span>{' '}
                  <span className="text-xs whitespace-nowrap text-muted tabular-nums">{meal.kcal} kcal</span>
                </RowLink>
              ))}
              {saved.length === 0 && <li className="py-2 text-muted">No usual meals saved.</li>}
            </ul>
          </Card>

          <Card as="section" aria-label="Last 7 days">
            <h2 className={CARD_TITLE}>Last 7 days</h2>
            {meals.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No meals logged yet.</p>
            ) : (
              <>
                <p className="mt-1 text-xs text-muted">{`${grams} g of protein or more on ${reached} of the last ${plural(before.length, 'full day')}.`}</p>
                <ul className="mt-3 space-y-2">
                  {week.map((d) => (
                    <li key={d.date} className="grid grid-cols-[3rem_1fr_6.5rem] items-center gap-3 text-xs">
                      <span className="text-muted">{formatWeekday(d.date).slice(0, 3)}</span>
                      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-text/10">
                        <span className={`block h-full rounded-full ${d.date === day.today ? 'bg-text' : 'bg-chart'}`} style={{ width: `${(d.kcal / most) * 100}%` }} />
                      </span>
                      <span className="text-right tabular-nums">{`${number(d.kcal)}${d.date === day.today ? ' so far' : ' kcal'}`}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <CardLink to="/body/metrics/weight" title="Body weight">
            {weight ? (
              <>
                <span className="mt-2 text-xl tabular-nums">{formatKg(weight.weightKg!)} kg</span>{' '}
                <span className="text-xs text-muted">{formatDay(weight.date)}</span>
              </>
            ) : (
              <span className="mt-2 text-sm text-muted">No weight recorded yet.</span>
            )}
          </CardLink>
        </div>
      </div>
    </div>
  )
}
