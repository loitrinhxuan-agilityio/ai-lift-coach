import { screen, waitFor, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

/** The heading shows before the records do, so wait for both. */
const h1 = async (name: string) => {
  const heading = await screen.findByRole('heading', { level: 1, name })
  await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
  return heading
}
const main = () => within(screen.getByRole('main'))

it.each([
  ['/training/sessions', 'Sessions'],
  ['/training/progress', 'Progress'],
  ['/training/exercises', 'Exercises'],
  ['/training/sessions/s-2026-11-24', 'Lower A'],
])('puts nothing above the heading of %s', async (path, title) => {
  renderApp(path)
  expect((await h1(title)).previousElementSibling).toBeNull()
})

it('gives the training tabs a phone-sized target', async () => {
  renderApp('/training/sessions')
  await h1('Sessions')
  const tabs = within(screen.getByRole('navigation', { name: 'Training' }))
  expect(tabs.getByRole('link', { name: 'Progress' })).toHaveClass('max-md:min-h-11')
})

it('uses no status wash where there is no status', async () => {
  renderApp('/training/sessions')
  await screen.findByRole('group', { name: 'This week' })
  expect(screen.getByRole('main').querySelector('.bg-tint-good')).toBeNull()
})

it('leads a session with a way back and its date under the name', async () => {
  renderApp('/training/sessions/s-2026-11-24')
  const heading = await h1('Lower A')
  expect(heading.nextElementSibling).toHaveTextContent('Tuesday 24 Nov · 18:00')
  expect(main().getByRole('link', { name: 'Sessions' })).toHaveAttribute('href', '/training/sessions')
  expect(main().getByRole('list', { name: 'Key' })).toHaveTextContent('Also works')
})

it.each([
  ['back-squat', 'bg-tint-warn', 'Down 10 kg'],
  ['leg-press', 'bg-tint-good', 'Up 2.5 kg'],
])('colours the next target of %s by its direction, and says it', async (id, tint, words) => {
  renderApp(`/training/exercises/${id}`)
  const next = await screen.findByRole('region', { name: 'Next time' })
  expect(next).toHaveClass(tint)
  expect(next).toHaveTextContent(words)
})

it('names an exercise before saying what kind it is', async () => {
  renderApp('/training/exercises/back-squat')
  const panel = within(await screen.findByRole('region', { name: 'Exercise details' }))
  const name = panel.getByRole('heading', { level: 2, name: 'Back squat' })
  expect(name.previousElementSibling).toBeNull()
  expect(name.nextElementSibling).toHaveTextContent('Barbell · also called squat')
})
