import { screen, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

const open = async () => {
  const app = renderApp('/training/progress')
  await screen.findByRole('group', { name: 'Totals' })
  return app
}
const choose = (group: string, name: string) => within(screen.getByRole('group', { name: group })).getByRole('button', { name })
const circles = (name: string) => screen.getByRole('img', { name }).querySelectorAll('circle')

it('totals everything since the start', async () => {
  await open()
  const totals = screen.getByRole('group', { name: 'Totals' })
  expect(totals).toHaveTextContent(/Workouts\s*49/)
  expect(totals).toHaveTextContent(/Distance\s*60 km/)
  expect(totals).toHaveTextContent(/Weeks trained\s*13 of 13/)
})

it('shows the goal trends', async () => {
  await open()
  expect(circles('Weight')).toHaveLength(13)
  expect(circles('Body fat')).toHaveLength(3)
})

it('shows one square per week of the year', async () => {
  await open()
  const weeks = within(screen.getByRole('list', { name: 'Your year' })).getAllByRole('listitem')
  expect(weeks).toHaveLength(52)
  expect(screen.getByText(/Longest streak: 13 weeks/)).toBeInTheDocument()
})

it('filters activity charts and muscles by period', async () => {
  const { user } = await open()
  expect(circles('Back squat progress')).toHaveLength(12)
  await user.click(choose('Period', '4 weeks'))
  // 4 – 30 Nov holds the Tuesdays of 10, 17 and 24 Nov.
  expect(circles('Back squat progress')).toHaveLength(3)
  const muscles = screen.getByRole('region', { name: 'Muscles trained' })
  const recent = muscles.textContent
  await user.click(choose('Activity', 'Runs'))
  expect(circles('Run pace')).toHaveLength(4)
  await user.click(choose('Period', '12 weeks'))
  expect(circles('Run pace')).toHaveLength(12)
  expect(muscles.textContent).not.toBe(recent)
  await user.click(choose('Period', 'All'))
  expect(circles('Run pace')).toHaveLength(12)
})

it('lists best lifts and the fastest run', async () => {
  await open()
  const bests = within(screen.getByRole('region', { name: 'Bests' }))
  expect(bests.getByRole('link', { name: 'Back squat' })).toHaveAttribute('href', '/training/exercises/back-squat')
  expect(bests.getByText(/5:34 \/km/)).toBeInTheDocument()
})

it('counts bodyweight lifts among bests and improvements', async () => {
  await open()
  expect(screen.getByRole('group', { name: 'Totals' })).toHaveTextContent(/Lifts improved\s*12/)
  const bests = screen.getByRole('region', { name: 'Bests' })
  expect(within(bests).getByRole('link', { name: 'Pull-up' }).closest('li')).toHaveTextContent('21 reps')
})

it('writes run pace the same way in the chart and the list', async () => {
  const { user } = await open()
  await user.click(choose('Activity', 'Runs'))
  expect(screen.getByText('5:34 – 6:00 /km')).toBeInTheDocument()
  expect(screen.getByText(/latest 5:34 \/km/)).toBeInTheDocument()
})
