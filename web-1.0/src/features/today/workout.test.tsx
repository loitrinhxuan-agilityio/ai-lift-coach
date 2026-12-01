import { screen, waitFor, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import type { LiftService } from '../../data/service'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const setsLogged = async (service: LiftService) =>
  (await service.getSession('s-2026-12-01'))!.exercises[0].sets.length

describe('before', () => {
  it('shows each target with its reason and what is recovering', async () => {
    renderApp('/today/before')
    expect(await h1('Lower A')).toBeInTheDocument()
    expect(screen.getByText('3 × 10 at 75 kg')).toBeInTheDocument()
    expect(screen.getByText(/Missed twice in a row/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Still recovering' }).querySelector('[data-muscle="chest"]')).toHaveAttribute('data-level', 'main')
    expect(screen.getByRole('link', { name: /Upper A/ })).toHaveAttribute('href', '/training/sessions/s-2026-11-30')
  })

  it('has empty states when there is nothing to start', async () => {
    renderApp('/today/before', { state: 'none' })
    expect(await h1('Nothing planned')).toBeInTheDocument()
  })

  it('points to the summary once the workout is done', async () => {
    renderApp('/today/before', { state: 'after' })
    expect(await h1("Today's workout is done")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the summary' })).toHaveAttribute('href', '/today/after/s-2026-12-01')
  })

  it('points to the running workout', async () => {
    renderApp('/today/before', { state: 'during' })
    expect(await h1('Workout in progress')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/today/during')
  })
})

describe('during', () => {
  it('runs from start to a short set', async () => {
    const { service, user } = renderApp('/today/before')
    await user.click(await screen.findByRole('button', { name: 'Start workout' }))
    expect(await h1('Back squat')).toBeInTheDocument()
    expect(screen.getByText(/set 1 of 3/)).toBeInTheDocument()
    expect(screen.getByText('10 reps at 75 kg')).toBeInTheDocument()
    expect(screen.getByText(/Each side: 25 \+ 2\.5 kg/)).toBeInTheDocument()
    expect(screen.getByText(/Last time: 10, 9, 8 at 85 kg/)).toBeInTheDocument()
    expect(screen.queryByText(/Fewer reps than planned/)).toBeNull()

    await user.click(button('Fewer reps'))
    await user.click(screen.getByRole('radio', { name: /Hard/ }))
    await user.click(button('Done: 9 reps'))
    expect(await screen.findByText(/set 2 of 3/)).toBeInTheDocument()
    expect(screen.getByText(/Fewer reps than planned/)).toBeInTheDocument()
    expect((await service.getSession('s-2026-12-01'))!.exercises[0].sets[0]).toEqual({ reps: 9, weight: 75, effort: 'hard' })
    expect(button('Done: 10 reps')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Hard/ })).not.toBeChecked()
  })

  it('keeps the rep counter between 0 and 100', async () => {
    const { user } = renderApp('/today/during', { state: 'during' })
    await h1('Back squat')
    for (let i = 0; i < 12; i++) await user.click(button('Fewer reps'))
    expect(button('Done: 0 reps')).toBeInTheDocument()
  })

  it('logs one set on a double click', async () => {
    const { service, user } = renderApp('/today/during', { state: 'during' })
    await h1('Back squat')
    await user.dblClick(button(/^Done/))
    await waitFor(async () => expect(await setsLogged(service)).toBe(3))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect((await service.getSession('s-2026-12-01'))!.exercises[1].sets).toHaveLength(0)
  })

  it('ignores more clicks while a set is still saving', async () => {
    const memory = createMemoryService({ state: 'during' })
    let calls = 0
    const slow: LiftService = {
      ...memory,
      logSet: async (input) => {
        calls++
        await new Promise((resolve) => setTimeout(resolve, 20))
        return memory.logSet(input)
      },
    }
    const { user } = renderApp('/today/during', { service: slow })
    await h1('Back squat')
    await user.click(button(/^Done/))
    await user.click(button(/^Done/))
    expect(await h1('Romanian deadlift')).toBeInTheDocument()
    expect(calls).toBe(1)
  })

  it('shows a service error', async () => {
    const memory = createMemoryService({ state: 'during' })
    const broken: LiftService = { ...memory, logSet: async () => { throw new Error('Not saved') } }
    const { user } = renderApp('/today/during', { service: broken })
    await h1('Back squat')
    await user.click(button(/^Done/))
    expect(await screen.findByRole('alert')).toHaveTextContent('Not saved')
    expect(button(/^Done/)).toBeEnabled()
  })

  it('goes to the summary after the last set', async () => {
    const { user } = renderApp('/today/during', { state: 'during' })
    await h1('Back squat')
    for (let i = 0; i < 10; i++) await user.click(await screen.findByRole('button', { name: /^Done/ }))
    expect(await h1('Lower A, done')).toBeInTheDocument()
    expect(screen.getByText('12 of 12 target sets hit')).toBeInTheDocument()
  })

  it('goes back to Before when ended with no sets', async () => {
    const { user } = renderApp('/today/before')
    await user.click(await screen.findByRole('button', { name: 'Start workout' }))
    await user.click(await screen.findByRole('button', { name: 'End workout' }))
    expect(await h1('Lower A')).toBeInTheDocument()
  })

  it('has an empty state', async () => {
    renderApp('/today/during')
    expect(await h1('No workout open')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Before' })).toHaveAttribute('href', '/today/before')
  })
})

describe('after', () => {
  it('ends early and confirms the summary', async () => {
    const { user } = renderApp('/today/during', { state: 'during' })
    await user.click(await screen.findByRole('button', { name: 'End workout' }))
    await user.click(button('End now'))
    expect(await h1('Lower A, done')).toBeInTheDocument()
    expect(screen.getByText('2 of 12 target sets hit')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Next workout' })).getByText(/Upper B/)).toBeInTheDocument()
    await user.click(button('Confirm summary'))
    expect(await screen.findByRole('button', { name: 'Confirmed' })).toBeDisabled()
  })

  it.each(['/today/after/nope', '/today/after/s-2026-12-01'])('says %s was not found', async (path) => {
    // The second address is a workout that is still open.
    renderApp(path, { state: 'during' })
    expect(await h1('Workout not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Today' })).toHaveAttribute('href', '/today')
  })
})

it('keeps Done disabled until the next set is on screen', async () => {
  const memory = createMemoryService({ state: 'during' })
  let slow = false
  const service: LiftService = {
    ...memory,
    listSessions: async () => {
      if (slow) await new Promise((resolve) => setTimeout(resolve, 150))
      return memory.listSessions()
    },
  }
  const { user } = renderApp('/today/during', { service })
  await h1('Back squat')
  slow = true
  await user.click(button(/^Done/))
  await new Promise((resolve) => setTimeout(resolve, 30))
  expect(button(/^Done/)).toBeDisabled()
  await user.click(button(/^Done/))
  expect(await h1('Romanian deadlift')).toBeInTheDocument()
  expect((await memory.getSession('s-2026-12-01'))!.exercises[1].sets).toHaveLength(0)
  expect(button(/^Done/)).toBeEnabled()
})

it('credits effort tapped here to you, not to the agent', async () => {
  const { user } = renderApp('/today/during', { state: 'during' })
  await h1('Back squat')
  await user.click(screen.getByRole('radio', { name: /Hard/ }))
  await user.click(button(/^Done/))
  await screen.findByRole('heading', { level: 1, name: 'Romanian deadlift' })
  await user.click(button('End workout'))
  await user.click(button('End now'))
  await h1('Lower A, done')
  expect(screen.getAllByText('from you')).toHaveLength(2)
  expect(screen.queryByText('from Claude')).toBeNull()
})

it('enables Done again when the same set comes back', async () => {
  const { user } = renderApp('/today/during', { state: 'during' })
  await h1('Back squat')
  await user.click(button(/^Done/))
  await h1('Romanian deadlift')
  await user.click(within(screen.getByRole('group', { name: 'Demo' })).getByRole('button', { name: 'During' }))
  await h1('Back squat')
  expect(button(/^Done/)).toBeEnabled()
})

describe('workout screens match Today', () => {
  const main = () => within(screen.getByRole('main'))
  /** The line under the page heading. */
  const meta = () => screen.getByRole('heading', { level: 1 }).nextElementSibling

  it.each([
    ['/today/before', 'before', 'Lower A'],
    ['/today/during', 'during', 'Back squat'],
    ['/today/after/s-2026-12-01', 'after', 'Lower A, done'],
  ] as const)('heads %s with its name, details under it and a way back', async (path, state, title) => {
    renderApp(path, { state })
    const heading = await h1(title)
    expect(heading.previousElementSibling).toBeNull()
    expect(meta()).not.toBeNull()
    expect(main().getByRole('link', { name: 'Today' })).toHaveAttribute('href', '/today')
  })

  it('shows each planned change beside its weight', async () => {
    renderApp('/today/before')
    await h1('Lower A')
    expect(meta()).toHaveTextContent('Tuesday 1 Dec · about 55 min · 4 lifts')
    expect(screen.getByText('Down 10 kg')).toBeInTheDocument()
    expect(screen.getAllByText('Up 2.5 kg')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Back squat' })).toHaveAttribute('href', '/training/exercises/back-squat')
  })

  it('says which muscles are still recovering, not by colour alone', async () => {
    renderApp('/today/before')
    await h1('Lower A')
    expect(screen.getByText(/Main muscles trained since 29 Nov: .*Chest/)).toBeInTheDocument()
  })

  it.each([
    ['/today/before', 'before', 'What should I lift today, and why?'],
    ['/today/during', 'during', 'Back squat 75 kg, set 3: I did __ reps'],
  ] as const)('can copy the Claude phrase on %s', async (path, state, phrase) => {
    const { user } = renderApp(path, { state })
    await user.click(await screen.findByRole('button', { name: 'Copy' }))
    expect(await navigator.clipboard.readText()).toBe(phrase)
  })

  it('shows progress through the whole workout', async () => {
    renderApp('/today/during', { state: 'during' })
    await h1('Back squat')
    expect(screen.getByRole('img', { name: '2 of 12 sets done' })).toBeInTheDocument()
    expect(meta()).toHaveTextContent('Exercise 1 of 4 · set 3 of 3')
  })

  it('asks before ending with sets left, and can keep going', async () => {
    const { service, user } = renderApp('/today/during', { state: 'during' })
    await h1('Back squat')
    await user.click(button('End workout'))
    expect(screen.getByText('End with 2 of 12 sets logged? You can’t reopen it.')).toBeInTheDocument()
    expect(button('Keep going')).toHaveFocus()
    await user.click(button('Keep going'))
    expect(button('End workout')).toBeInTheDocument()
    expect((await service.getDay()).state).toBe('during')
  })

  it('says that ending with no sets discards the workout', async () => {
    const { user } = renderApp('/today/before')
    await user.click(await screen.findByRole('button', { name: 'Start workout' }))
    await screen.findByRole('button', { name: 'End workout' })
    expect(screen.getByText('Nothing logged yet, so ending discards this workout.')).toBeInTheDocument()
  })

  it('keeps what was lifted on the summary', async () => {
    renderApp('/today/after/s-2026-12-01', { state: 'after' })
    await h1('Lower A, done')
    const lifts = within(screen.getByRole('list', { name: 'What you lifted' }))
    expect(lifts.getAllByRole('listitem')).toHaveLength(4)
    expect(lifts.getByText('10, 10, 10 reps at 75 kg')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Sets by muscle' })).toBeInTheDocument()
    expect(screen.getByText('Confirm once the numbers match what you did.')).toBeInTheDocument()
  })

  it('shows a run on its summary', async () => {
    renderApp('/today/after/s-2026-11-28')
    await h1('Easy run, done')
    expect(screen.getByText('5 km · 27:48 · 5:34 /km')).toBeInTheDocument()
  })
})

// A second display class would fight the link's own and leave its words at the left.
it.each([
  ['/today', 'before', 'See the full plan'],
  ['/today/after/s-2026-12-01', 'after', 'See the session'],
] as const)('centres the quiet link on %s across its card', async (path, state, name) => {
  renderApp(path, { state })
  const link = await screen.findByRole('link', { name })
  expect(link).toHaveClass('inline-flex', 'justify-center', 'w-full')
  expect(link).not.toHaveClass('flex')
})
