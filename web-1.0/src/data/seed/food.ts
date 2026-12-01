import { addDays, DEMO_TODAY } from '../../domain/dates'
import type { FoodTargets, Meal, SavedMeal } from '../../domain/types'
import { profile } from './history'

export const foodTargets: FoodTargets = {
  focus: 'Lose fat, build muscle', kcal: 2400, trainingExtra: 150, restLess: 150, protein: 160, fat: 70, fibre: 30,
}

export const savedMeals: SavedMeal[] = [
  { id: 'porridge', name: 'Porridge with whey and berries', items: ['Oats 80 g', 'Whey 30 g', 'Milk 250 ml', 'Berries 100 g'], kcal: 520, protein: 38, carbs: 66, fat: 11 },
  { id: 'chicken-rice', name: 'Chicken rice bowl', items: ['Chicken breast 160 g', 'Cooked rice 250 g', 'Vegetables 150 g', 'Olive oil 1 tsp'], kcal: 655, protein: 52, carbs: 78, fat: 15 },
  { id: 'yogurt', name: 'Greek yogurt and banana', items: ['Greek yogurt 250 g', 'Banana 1', 'Honey 1 tsp'], kcal: 335, protein: 28, carbs: 42, fat: 6 },
  { id: 'salmon', name: 'Salmon, potatoes and greens', items: ['Salmon 170 g', 'Potatoes 300 g', 'Greens 150 g', 'Butter 10 g'], kcal: 740, protein: 46, carbs: 62, fat: 34 },
]

const TIMES: Record<string, string> = { porridge: '07:30', 'chicken-rice': '12:30', yogurt: '16:00', salmon: '19:30' }

function meal(date: string, id: string): Meal {
  const { name, kcal, protein, carbs, fat } = savedMeals.find((saved) => saved.id === id)!
  return { id: `m-${date}-${id}`, date, time: TIMES[id], name, kcal, protein, carbs, fat, source: 'Claude' }
}

/** Every meal since the log began; today has only what has been eaten by the afternoon. */
export function seedMeals(): Meal[] {
  const meals: Meal[] = []
  for (let date = profile.startDate, index = 0; date < DEMO_TODAY; date = addDays(date, 1), index++) {
    // The snack is missed about one day in four.
    const day = ['porridge', 'chicken-rice', ...(index % 4 === 3 ? [] : ['yogurt']), 'salmon']
    meals.push(...day.map((id) => meal(date, id)))
  }
  meals.push(meal(DEMO_TODAY, 'porridge'), meal(DEMO_TODAY, 'chicken-rice'))
  return meals
}
