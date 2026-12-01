import { act, screen, waitFor, within } from '@testing-library/react'
import { renderApp } from '../test/render'

const nav = () => screen.getByRole('navigation', { name: 'Sections' })
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })

it('moves between sections', async () => {
  const { user } = renderApp('/today')
  await user.click(within(nav()).getByRole('link', { name: 'Food' }))
  expect(await h1('Food today')).toBeInTheDocument()
  await user.click(within(nav()).getByRole('link', { name: 'Coach' }))
  expect(await h1('Coach')).toBeInTheDocument()
})

it('lists each main section once', () => {
  renderApp('/today')
  for (const name of ['Today', 'Training', 'Food', 'Body', 'Goals', 'Your agents', 'Coach', 'Settings']) {
    expect(within(nav()).getAllByRole('link', { name })).toHaveLength(1)
  }
})

const askClaude = async () => {
  const button = within(nav()).getByRole('button', { name: 'Ask Claude' })
  await waitFor(() => expect(button).toBeEnabled())
  return button
}

it.each([
  ['before', 'What should I lift today, and why?'],
  ['during', 'Back squat 75 kg, set 3: I did __ reps'],
  ['after', 'How did today’s workout compare with last time?'],
  ['none', 'What should I train next?'],
] as const)('copies the same phrase from Ask Claude as Today shows (%s)', async (state, phrase) => {
  const { user } = renderApp('/today', { state })
  await user.click(await askClaude())
  expect(await navigator.clipboard.readText()).toBe(phrase)
  expect(within(nav()).getByRole('button', { name: 'Copied' })).toBeInTheDocument()
})

it('follows the workout as it moves on', async () => {
  const { service, user } = renderApp('/food', { state: 'during' })
  await askClaude()
  await act(() => service.logSet({ reps: 10 }))
  await waitFor(async () => {
    await user.click(within(nav()).getByRole('button', { name: /Ask Claude|Copied/ }))
    expect(await navigator.clipboard.readText()).toBe('Romanian deadlift 80 kg, set 1: I did __ reps')
  })
})

it.each([['/training', 'Sessions']])('redirects %s', async (path, name) => {
  renderApp(path)
  expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument()
})

it('has a page for unknown addresses', async () => {
  const { user } = renderApp('/nope')
  expect(await h1('Page not found')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Go to Today' }))
  expect(screen.queryByRole('heading', { name: 'Page not found' })).toBeNull()
})

it('opens and closes the account menu', async () => {
  const { user } = renderApp('/today')
  const button = screen.getByRole('button', { name: 'Account' })
  await user.click(button)
  expect(screen.getByRole('button', { name: /Sign out/ })).toBeEnabled()
  expect(screen.getByRole('link', { name: /Contact us/ })).toHaveAttribute('href', '/contact')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('button', { name: /Sign out/ })).toBeNull()
  await user.click(button)
  await user.click(screen.getByRole('heading', { level: 1 }))
  expect(screen.queryByRole('button', { name: /Sign out/ })).toBeNull()
  await user.click(button)
  await user.click(screen.getByRole('link', { name: 'Your plan' }))
  expect(await h1('Plan')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Sign out/ })).toBeNull()
})

it('switches the demo day', async () => {
  const { service, user } = renderApp('/today')
  const demo = await screen.findByRole('group', { name: 'Demo' })
  await user.click(within(demo).getByRole('button', { name: 'During' }))
  expect((await service.getDay()).state).toBe('during')
  expect(within(demo).getByRole('button', { name: 'During' })).toHaveAttribute('aria-pressed', 'true')
})

it('confirms Ask Claude with text that shows at every width', async () => {
  const { user } = renderApp('/today')
  // The region exists before it is filled, so screen readers announce the change.
  expect(within(nav()).getByRole('status')).toHaveTextContent('')
  await user.click(await askClaude())
  const notice = within(nav()).getByRole('status')
  expect(notice).toHaveTextContent('Copied: “What should I lift today, and why?”')
  // The button label is hidden on the icon sidebar, so the notice must not be.
  expect(notice.className).not.toMatch(/sr-only/)
})

it('keeps the demo switch in the page flow so it never covers content', async () => {
  renderApp('/today')
  const demo = await screen.findByRole('group', { name: 'Demo' })
  expect(demo.closest('aside')!.className).not.toMatch(/\bfixed\b/)
})

it('groups the tools in the sidebar', () => {
  renderApp('/today')
  expect(within(nav()).getByText('Tools')).toBeInTheDocument()
})

it.each([
  ['/today', 'Today'],
  ['/today/before', 'Today'],
  ['/training/progress', 'Training'],
  ['/food', 'Food'],
  ['/settings/agents', 'Settings'],
])('names the browser tab after the section (%s)', (path, section) => {
  renderApp(path)
  expect(document.title).toBe(`${section} · AI Lift Coach`)
})

it('lets keyboard users skip past the navigation', async () => {
  const { user } = renderApp('/today')
  await user.tab()
  const skip = screen.getByRole('link', { name: 'Skip to content' })
  expect(skip).toHaveFocus()
  expect(skip).toHaveAttribute('href', '#content')
  expect(screen.getByRole('main')).toHaveAttribute('id', 'content')
  expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
})

it('names each icon on the narrow navigation rail on hover', () => {
  renderApp('/today')
  for (const name of ['Today', 'Training', 'Your agents', 'Settings']) {
    expect(within(nav()).getByRole('link', { name })).toHaveAttribute('title', name)
  }
})

it.each([
  ['before', 'today, 12:30'],
  ['none', 'today, 12:30'],
  ['during', 'today, 18:25'],
  ['after', 'today, 18:50'],
] as const)('says when Claude was last heard, matching today’s records (%s)', async (state, when) => {
  renderApp('/today', { state })
  expect(await within(nav()).findByText(`Last heard ${when}`)).toBeInTheDocument()
})

describe('where a screen starts', () => {
  const scrolled = (value: number) => Object.defineProperty(window, 'scrollY', { configurable: true, value })
  const watch = () => vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  afterEach(() => {
    vi.restoreAllMocks()
    scrolled(0)
  })

  it('opens another screen at its top, however far down the last one was', async () => {
    const { user } = renderApp('/today')
    await h1(/Sam/)
    const scrollTo = watch()
    scrolled(900)
    await user.click(within(nav()).getByRole('link', { name: 'Food' }))
    await h1('Food today')
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('opens a detail screen at its top too', async () => {
    const { user } = renderApp('/body')
    await h1('Body')
    const waist = await screen.findByRole('link', { name: /^Waist/ })
    const scrollTo = watch()
    scrolled(600)
    await user.click(waist)
    await h1('Waist')
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('leaves an unscrolled page and the first load alone', async () => {
    const scrollTo = watch()
    scrolled(300)
    const { user } = renderApp('/today')
    await h1(/Sam/)
    expect(scrollTo).not.toHaveBeenCalled()
    scrolled(0)
    await user.click(within(nav()).getByRole('link', { name: 'Food' }))
    await h1('Food today')
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('does not jump to the top when an exercise opens beside the list', async () => {
    const { user } = renderApp('/training/exercises')
    const card = await screen.findByRole('link', { name: /Back squat/ })
    const scrollTo = watch()
    scrolled(900)
    await user.click(card)
    await screen.findByRole('region', { name: 'Exercise details' })
    expect(scrollTo).not.toHaveBeenCalled()
  })
})
