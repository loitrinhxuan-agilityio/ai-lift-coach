import { screen, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const region = (name: string | RegExp) => within(screen.getByRole('region', { name }))
const section = (name: string) => region(name)

beforeEach(() => localStorage.clear())

it('is the front page, outside the app navigation, with its own tab title', async () => {
  renderApp('/')
  expect(await h1('Know what to lift today, and why.')).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Demo' })).toBeNull()
  expect(document.title).toBe('AI Lift Coach · Know what to lift today')
})

it('says plainly that it is a demonstration and the agent connection is not built', async () => {
  renderApp('/')
  await h1(/Know what/)
  expect(screen.getByText(/A demonstration on invented data\. Connecting an agent is planned, not built\./)).toBeInTheDocument()
})

it('offers an account and a way in without one', async () => {
  const { user } = renderApp('/')
  await h1(/Know what/)
  const hero = section('Know what to lift today, and why.')
  expect(hero.getByRole('link', { name: 'Create a demo account' })).toHaveAttribute('href', '/signup')
  await user.click(hero.getByRole('link', { name: 'Try it without signing in' }))
  expect(await h1(/Sam/)).toBeInTheDocument()
  expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument()
  expect(document.title).toBe('Today · AI Lift Coach')
})

describe('the chat example', () => {
  const chat = () => region('Example conversation')

  it('shows the same weight and reason as the app, worked out by the rules', async () => {
    const { service } = renderApp('/')
    await h1(/Know what/)
    const plan = (await service.getDay()).plan!
    const squat = plan.exercises.find((e) => e.exerciseId === 'back-squat')!
    const text = screen.getByRole('region', { name: 'Example conversation' }).textContent!.replaceAll('\u00a0', ' ')
    expect(text).toContain(`3 × 10 at ${squat.target.weight} kg`)
    expect(text).toContain(squat.reason)
  })

  it('changes the next target with how the sets went', async () => {
    const { user } = renderApp('/')
    await h1(/Know what/)
    const reply = () => chat().getByRole('status').textContent!.replaceAll('\u00a0', ' ')
    expect(reply()).toContain('Next time: 3 × 10 at 77.5 kg')
    expect(reply()).toContain('All 3 sets reached 10 reps at 75 kg on 1 Dec. Add 2.5 kg.')
    await user.click(chat().getByRole('button', { name: '10, 9, 8' }))
    expect(reply()).toContain('Next time: 3 × 10 at 75 kg')
    expect(reply()).toContain('1 of 3 sets reached 10 reps at 75 kg on 1 Dec (10, 9, 8). Stay at 75 kg.')
    expect(chat().getByRole('button', { name: '10, 9, 8' })).toHaveAttribute('aria-pressed', 'true')
  })
})

it('names which agents can connect without overstating it', async () => {
  renderApp('/')
  await h1(/Know what/)
  const rows = section('Which agents can connect').getAllByRole('listitem')
  expect(rows).toHaveLength(3)
  expect(rows[0]).toHaveTextContent(/Claude.*Planned/)
  expect(rows[1]).toHaveTextContent(/Other MCP clients.*Planned/)
  expect(rows[2]).toHaveTextContent(/This web app.*Works in the demo/)
})

it('gives three steps, each with somewhere to go', async () => {
  renderApp('/')
  await h1(/Know what/)
  const steps = section('How it works').getAllByRole('listitem')
  expect(steps).toHaveLength(3)
  expect(within(steps[0]).getByRole('link')).toHaveAttribute('href', '/signup')
  expect(within(steps[1]).getByRole('link')).toHaveAttribute('href', '/connector')
  expect(within(steps[2]).getByRole('link')).toHaveAttribute('href', '/today/before')
})

describe('before, during and after', () => {
  const part = () => section('Before, during and after a workout')
  const pick = (name: string) => part().getByRole('button', { name })

  it('switches the example', async () => {
    const { user } = renderApp('/')
    await h1(/Know what/)
    expect(pick('Before')).toHaveAttribute('aria-pressed', 'true')
    expect(part().getByText('Romanian deadlift')).toBeInTheDocument()
    await user.click(pick('During'))
    expect(part().getByText(/Set 3 of 3/)).toBeInTheDocument()
    expect(part().getByText('Back squat 75 kg, set 3: I did __ reps')).toBeInTheDocument()
    await user.click(pick('After'))
    expect(part().getByText('12 of 12 target sets hit')).toBeInTheDocument()
    expect(part().getByRole('list', { name: 'Next targets' })).toHaveTextContent(/77\.5/)
  })

  it.each([
    ['Before', 'before', /^Lower A$/],
    ['During', 'during', /^Back squat$/],
    ['After', 'after', /^Lower A, done$/],
  ] as const)('opens the %s screen of the demo', async (name, state, heading) => {
    const { service, user } = renderApp('/', { state: 'none' })
    await h1(/Know what/)
    await user.click(pick(name))
    await user.click(part().getByRole('button', { name: 'Open this screen in the demo' }))
    expect(await h1(heading)).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument()
    expect((await service.getDay()).state).toBe(state)
  })

  it('keeps what was logged when the demo is already at that point', async () => {
    const { service, user } = renderApp('/', { state: 'during' })
    await h1(/Know what/)
    await service.logSet({ reps: 7 })
    await user.click(pick('During'))
    await user.click(part().getByRole('button', { name: 'Open this screen in the demo' }))
    // The third squat set finished that lift, so the next one is on screen.
    await h1('Romanian deadlift')
    const day = await service.getDay()
    const session = await service.getSession(day.sessionId!)
    expect(session!.exercises[0].sets.at(-1)!.reps).toBe(7)
  })
})

it('does not claim that an agent can log today', async () => {
  renderApp('/')
  await h1(/Know what/)
  expect(screen.getByText(/A training log meant to be updated by telling Claude what you did/)).toBeInTheDocument()
  expect(section('How it works').getByText(/Until agents can connect, the demo logs by button/)).toBeInTheDocument()
})

it('covers the activities the demo really records', async () => {
  renderApp('/')
  await h1(/Know what/)
  const area = section('What it keeps track of')
  const links = area.getAllByRole('link').map((a) => a.getAttribute('href'))
  expect(links).toEqual(['/training/exercises', '/training/sessions', '/food', '/body', '/goals'])
  expect(area.queryByText(/swim|hike/i)).toBeNull()
})

it('sets out the coaching rules and shows real pieces of the app', async () => {
  renderApp('/')
  await h1(/Know what/)
  const features = section('What you get')
  const table = features.getByRole('table', { name: 'How the next target is chosen' })
  expect(table).toHaveTextContent(/Second miss in a row.*About 10% less/)
  expect(features.getByRole('img', { name: /Back squat working weight/ })).toBeInTheDocument()
  expect(features.getByRole('img', { name: /Muscles worked by Lower A/ })).toBeInTheDocument()
})

it('marks the developer example as planned, with an obviously fake key', async () => {
  const { user } = renderApp('/')
  await h1(/Know what/)
  const box = section('Building your own agent')
  expect(box.getByText(/backend and MCP server do not exist yet/)).toBeInTheDocument()
  const code = box.getByRole('region', { name: /Example request/ }).textContent!
  expect(code).toContain('demo-agent-key')
  expect(code).toContain('example.com')
  await user.click(box.getByRole('button', { name: 'Copy example' }))
  expect(await navigator.clipboard.readText()).toBe(code)
  expect(box.getByRole('status')).toHaveTextContent('Copied')
  expect(box.getByRole('link', { name: 'Read the API reference' })).toHaveAttribute('href', '/docs/api')
})

it('marks pricing as a sample and states no price', async () => {
  renderApp('/')
  await h1(/Know what/)
  const pricing = screen.getByRole('region', { name: 'Sample pricing' })
  expect(pricing).toHaveTextContent('Nothing is for sale')
  expect(pricing.textContent).not.toMatch(/[$€£¥]\s?\d|\d\s?(USD|EUR|GBP)/)
  expect(within(pricing).getAllByText('Price not set')).toHaveLength(2)
})

it('answers questions in sections that open', async () => {
  const { user } = renderApp('/')
  await h1(/Know what/)
  const questions = section('Questions')
  const question = questions.getByText('Can Claude log my training now?')
  const details = question.closest('details')!
  expect(details.open).toBe(false)
  await user.click(question)
  expect(details.open).toBe(true)
  expect(details).toHaveTextContent(/Not yet/)
})

it('has a footer with the public pages', async () => {
  renderApp('/')
  await h1(/Know what/)
  const footer = within(screen.getByRole('contentinfo'))
  for (const [name, href] of [
    ['Privacy', '/privacy'], ['Terms', '/terms'], ['Contact', '/contact'], ['Guides', '/docs'],
    ['API reference', '/docs/api'], ['Changelog', '/docs/changelog'], ['Sign in', '/signin'],
  ]) {
    expect(footer.getByRole('link', { name })).toHaveAttribute('href', href)
  }
})

describe('the header', () => {
  const site = () => within(screen.getByRole('navigation', { name: 'Site' }))

  it('jumps to a section and moves the focus there', async () => {
    const { user } = renderApp('/')
    await h1(/Know what/)
    await user.click(site().getByRole('link', { name: 'Pricing' }))
    expect(screen.getByRole('region', { name: 'Sample pricing' })).toHaveFocus()
  })

  it('reaches a section from another page', async () => {
    const { user } = renderApp('/contact')
    await h1('Contact us')
    await user.click(site().getByRole('link', { name: 'How it works' }))
    await h1(/Know what/)
    expect(screen.getByRole('region', { name: 'How it works' })).toHaveFocus()
  })

  it('opens and closes its menu on small screens', async () => {
    const { user } = renderApp('/')
    await h1(/Know what/)
    const menu = screen.getByRole('button', { name: 'Menu' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    await user.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(menu).toHaveFocus()
    await user.click(menu)
    await user.click(site().getByRole('link', { name: 'Features' }))
    expect(menu).toHaveAttribute('aria-expanded', 'false')
  })

  it('offers sign in until signed in, then the app', async () => {
    renderApp('/')
    await h1(/Know what/)
    const banner = () => within(screen.getByRole('banner'))
    expect(banner().getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/signin')
    expect(banner().queryByRole('link', { name: 'Open the app' })).toBeNull()
  })

  it('remembers a signed-in visitor', async () => {
    localStorage.setItem('ai-lift-coach.signed-in', '1')
    renderApp('/')
    await h1(/Know what/)
    const banner = within(screen.getByRole('banner'))
    expect(banner.getByRole('link', { name: 'Open the app' })).toHaveAttribute('href', '/today')
    expect(banner.queryByRole('link', { name: 'Sign in' })).toBeNull()
    expect(screen.queryByRole('link', { name: /Create a demo account/ })).toBeNull()
  })

  it('lets keyboard users skip it', async () => {
    const { user } = renderApp('/')
    await h1(/Know what/)
    await user.tab()
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#content')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'content')
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
  })
})
