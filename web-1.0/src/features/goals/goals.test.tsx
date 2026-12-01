import { screen, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const link = (name: RegExp) => screen.getByRole('link', { name })
const region = (name: string) => within(screen.getByRole('region', { name }))

it('shows each goal with where it stands, in words', async () => {
  renderApp('/goals')
  expect(await h1('Goals')).toBeInTheDocument()
  const fat = link(/Body fat to 16%/)
  for (const text of ['Start21%', 'Now19%', 'Target16%', 'Behind pace', 'Due 28 Feb 2027']) expect(fat).toHaveTextContent(text)
  expect(link(/5 km under 26:00/)).toHaveTextContent('Now27:48')
  expect(link(/Squat 100 kg/)).toHaveTextContent('On pace')
  expect(region('Habits').getByRole('link', { name: /Train 4 times a week/ })).toHaveTextContent('1 of 4 sessions this week')
  expect(region('Benchmarks').getByRole('link', { name: /5 km time/ })).toHaveTextContent('27:48')
})

it('opens a goal with its records and reason', async () => {
  const { user } = renderApp('/goals')
  await h1('Goals')
  await user.click(link(/Body fat to 16%/))
  expect(await h1('Body fat to 16%')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Body fat to 16% so far' }).querySelectorAll('circle')).toHaveLength(3)
  expect(screen.getByText('Get leaner while the lifts keep going up.')).toBeInTheDocument()
  expect(screen.getByRole('main')).toHaveTextContent('About 1% a month')
  expect(within(screen.getByRole('main')).getByRole('link', { name: 'Goals' })).toHaveAttribute('href', '/goals')
})

it('shows a habit week by week', async () => {
  renderApp('/goals/habits/train')
  expect(await h1('Train 4 times a week')).toBeInTheDocument()
  const weeks = region('Last 12 weeks').getAllByRole('listitem')
  expect(weeks).toHaveLength(12)
  expect(weeks[0]).toHaveTextContent('So far')
  expect(weeks[1]).toHaveTextContent('Met')
})

it('shows benchmark results with links to their sessions', async () => {
  renderApp('/goals/benchmarks/run-5k')
  expect(await h1('5 km time')).toBeInTheDocument()
  expect(region('Results').getByRole('link', { name: /28 Nov/ })).toHaveAttribute('href', '/training/sessions/s-2026-11-28')
  expect(region('Results').getByText('Best')).toBeInTheDocument()
})

it.each([
  ['/goals/nope', 'Goal not found'],
  ['/goals/habits/nope', 'Habit not found'],
  ['/goals/benchmarks/nope', 'Benchmark not found'],
])('handles %s', async (path, title) => {
  renderApp(path)
  expect(await h1(title)).toBeInTheDocument()
})

it('links Today’s goal to its page', async () => {
  renderApp('/today')
  expect(await screen.findByRole('link', { name: 'Body fat to 16%' })).toHaveAttribute('href', '/goals/body-fat')
})
