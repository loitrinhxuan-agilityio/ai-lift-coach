import { screen, waitFor, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import { renderApp } from '../../test/render'

/** The heading shows before the records do, so wait for both. */
const h1 = async (name: string) => {
  const heading = await screen.findByRole('heading', { level: 1, name })
  await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
  return heading
}
const region = (name: string) => within(screen.getByRole('region', { name }))
const main = () => within(screen.getByRole('main'))

describe('the plan', () => {
  it('gathers focus, training week, goals and food from the records', async () => {
    renderApp('/plan')
    await h1('Plan')
    expect(region('Focus').getByText('Lose fat, build muscle')).toBeInTheDocument()
    const training = region('Training')
    expect(training.getByText('4 days a week')).toBeInTheDocument()
    expect(training.getByText('3 lifting days · 1 run · 30 to 60 min')).toBeInTheDocument()
    expect(training.getByRole('link', { name: /Upper \/ Lower Base/ })).toHaveAttribute('href', '/plan/program')
    expect(training.getByText(/Week 13 of 16 · Build phase/)).toBeInTheDocument()
    expect(training.getByRole('link', { name: /1 of 4 sessions/ })).toHaveAttribute('href', '/plan/week/13')
    expect(region('Goals').getByRole('link', { name: /Squat 100 kg/ })).toHaveAttribute('href', '/goals/back-squat')
    expect(screen.getByRole('link', { name: /Food targets/ })).toHaveTextContent('2,400 kcal')
    expect(screen.getByRole('link', { name: /Food targets/ })).toHaveTextContent('160 g protein')
    expect(screen.getByRole('link', { name: /Food targets/ })).toHaveTextContent('2,550')
    expect(screen.getByRole('link', { name: /Training zones/ })).toHaveAttribute('href', '/plan/zones')
  })

  it('shows this week day by day, in words', async () => {
    renderApp('/plan')
    await h1('Plan')
    const days = within(screen.getByRole('list', { name: 'This week by day' })).getAllByRole('listitem')
    expect(days).toHaveLength(7)
    expect(days[0]).toHaveTextContent('Monday: Upper A, done, changed')
    expect(days[1]).toHaveTextContent('Tuesday, today: Lower A, planned')
    expect(days[2]).toHaveTextContent('Wednesday: rest')
    const key = within(region('Training').getByRole('list', { name: 'Key' }))
    expect(key.getByText('Done, changed')).toBeInTheDocument()
    expect(key.queryByText('Missed')).toBeNull()
  })

  it('agrees with Sessions on this week while a workout runs', async () => {
    renderApp('/plan', { state: 'during' })
    await h1('Plan')
    expect(region('Training').getByRole('link', { name: /2 of 4 sessions/ })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'This week by day' })).toHaveTextContent('Lower A, in progress')
  })

  it('says when there are no goals', async () => {
    const memory = createMemoryService()
    renderApp('/plan', { service: { ...memory, listGoals: async () => [] } })
    await h1('Plan')
    expect(region('Goals').getByText('No goals set.')).toBeInTheDocument()
  })

  it('says when there is no training week', async () => {
    const memory = createMemoryService()
    renderApp('/plan', { service: { ...memory, getTrainingPlan: async () => ({ days: [], phases: [] }) } })
    await h1('Plan')
    expect(region('Training').getByText('No training week set yet.')).toBeInTheDocument()
  })
})

describe('the program', () => {
  it('shows where it stands, its phases and every week', async () => {
    renderApp('/plan/program')
    await h1('Upper / Lower Base')
    expect(screen.getByText('Week 13 of 16 · Build phase · 7 Sep – 27 Dec')).toBeInTheDocument()
    expect(region('Phases').getAllByRole('listitem')).toHaveLength(3)
    expect(region('Phases').getByText(/Under way: week 7 of 8/)).toBeInTheDocument()
    const weeks = region('Weeks').getAllByRole('link')
    expect(weeks).toHaveLength(16)
    expect(weeks[12]).toHaveAttribute('href', '/plan/week/13')
    expect(weeks[12]).toHaveAccessibleName(/Week 13, this week/)
    expect(weeks[12]).toHaveAccessibleName(/Mon done, changed/)
    expect(region('Weeks').getByText('49 of 49 planned days trained before today.')).toBeInTheDocument()
    expect(region('Goals').getAllByRole('link')).toHaveLength(3)
    expect(region('Programs').getByText(/No earlier programs/)).toBeInTheDocument()
  })

  it('names each mark in a key', async () => {
    renderApp('/plan/program')
    await h1('Upper / Lower Base')
    const key = within(screen.getByRole('list', { name: 'Key' }))
    for (const name of ['Done as planned', 'Done, changed', 'In progress', 'Missed', 'Planned', 'Rest']) {
      expect(key.getByText(name)).toBeInTheDocument()
    }
  })

  it('is reached from Today', async () => {
    const { user } = renderApp('/today')
    await user.click(await screen.findByRole('link', { name: 'Upper / Lower Base' }))
    expect(await h1('Upper / Lower Base')).toBeInTheDocument()
  })
})

describe('one week', () => {
  const rows = () => within(screen.getByRole('list', { name: 'Days' })).getAllByRole('listitem')

  it('lists each day with its plan, state and session', async () => {
    renderApp('/plan/week/13')
    await h1('Week 13')
    expect(screen.getByText('30 Nov – 6 Dec · Build phase · 1 of 4 sessions')).toBeInTheDocument()
    expect(rows()).toHaveLength(7)
    expect(rows()[0]).toHaveTextContent('Done, changed')
    expect(within(rows()[0]).getByRole('link', { name: /Upper A/ })).toHaveAttribute('href', '/training/sessions/s-2026-11-30')
    expect(rows()[0]).toHaveTextContent('10 of 12 target sets hit.')
    expect(within(rows()[1]).getByRole('link', { name: 'Today’s targets' })).toHaveAttribute('href', '/today/before')
    expect(rows()[3]).toHaveTextContent('Overhead press, Pull-up')
    expect(rows()[6]).toHaveTextContent('Rest')
  })

  it('links a running workout to the During screen', async () => {
    renderApp('/plan/week/13', { state: 'during' })
    await h1('Week 13')
    expect(rows()[1]).toHaveTextContent('In progress')
    expect(within(rows()[1]).getByRole('link', { name: 'Continue today’s workout' })).toHaveAttribute('href', '/today/during')
    expect(within(rows()[1]).queryByRole('link', { name: 'Today’s targets' })).toBeNull()
  })

  it('plans nothing today when the day has no plan', async () => {
    renderApp('/plan/week/13', { state: 'none' })
    await h1('Week 13')
    expect(rows()[1]).toHaveTextContent('Rest')
  })

  it('names the plan when something else was done', async () => {
    const memory = createMemoryService()
    const sessions = async () => (await memory.listSessions()).map((s) => (s.id === 's-2026-11-28' ? { ...s, id: 'moved', date: '2026-11-25' } : s))
    renderApp('/plan/week/12', { service: { ...memory, listSessions: sessions } })
    await h1('Week 12')
    expect(rows()[2]).toHaveTextContent('Not what was planned for this day.')
    expect(rows()[5]).toHaveTextContent('Missed')
  })

  it('moves to the weeks beside it', async () => {
    const { user } = renderApp('/plan/week/13')
    await h1('Week 13')
    await user.click(screen.getByRole('link', { name: 'Week 12' }))
    expect(await h1('Week 12')).toBeInTheDocument()
    expect(screen.getByText(/4 of 4 sessions/)).toBeInTheDocument()
  })

  it('has no week before the first or after the last', async () => {
    renderApp('/plan/week/1')
    await h1('Week 1')
    expect(within(screen.getByRole('navigation', { name: 'Other weeks' })).getAllByRole('link')).toHaveLength(1)
  })

  it.each(['0', '17', 'abc', '1.5', '013'])('says when there is no week %s', async (id) => {
    renderApp(`/plan/week/${id}`)
    expect(await h1('Week not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the program' })).toHaveAttribute('href', '/plan/program')
  })
})

describe('setup', () => {
  it.each([
    ['focus', 'Focus', /Lose fat, build muscle/],
    ['time', 'Days and time', /Upper A/],
    ['program', 'Program', /Upper \/ Lower Base/],
    ['aches', 'Aches and limits', /Left knee/],
  ])('shows what is set for %s and a question to ask', async (step, title, fact) => {
    renderApp(`/plan/setup/${step}`)
    await h1(title)
    expect(region('Set now').getByText(fact)).toBeInTheDocument()
    expect(main().getByText('Tell Claude:').parentElement).toHaveTextContent(/\?$/)
  })

  it('walks through the steps', async () => {
    const { user } = renderApp('/plan/setup')
    await h1('Focus')
    await user.click(screen.getByRole('link', { name: 'Next: Days and time' }))
    expect(await h1('Days and time')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back: Focus' })).toHaveAttribute('href', '/plan/setup/focus')
  })

  it('ends back at the plan', async () => {
    renderApp('/plan/setup/aches')
    await h1('Aches and limits')
    expect(screen.getByRole('link', { name: 'Back to your plan' })).toHaveAttribute('href', '/plan')
  })

  it('says when there are no aches', async () => {
    const memory = createMemoryService()
    renderApp('/plan/setup/aches', { service: { ...memory, listAches: async () => [] } })
    await h1('Aches and limits')
    expect(screen.getByText('No aches recorded.')).toBeInTheDocument()
  })

  it('says when a step is unknown', async () => {
    renderApp('/plan/setup/nope')
    expect(await h1('Step not found')).toBeInTheDocument()
  })
})

describe('zones', () => {
  it('shows that no test has set any zone', async () => {
    renderApp('/plan/zones')
    await h1('Training zones')
    for (const name of ['Run', 'Ride', 'Swim']) expect(region(name).getByText('No test yet')).toBeInTheDocument()
    expect(region('Run').getByText(/27:48 on 28 Nov, from an easy run/)).toBeInTheDocument()
    expect(region('Ride').getByText(/No rides logged/)).toBeInTheDocument()
    expect(screen.queryByText(/bpm/)).toBeNull()
  })

  it('leaves out the easy-run time when there is none', async () => {
    const memory = createMemoryService()
    renderApp('/plan/zones', { service: { ...memory, listSessions: async () => [] } })
    await h1('Training zones')
    expect(region('Run').getByText(/No 5 km runs logged/)).toBeInTheDocument()
  })
})
