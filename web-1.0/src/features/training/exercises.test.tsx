import { screen, waitFor, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

/** The heading shows before the records do, so wait for both. */
const h1 = async () => {
  const heading = await screen.findByRole('heading', { level: 1, name: 'Exercises' })
  await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
  return heading
}
const cards = () => screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/training/exercises/'))

it('lists 25 exercises with the recently trained first', async () => {
  renderApp('/training/exercises')
  await h1()
  expect(cards()).toHaveLength(25)
  // Upper A was the latest lifting day, then the Saturday run.
  expect(cards()[0]).toHaveAttribute('href', '/training/exercises/bench-press')
  expect(cards().at(-1)!.textContent).not.toMatch(/kg/)
})

it('opens an exercise from the list', async () => {
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  const { user } = renderApp('/training/exercises')
  await h1()
  await user.click(screen.getByRole('link', { name: /Back squat/ }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Back squat' })).toBeInTheDocument()
  expect(scroll).toHaveBeenCalled()
})

it('shows history and the next recommendation with its reason', async () => {
  renderApp('/training/exercises/back-squat')
  const next = await screen.findByRole('region', { name: 'Next time' })
  expect(next).toHaveTextContent('3 × 10 at 75 kg')
  expect(next).toHaveTextContent(/Missed twice in a row/)
  expect(screen.getByRole('img', { name: 'Estimated one-rep max' }).querySelectorAll('circle')).toHaveLength(12)
  const panel = within(screen.getByRole('region', { name: 'Exercise details' }))
  expect(panel.getByText('Quads, Glutes')).toBeInTheDocument()
  expect(panel.getByText('2.5 kg')).toBeInTheDocument()
})

it('charts best reps for bodyweight and distance for cardio', async () => {
  renderApp('/training/exercises/pull-up')
  expect(await screen.findByRole('img', { name: 'Best reps' })).toBeInTheDocument()
})

it('has no recommendation without history', async () => {
  renderApp('/training/exercises/leg-curl')
  await screen.findByRole('heading', { level: 2, name: 'Leg curl' })
  expect(screen.getByText('No history yet')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Next time' })).toBeNull()
})

it('has no recommendation for cardio', async () => {
  renderApp('/training/exercises/running')
  expect(await screen.findByRole('img', { name: 'Distance' })).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Next time' })).toBeNull()
})

it('says when an exercise is not found and keeps the list', async () => {
  renderApp('/training/exercises/nope')
  await h1()
  expect(screen.getByText('Exercise not found')).toBeInTheDocument()
  expect(cards()).toHaveLength(25)
})
