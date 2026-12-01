import { screen, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import type { LiftService } from '../../data/service'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const region = (name: string) => within(screen.getByRole('region', { name }))

describe('food today', () => {
  it('says what is left of a training day, with each part in words', async () => {
    renderApp('/food')
    expect(await h1('Food today')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 }).nextElementSibling).toHaveTextContent('Tuesday 1 Dec · training day')
    const left = region('Left today')
    expect(left.getByText('1,375 kcal')).toBeInTheDocument()
    expect(left.getByText('1,175 of 2,550 kcal eaten')).toBeInTheDocument()
    expect(left.getByText('90 of 160 g')).toBeInTheDocument()
    expect(left.getByRole('link', { name: 'Targets' })).toHaveAttribute('href', '/food/targets')
  })

  it('uses the rest day figures when nothing is planned', async () => {
    renderApp('/food', { state: 'none' })
    await h1('Food today')
    expect(region('Left today').getByText('1,175 of 2,250 kcal eaten')).toBeInTheDocument()
  })

  it('says how far over the day is', async () => {
    const memory = createMemoryService()
    const meals = (await memory.listMeals()).map((m) => (m.date === '2026-12-01' ? { ...m, kcal: 1500 } : m))
    renderApp('/food', { service: { ...memory, listMeals: async () => meals } satisfies LiftService })
    await h1('Food today')
    expect(region('Left today').getByText('450 kcal over')).toBeInTheDocument()
  })

  it('lists today’s meals, usual meals and the week', async () => {
    renderApp('/food')
    await h1('Food today')
    expect(region('Meals today').getAllByRole('listitem')).toHaveLength(2)
    expect(region('Usual meals').getByRole('link', { name: /Chicken rice bowl/ })).toHaveAttribute('href', '/food/usuals/chicken-rice')
    expect(region('Last 7 days').getAllByRole('listitem')).toHaveLength(7)
    expect(region('Last 7 days').getByText(/150 g of protein or more on \d of the last 6 full days/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Body weight/ })).toHaveAttribute('href', '/body/metrics/weight')
  })

  it('has an empty state before the first meal', async () => {
    const memory = createMemoryService()
    renderApp('/food', { service: { ...memory, listMeals: async () => [] } })
    await h1('Food today')
    expect(screen.getByText('Nothing logged today. Tell Claude what you eat.')).toBeInTheDocument()
  })
})

it('explains each target', async () => {
  renderApp('/food/targets')
  expect(await h1('Food targets')).toBeInTheDocument()
  const main = screen.getByRole('main')
  for (const text of ['2,400 kcal', '2,550 kcal', '2,250 kcal', '160 g', '70 g', '30 g']) expect(main).toHaveTextContent(text)
  expect(main).toHaveTextContent('about 1.9 g for each kg of your latest weight')
  expect(within(main).getByRole('link', { name: 'Food' })).toHaveAttribute('href', '/food')
})

it('lists usual meals and opens one', async () => {
  const { user } = renderApp('/food/usuals')
  expect(await h1('Usual meals')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: /Chicken rice bowl/ }))
  expect(await h1('Chicken rice bowl')).toBeInTheDocument()
  expect(screen.getByText('Cooked rice 250 g')).toBeInTheDocument()
  expect(screen.getByText('Last eaten today at 12:30.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Copy' }))
  // A blank, so pasting it cannot record an amount that was not eaten.
  expect(await navigator.clipboard.readText()).toBe('I had __ servings of my usual chicken rice bowl')
})

it('says when a usual meal is not found', async () => {
  renderApp('/food/usuals/nope')
  expect(await h1('Meal not found')).toBeInTheDocument()
})
