import { screen, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const region = (name: string) => within(screen.getByRole('region', { name }))

it('switches between Coach and Plan', async () => {
  const { user } = renderApp('/coach')
  await h1('Coach')
  const tabs = within(screen.getByRole('navigation', { name: 'Coach and plan' }))
  expect(tabs.getByRole('link', { name: 'Coach' })).toHaveAttribute('aria-current', 'page')
  await user.click(tabs.getByRole('link', { name: 'Plan' }))
  expect(await h1('Plan')).toBeInTheDocument()
})

it('leads with the same load figure Today shows, with a gauge in words', async () => {
  const today = renderApp('/today')
  const detail = (await screen.findByText(/of your weekly average/)).textContent!
  const title = screen.getByText(/^Lifting: /).textContent!.replace('Lifting: ', '')
  expect(today.service).toBeDefined()
  document.body.innerHTML = ''
  renderApp('/coach')
  await h1('Coach')
  const main = region('One thing for this week')
  expect(main.getByRole('heading', { level: 3, name: `Lifting is ${title}` })).toBeInTheDocument()
  expect(main.getByText(detail)).toBeInTheDocument()
  expect(main.getByRole('img', { name: /^Training load \d+%/ })).toBeInTheDocument()
  expect(within(main.getByRole('list', { name: 'Load bands' })).getAllByRole('listitem')).toHaveLength(4)
})

it('points to a lift that needs a step back', async () => {
  renderApp('/coach')
  await h1('Coach')
  expect(region('Before your next lifts').getByRole('link', { name: /Back squat: lower the weight to 75 kg/ })).toHaveAttribute('href', '/training/exercises/back-squat')
})

it('drops that card when no lift needs it', async () => {
  renderApp('/coach', { state: 'none' })
  await h1('Coach')
  expect(screen.queryByRole('region', { name: 'Before your next lifts' })).toBeNull()
})

it('recaps last week from the records', async () => {
  renderApp('/coach')
  await h1('Coach')
  const recap = region('Last week')
  expect(recap.getByText('23 – 29 Nov')).toBeInTheDocument()
  expect(recap.getByText('4 of 4')).toBeInTheDocument()
  expect(recap.getByText(/days at 150 g or more/)).toBeInTheDocument()
  expect(recap.getByRole('link', { name: 'See your sessions' })).toHaveAttribute('href', '/training/sessions')
})

it('lists the check-ins as facts, with a question to change them', async () => {
  renderApp('/coach')
  await h1('Coach')
  const checks = region('How your coach checks in')
  expect(checks.getAllByRole('listitem')).toHaveLength(3)
  expect(checks.getAllByText('On')).toHaveLength(3)
  expect(checks.queryByRole('switch')).toBeNull()
  expect(checks.getByText(/\?$/)).toBeInTheDocument()
})

it('says when there is nothing to compare or recap yet', async () => {
  const memory = createMemoryService()
  renderApp('/coach', { service: { ...memory, listSessions: async () => [], listCheckIns: async () => [] } })
  await h1('Coach')
  expect(screen.getByText(/Not enough training to compare yet/)).toBeInTheDocument()
  expect(screen.getByText('No sessions that week.')).toBeInTheDocument()
  expect(screen.getByText('No check-ins set.')).toBeInTheDocument()
})

it('shows a load error', async () => {
  const memory = createMemoryService()
  renderApp('/coach', { service: { ...memory, listSessions: () => Promise.reject(new Error('Offline')) } })
  expect(await screen.findByText(/Could not load. Offline/)).toBeInTheDocument()
})
