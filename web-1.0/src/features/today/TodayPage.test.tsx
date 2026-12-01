import { act, screen, waitFor, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import type { LiftService } from '../../data/service'
import { sessionsInRange, totalVolumeKg, trainingLoad } from '../../domain/calc'
import { renderApp } from '../../test/render'

const card = (name: RegExp) => screen.getByRole('link', { name })
const greeting = () => screen.findByRole('heading', { level: 1, name: /Sam/ })

it('shows the day with figures calculated from records', async () => {
  const { service } = renderApp('/today')
  expect(await greeting()).toBeInTheDocument()
  expect(card(/Sessions this week/)).toHaveTextContent('1 of 4')
  const week = sessionsInRange(await service.listSessions(), '2026-11-30', '2026-12-06')
  expect(card(/Volume/)).toHaveTextContent(`${totalVolumeKg(week).toLocaleString('en-US')} kg`)
  expect(card(/Strength/)).toHaveTextContent('85 kg × 10')
  expect(card(/Strength/)).toHaveTextContent('back squat')
  expect(card(/Strength/)).toHaveTextContent('Heaviest set, 24 Nov')
  expect(card(/Streak/)).toHaveTextContent('13 weeks in a row')
  expect(card(/Time trained/)).toHaveTextContent('55 min')
  expect(card(/Time trained/)).toHaveTextContent('of a 4 h weekly goal')
  expect(card(/See the full plan/)).toHaveAttribute('href', '/today/before')
  expect(screen.queryByText('Your training at a glance.')).toBeNull()
})

it('links each card to its screen', async () => {
  renderApp('/today')
  await greeting()
  const links: [RegExp, string][] = [
    [/Sessions this week/, '/training/sessions'], [/Volume/, '/training/progress'],
    [/Strength/, '/training/exercises/back-squat'], [/New bests/, '/training/progress'],
    [/Streak/, '/training/progress'], [/Time trained/, '/training/sessions'],
  ]
  for (const [name, href] of links) expect(card(name)).toHaveAttribute('href', href)
})

const main = () => within(screen.getByRole('main'))

it('gives the lower weight with its reason and links to the exercise', async () => {
  renderApp('/today')
  await greeting()
  const advice = screen.getByRole('link', { name: /Back squat: lower the weight to 75 kg/ })
  expect(advice).toHaveAttribute('href', '/training/exercises/back-squat')
  expect(advice).toHaveTextContent('Missed twice in a row')
  expect(advice.querySelector('.lucide-trending-down')).not.toBeNull()
})

it('compares complete days of lifting in plain words, without a link or a false arrow', async () => {
  const { service } = renderApp('/today')
  await greeting()
  // Today's workout is not done, so the 7 days end yesterday.
  const percent = Math.round(trainingLoad(await service.listSessions(), '2026-11-30')!.ratio * 100)
  const row = main().getByText(/7 days to 30 Nov/).closest('li')!
  expect(row).toHaveTextContent(`${percent}% of your weekly average`)
  expect(row).toHaveTextContent('about usual')
  expect(row).toHaveTextContent('Runs are not counted')
  expect(within(row).queryByRole('link')).toBeNull()
  expect(row.querySelector('.lucide-trending-down')).toBeNull()
})

it('includes today in the comparison once the workout is finished', async () => {
  renderApp('/today', { state: 'after' })
  await greeting()
  expect(main().getByText(/7 days to 1 Dec/)).toBeInTheDocument()
})

it('dates a single weigh-in instead of calling it an average', async () => {
  renderApp('/today')
  await greeting()
  expect(main().getByText(/Weight 82\.2 kg on 30 Nov/)).toBeInTheDocument()
  expect(main().queryByText(/7-day average/)).toBeNull()
  expect(main().getByText(/Now 19% on 30 Nov, started at 21%/)).toBeInTheDocument()
})

it('shows an average when there are at least three readings in the week', async () => {
  const memory = createMemoryService()
  const readings = [80, 81, 82].map((weightKg, i) => ({ date: `2026-11-${28 + i}`, weightKg, source: 'Claude' }))
  renderApp('/today', { service: { ...memory, listBodyReadings: async () => readings } })
  await greeting()
  expect(main().getByText(/Weight, 7-day average: 81 kg/)).toBeInTheDocument()
})

it('reads correctly with one session or none', async () => {
  const memory = createMemoryService()
  const one: LiftService = { ...memory, listSessions: async () => (await memory.listSessions()).slice(0, 1) }
  renderApp('/today', { service: one })
  await greeting()
  expect(card(/Streak/)).toHaveTextContent(/1 week(?!s)/)
  expect(card(/Streak/)).toHaveTextContent(/Longest 1 week(?!s)/)
  expect(card(/Strength/)).toHaveTextContent('None yet')
})

it('never links to a screen that is not built', async () => {
  renderApp('/today')
  await greeting()
  const targets = main().getAllByRole('link').map((link) => link.getAttribute('href')!)
  for (const href of new Set(targets)) {
    document.body.innerHTML = ''
    renderApp(href)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('heading', { name: 'Page not found' }), href).toBeNull()
    expect(screen.queryByText(/not built yet/), href).toBeNull()
  }
})

it('says the running workout is not in the time yet', async () => {
  renderApp('/today', { state: 'during' })
  await greeting()
  expect(card(/Time trained/)).toHaveTextContent('workout in progress not included')
})

it('turns the muscle figure', async () => {
  const { user } = renderApp('/today')
  await greeting()
  const figure = () => screen.getByRole('img', { name: /trained this week/i })
  expect(figure().querySelector('[data-muscle="chest"]')).toHaveAttribute('data-level', 'main')
  await user.click(within(screen.getByRole('group', { name: 'Side' })).getByRole('button', { name: 'Back' }))
  expect(figure().querySelector('[data-muscle="lats"]')).toHaveAttribute('data-level', 'main')
  expect(figure().querySelector('[data-muscle="chest"]')).toBeNull()
})

it('says when nothing is planned', async () => {
  renderApp('/today', { state: 'none' })
  await greeting()
  // The demo switch has a button with the same words, so look in the page itself.
  expect(within(screen.getByRole('main')).getByText('Nothing planned')).toBeInTheDocument()
})

it('follows a workout that starts and ends', async () => {
  const { service } = renderApp('/today')
  await greeting()
  await act(() => service.startSession())
  expect(await screen.findByRole('link', { name: /Continue your workout/ })).toHaveAttribute('href', '/today/during')
  const volume = card(/Volume/).textContent
  await act(() => service.logSet({ reps: 10 }))
  await waitFor(() => expect(card(/Volume/).textContent).not.toBe(volume))
  await act(() => service.finishSession())
  expect(await screen.findByRole('link', { name: /Review today’s workout/ })).toHaveAttribute('href', '/today/after/s-2026-12-01')
})

const workout = () => within(screen.getByRole('region', { name: 'Today’s workout' }))
const row = (name: string) => workout().getByText(name).closest('li')!

describe('workout card', () => {
  it('shows each lift with its next weight, direction and reason', async () => {
    renderApp('/today')
    await greeting()
    expect(workout().getByRole('heading', { level: 2 })).toHaveTextContent('Lower A')
    expect(workout().getAllByRole('listitem')).toHaveLength(4)
    expect(row('Back squat')).toHaveTextContent('3 × 10 at 75 kg')
    expect(row('Back squat')).toHaveTextContent('Down 10 kg')
    expect(row('Back squat')).toHaveTextContent('Missed twice in a row: 10, 9, 8 reps at 85 kg on 17 Nov and 24 Nov. Down 10 kg to 75 kg.')
    expect(row('Romanian deadlift')).toHaveTextContent('Up 2.5 kg')
    expect(workout().queryByText('Lower')).toBeNull()
    expect(row('Romanian deadlift')).toHaveTextContent('Add 2.5 kg.')
    expect(workout().getByRole('button', { name: 'Start workout' })).toBeEnabled()
    expect(workout().getByRole('link', { name: 'See the full plan' })).toHaveAttribute('href', '/today/before')
    expect(screen.queryByText(/See today’s plan/)).toBeNull()
  })

  it('shows the set to do while training', async () => {
    renderApp('/today', { state: 'during' })
    await greeting()
    expect(workout().getByText('Back squat')).toBeInTheDocument()
    expect(workout().getByText('Set 3 of 3: 10 reps at 75 kg')).toBeInTheDocument()
    expect(workout().getByText('Done so far: 10, 10 reps')).toBeInTheDocument()
    expect(workout().getByRole('link', { name: /Continue your workout/ })).toHaveAttribute('href', '/today/during')
  })

  it('sums up a finished workout', async () => {
    renderApp('/today', { state: 'after' })
    await greeting()
    expect(workout().getByText(/12 of 12 target sets hit/)).toBeInTheDocument()
    expect(workout().getByRole('link', { name: /Review today’s workout/ })).toHaveAttribute('href', '/today/after/s-2026-12-01')
  })

  it('offers no action when nothing is planned', async () => {
    renderApp('/today', { state: 'none' })
    await greeting()
    expect(workout().getByRole('heading', { level: 2 })).toHaveTextContent('Nothing planned')
    expect(workout().queryByRole('link')).toBeNull()
    expect(workout().queryByRole('button', { name: 'Start workout' })).toBeNull()
  })
})

describe('card colours mean something and say it', () => {
  it('marks a week on pace and a streak at its longest', async () => {
    renderApp('/today')
    await greeting()
    expect(card(/Sessions this week/)).toHaveAttribute('data-tone', 'good')
    expect(card(/Sessions this week/)).toHaveTextContent('On pace')
    expect(card(/Streak/)).toHaveAttribute('data-tone', 'good')
    expect(card(/Streak/)).toHaveTextContent('Your longest yet')
    for (const name of [/Volume/, /Strength/, /New bests/, /Time trained/]) expect(card(name)).not.toHaveAttribute('data-tone')
  })

  it('marks a week behind pace', async () => {
    const memory = createMemoryService()
    const service: LiftService = { ...memory, listSessions: async () => (await memory.listSessions()).filter((s) => s.date !== '2026-11-30') }
    renderApp('/today', { service })
    await greeting()
    expect(card(/Sessions this week/)).toHaveAttribute('data-tone', 'warn')
    expect(card(/Sessions this week/)).toHaveTextContent('Behind pace')
  })

  it('marks a lost streak', async () => {
    const memory = createMemoryService()
    const service: LiftService = { ...memory, listSessions: async () => (await memory.listSessions()).filter((s) => s.date < '2026-11-16') }
    renderApp('/today', { service })
    await greeting()
    expect(card(/Streak/)).toHaveAttribute('data-tone', 'bad')
    expect(card(/Streak/)).toHaveTextContent('Streak ended')
  })
})

it('draws each card graphic from the records', async () => {
  renderApp('/today')
  await greeting()
  const graphic = (name: RegExp) => card(name).querySelector('[data-graphic]')!
  expect(graphic(/Sessions this week/).querySelectorAll('[data-part]')).toHaveLength(4)
  expect(graphic(/Sessions this week/).querySelectorAll('[data-part="done"]')).toHaveLength(1)
  expect(graphic(/Volume/).querySelectorAll('[data-part]')).toHaveLength(8)
  expect(graphic(/Strength/).querySelectorAll('[data-part]')).toHaveLength(8)
  expect(graphic(/New bests/).querySelectorAll('[data-part]')).toHaveLength(8)
  expect(graphic(/Streak/)).toHaveAttribute('data-fraction', '1')
  expect(graphic(/Time trained/)).toHaveAttribute('data-fraction', String(55 / 240))
})

describe('muscle panel', () => {
  it('explains the two shades and lists the muscles in words', async () => {
    renderApp('/today')
    await greeting()
    const panel = within(screen.getByRole('region', { name: 'Already trained this week' }))
    expect(panel.getByText('Main muscle')).toBeInTheDocument()
    expect(panel.getByText('Also works')).toBeInTheDocument()
    // The legend shows the same cue as the figure: an outline.
    expect(panel.getByText('Also works').querySelector('span')).toHaveClass('border-muscle', 'bg-muscle-dim')
    expect(panel.getByText('Chest').closest('li')).toHaveTextContent('Chest 3 sets')
  })

  it('says when nothing was trained', async () => {
    const memory = createMemoryService()
    const service: LiftService = { ...memory, listSessions: async () => (await memory.listSessions()).filter((s) => s.date < '2026-11-30') }
    renderApp('/today', { service })
    await greeting()
    expect(screen.getByText('Nothing trained yet this week.')).toBeInTheDocument()
  })
})

describe('timeline', () => {
  it('places a finished workout on the day', async () => {
    renderApp('/today', { state: 'after' })
    await greeting()
    expect(screen.getByRole('img', { name: 'Today from 6:00 to 21:00: Lower A, 18:00 to 18:50' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Lower A 18:00 – 18:50/ })).toHaveAttribute('href', '/training/sessions/s-2026-12-01')
  })

  it('shows the plan before the workout', async () => {
    renderApp('/today')
    await greeting()
    expect(screen.getByRole('img', { name: 'Today from 6:00 to 21:00: nothing logged yet' })).toBeInTheDocument()
    expect(screen.getByText('Lower A, about 55 min, not started')).toBeInTheDocument()
  })
})

it.each([
  ['none', 'What should I train next?'],
  ['before', 'What should I lift today, and why?'],
  ['during', 'Back squat 75 kg, set 3: I did __ reps'],
  ['after', 'How did today’s workout compare with last time?'],
] as const)('suggests a phrase that records nothing false (%s)', async (state, phrase) => {
  const { user } = renderApp('/today', { state })
  await greeting()
  await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Copy' }))
  expect(await navigator.clipboard.readText()).toBe(phrase)
  expect(screen.queryByText(/felt good/)).toBeNull()
})

it('says the last weekly bar is an unfinished week', async () => {
  renderApp('/today')
  await greeting()
  for (const name of [/Volume/, /New bests/]) expect(card(name)).toHaveTextContent('Last 8 weeks · this one so far')
})

describe('after the finish review', () => {
  const panel = () => within(screen.getByRole('region', { name: 'Already trained this week' }))

  it('heads the figure so past training is not read as today’s plan, with one word for helping muscles', async () => {
    renderApp('/today')
    await greeting()
    const heading = panel().getByRole('heading', { level: 2, name: 'Already trained this week' })
    expect(panel().getByText('Sets since Monday 30 Nov')).toBeInTheDocument()
    // The heading comes before the figure it explains.
    const figure = panel().getByRole('img', { name: 'Muscles trained this week' })
    expect(heading.compareDocumentPosition(figure) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(panel().queryByText('Sets this week, Mon–Sun')).toBeNull()
    expect(panel().getByText('Sets by muscle').closest('details')).not.toBeNull()
    expect(panel().getByText('Triceps').closest('li')).toHaveTextContent('Triceps also works')
    expect(panel().queryByText(/helping/)).toBeNull()
  })

  it('names what the strength bars show, apart from the best set', async () => {
    renderApp('/today', { state: 'after' })
    await greeting()
    expect(card(/Strength/)).toHaveTextContent('Heaviest set, 24 Nov')
    expect(card(/Strength/)).toHaveTextContent('Bars: last 8 top sets')
  })

  it('shows progress, the reason and what is left while training', async () => {
    renderApp('/today', { state: 'during' })
    await greeting()
    const graphic = workout().getByRole('img', { name: '2 of 12 sets done' })
    expect(graphic.querySelectorAll('[data-part="done"]')).toHaveLength(2)
    expect(graphic.querySelectorAll('[data-part]')).toHaveLength(12)
    expect(workout().getByText(/Missed twice in a row/)).toBeInTheDocument()
    expect(workout().getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      expect.stringContaining('Romanian deadlift'),
      expect.stringContaining('Leg press'),
      expect.stringContaining('Calf raise'),
    ])
  })

  it('shows each lift’s target sets hit when finished', async () => {
    renderApp('/today', { state: 'after' })
    await greeting()
    expect(workout().getByRole('img', { name: '12 of 12 target sets hit' })).toBeInTheDocument()
    expect(row('Back squat')).toHaveTextContent('3 of 3')
    expect(workout().getAllByRole('listitem')).toHaveLength(4)
  })

  it('leads the goal card with where the figure stands and where it is going', async () => {
    renderApp('/today')
    await greeting()
    // One heading says the goal; no small label sits above it.
    const heading = main().getByRole('heading', { level: 2, name: 'Body fat to 16%' })
    expect(heading.previousElementSibling).toBeNull()
    expect(heading).toHaveClass('text-lg')
    expect(main().getByText('by 28 Feb')).toBeInTheDocument()
    expect(main().queryByText(/→/)).toBeNull()
    expect(main().getByText(/Weight 82\.2 kg on 30 Nov · Waist 85 cm on 30 Nov/)).toBeInTheDocument()
  })

  it('keeps long times at full size with smaller unit letters', async () => {
    renderApp('/today', { state: 'after' })
    await greeting()
    expect(card(/Time trained/)).toHaveTextContent('1 h 45 min')
    expect([...card(/Time trained/).querySelectorAll('[data-unit]')].map((u) => u.textContent)).toEqual(['h', 'min'])
    expect(card(/Strength/).querySelector('[data-unit]')).toBeNull()
  })
})

it('leaves out the done line before the first set of a lift', async () => {
  const { service } = renderApp('/today', { state: 'during' })
  await greeting()
  await act(() => service.logSet({ reps: 10 }))
  expect(await screen.findByText('Set 1 of 3: 10 reps at 80 kg')).toBeInTheDocument()
  expect(workout().queryByText(/Done so far/)).toBeNull()
})

describe('starting and logging from Today', () => {
  const start = () => workout().getByRole('button', { name: 'Start workout' })

  it('starts the workout in one tap', async () => {
    const { service, user } = renderApp('/today')
    await greeting()
    await user.click(start())
    expect(await screen.findByRole('heading', { level: 1, name: 'Back squat' })).toBeInTheDocument()
    expect((await service.getDay()).state).toBe('during')
  })

  it('starts once on a double click and logs no set', async () => {
    const memory = createMemoryService()
    let calls = 0
    const service: LiftService = { ...memory, startSession: () => { calls++; return memory.startSession() } }
    const { user } = renderApp('/today', { service })
    await greeting()
    await user.dblClick(start())
    await screen.findByRole('heading', { level: 1, name: 'Back squat' })
    expect(calls).toBe(1)
    expect((await memory.getSession('s-2026-12-01'))!.exercises[0].sets).toHaveLength(0)
  })

  it('stays disabled while starting', async () => {
    const memory = createMemoryService()
    let finish = () => {}
    const waiting = new Promise<void>((resolve) => { finish = resolve })
    const service: LiftService = { ...memory, startSession: async () => { await waiting; return memory.startSession() } }
    const { user } = renderApp('/today', { service })
    await greeting()
    await user.click(start())
    expect(start()).toBeDisabled()
    await act(async () => finish())
    expect(await screen.findByRole('heading', { level: 1, name: 'Back squat' })).toBeInTheDocument()
  })

  it('shows an error inside the card and lets you try again', async () => {
    const memory = createMemoryService()
    const service: LiftService = { ...memory, startSession: async () => { throw new Error('Could not start') } }
    const { user } = renderApp('/today', { service })
    await greeting()
    await user.click(start())
    expect(await workout().findByRole('alert')).toHaveTextContent('Could not start')
    expect(start()).toBeEnabled()
  })

  it.each(['none', 'before', 'during', 'after'] as const)('keeps the one Claude phrase inside the workout card (%s)', async (state) => {
    renderApp('/today', { state })
    await greeting()
    expect(workout().getByRole('button', { name: 'Copy' })).toBeInTheDocument()
    expect(main().getAllByRole('button', { name: 'Copy' })).toHaveLength(1)
  })
})

describe('finish details', () => {
  const region = async () => {
    await greeting()
    return screen.getByRole('region', { name: 'Today’s workout' })
  }

  it.each([['none', false], ['before', false], ['during', false], ['after', true]] as const)(
    'keeps green for a finished workout only (%s)', async (state, green) => {
      renderApp('/today', { state })
      expect((await region()).querySelector('.bg-tint-good') !== null).toBe(green)
    },
  )

  it('keeps Copy quieter than the main button', async () => {
    renderApp('/today')
    const workoutCard = await region()
    expect(within(workoutCard).getByRole('button', { name: 'Copy' })).not.toHaveClass('bg-text')
    expect(within(workoutCard).getByRole('button', { name: 'Start workout' })).toHaveClass('bg-text')
  })

  it('keeps each body measure with its date when the line wraps', async () => {
    renderApp('/today')
    await greeting()
    const line = main().getByText(/Waist 85 cm on 30 Nov/)
    expect(line.textContent).toContain('Waist 85 cm on 30 Nov')
    expect(line.textContent).toContain(' · ')
  })

  it('gives each stat card a heading', async () => {
    renderApp('/today')
    await greeting()
    for (const name of ['Sessions this week', 'Volume', 'Strength', 'New bests', 'Streak', 'Time trained']) {
      expect(main().getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
  })
})
