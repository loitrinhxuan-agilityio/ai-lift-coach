import { screen, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import { renderApp } from '../../test/render'

const h1 = () => screen.findByRole('heading', { level: 1, name: 'What changed' })
const group = (name: string) => within(screen.getByRole('group', { name }))
const items = () => screen.queryAllByRole('listitem').filter((li) => li.hasAttribute('data-change'))
const item = (text: string) => within(items().find((li) => li.textContent!.includes(text))!)

it('lists changes by day, newest first', async () => {
  renderApp('/activity')
  await h1()
  expect(screen.getAllByRole('heading', { level: 2 })[0]).toHaveTextContent('Tuesday 1 Dec')
  expect(items()[0]).toHaveTextContent('12:30')
  expect(items()[0]).toHaveTextContent('Logged a meal: Chicken rice bowl')
  expect(items()[0]).toHaveTextContent('Claude')
})

it('filters by who and by what', async () => {
  const { user } = renderApp('/activity')
  await h1()
  const all = items().length
  await user.click(group('What').getByRole('button', { name: 'Food' }))
  expect(items().length).toBeLessThan(all)
  expect(items().every((li) => /meal|food/i.test(li.textContent!))).toBe(true)
  await user.click(group('Who').getByRole('button', { name: 'You' }))
  expect(items()).toHaveLength(0)
  expect(screen.getByText('No changes match')).toBeInTheDocument()
  await user.click(group('What').getByRole('button', { name: 'All' }))
  expect(items().every((li) => li.textContent!.includes('You'))).toBe(true)
})

it('shows and hides details, and opens the record', async () => {
  const { user } = renderApp('/activity')
  await h1()
  const toggle = item('Logged Upper A').getByRole('button', { name: 'Details of Logged Upper A' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByText('Bench press: 10, 9, 8 reps at 70 kg')).toBeNull()
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(toggle).toHaveAccessibleName('Hide details of Logged Upper A')
  expect(screen.getByText('Bench press: 10, 9, 8 reps at 70 kg')).toBeInTheDocument()
  expect(item('Logged Upper A').getByRole('link', { name: 'Open Logged Upper A' })).toHaveAttribute('href', '/training/sessions/s-2026-11-30')
})

it('asks before undoing, then updates the store and says so', async () => {
  const { service, user } = renderApp('/activity')
  await h1()
  const undo = () => item('Logged a meal: Chicken rice bowl').getByRole('button', { name: 'Undo Logged a meal: Chicken rice bowl' })
  const count = (await service.listMeals()).length
  await user.click(undo())
  expect(screen.getByText(/Removes this meal from 1 Dec/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Keep it' }))
  expect(await service.listMeals()).toHaveLength(count)
  expect(undo()).toHaveFocus()
  await user.click(undo())
  await user.click(screen.getByRole('button', { name: 'Undo it' }))
  expect(await screen.findByText('Undone')).toBeInTheDocument()
  expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Undone: Logged a meal: Chicken rice bowl')
  expect(await service.listMeals()).toHaveLength(count - 1)
  expect(item('Logged a meal: Chicken rice bowl').queryByRole('button', { name: /^Undo/ })).toBeNull()
})

it('offers no undo for older changes and says why', async () => {
  renderApp('/activity')
  await h1()
  expect(screen.getByRole('heading', { level: 2, name: /Monday 7 Sep.*too old to undo/ })).toBeInTheDocument()
  expect(item('Started the program').queryByRole('button', { name: /^Undo/ })).toBeNull()
  expect(item('Started the program').getByRole('link', { name: /^Open/ })).toHaveAttribute('href', '/plan/program')
})

it('says why an undo failed', async () => {
  const memory = createMemoryService()
  const { user } = renderApp('/activity', { service: { ...memory, undoChange: () => Promise.reject(new Error('It has changed since.')) } })
  await h1()
  await user.click(screen.getByRole('button', { name: 'Undo Logged Upper A' }))
  await user.click(screen.getByRole('button', { name: 'Undo it' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('It has changed since.')
  expect(screen.getByRole('button', { name: 'Undo Logged Upper A' })).toHaveFocus()
})

it('says when nothing has changed', async () => {
  const memory = createMemoryService()
  renderApp('/activity', { service: { ...memory, listChanges: async () => [] } })
  await h1()
  expect(screen.getByText('Nothing has changed yet')).toBeInTheDocument()
  expect(screen.queryByRole('group', { name: 'Who' })).toBeNull()
})
