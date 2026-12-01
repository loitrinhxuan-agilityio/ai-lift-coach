import { addDays } from './dates'
import type { FoodTargets, IsoDate, Meal } from './types'

export interface DayTargets {
  kcal: number
  protein: number
  fat: number
  carbs: number
}

/** More energy on a training day, less on a rest day; carbohydrate is what is left. */
export function dayTargets(targets: FoodTargets, training: boolean): DayTargets {
  const kcal = targets.kcal + (training ? targets.trainingExtra : -targets.restLess)
  const carbs = Math.round((kcal - 4 * targets.protein - 9 * targets.fat) / 4 / 5) * 5
  return { kcal, protein: targets.protein, fat: targets.fat, carbs }
}

export interface FoodTotals extends DayTargets {
  meals: number
}

export function foodTotals(meals: Meal[], date: IsoDate): FoodTotals {
  return meals
    .filter((meal) => meal.date === date)
    .reduce(
      (sum, meal) => ({
        kcal: sum.kcal + meal.kcal, protein: sum.protein + meal.protein, carbs: sum.carbs + meal.carbs,
        fat: sum.fat + meal.fat, meals: sum.meals + 1,
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0, meals: 0 },
    )
}

/** The last `count` days ending on `end`, oldest first. */
export function recentDays(meals: Meal[], end: IsoDate, count: number): (FoodTotals & { date: IsoDate })[] {
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(end, i - count + 1)
    return { date, ...foodTotals(meals, date) }
  })
}
