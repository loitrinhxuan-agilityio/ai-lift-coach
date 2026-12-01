import { act, screen, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import type { LiftService } from '../../data/service'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const tabs = () => within(screen.getByRole('navigation', { name: 'Training' }))
const tab = (name: string) => tabs().getByRole('link', { name })

/** The heading shows at once; this waits for the records under it. */
const open = async (path: string) => {
  const app = renderApp(path)
  await screen.findByRole('group', { name: 'Show' })
  return app
}

afterEach(() => {
  vi.restoreAllMocks()
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
})

it('keeps one heading and one set of tabs across the three screens', async () => {
  const { user } = await open('/training/sessions')
  const nav = screen.getByRole('navigation', { name: 'Training' })
  const heading = screen.getByRole('heading', { level: 1 })
  for (const name of ['Progress', 'Exercises', 'Sessions']) {
    await user.click(tab(name))
    expect(await h1(name)).toBe(heading)
    expect(screen.getByRole('navigation', { name: 'Training' })).toBe(nav)
  }
})

it('leaves keyboard focus on the tab that was chosen', async () => {
  const { user } = await open('/training/sessions')
  tab('Exercises').focus()
  await user.keyboard('{Enter}')
  await h1('Exercises')
  expect(tab('Exercises')).toHaveFocus()
})

it('switches without showing a loading screen again', async () => {
  const memory = createMemoryService()
  let slow = false
  const wait = <T,>(value: Promise<T>) => (slow ? new Promise<T>((done) => setTimeout(() => done(value), 200)) : value)
  const service: LiftService = { ...memory, listSessions: () => wait(memory.listSessions()), listExercises: () => wait(memory.listExercises()) }
  const { user } = renderApp('/training/sessions', { service })
  await screen.findByRole('group', { name: 'Show' })
  slow = true
  await user.click(tab('Progress'))
  // Straight away, with nothing awaited.
  expect(screen.queryByText('Loading…')).toBeNull()
  expect(screen.getByRole('group', { name: 'Totals' })).toBeInTheDocument()
})

it('heads every screen alike, with the start date in the Progress page', async () => {
  const { user } = await open('/training/sessions')
  expect(screen.getByRole('heading', { level: 1 }).nextElementSibling).toBeNull()
  await user.click(tab('Progress'))
  expect((await h1('Progress')).nextElementSibling).toBeNull()
  expect(screen.getByText('Since you started on 7 Sep')).toBeInTheDocument()
})

it('keeps the tabs at the top while the page scrolls', async () => {
  await open('/training/sessions')
  expect(screen.getByRole('navigation', { name: 'Training' }).parentElement).toHaveClass('sticky', 'top-0')
})

describe('the place on the page', () => {
  const scrolled = (value: number) => Object.defineProperty(window, 'scrollY', { configurable: true, value })

  it('starts a newly chosen screen at its top when the old one was scrolled', async () => {
    const { user } = await open('/training/sessions')
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    scrolled(900)
    await user.click(tab('Progress'))
    expect(scrollTo).toHaveBeenCalledWith(0, expect.any(Number))
  })

  it('does not move a page that was not scrolled', async () => {
    const { user } = await open('/training/sessions')
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    await user.click(tab('Progress'))
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('stays put when an exercise opens beside the list', async () => {
    const { user } = await open('/training/sessions')
    await user.click(tab('Exercises'))
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    scrolled(900)
    await user.click(await screen.findByRole('link', { name: /Back squat/ }))
    await screen.findByRole('region', { name: 'Exercise details' })
    expect(scrollTo).not.toHaveBeenCalled()
  })
})

it('follows changes to the records while open', async () => {
  const { service } = await open('/training/sessions')
  const count = () => within(screen.getByRole('main')).getAllByRole('link', { name: /Lower A/ }).length
  const before = count()
  await act(async () => {
    await service.startSession()
    await service.logSet({ reps: 10 })
  })
  await vi.waitFor(() => expect(count()).toBe(before + 1))
})

describe('bringing things into view', () => {
  const calls: (ScrollIntoViewOptions | undefined)[] = []
  const original = Element.prototype.scrollIntoView
  beforeEach(() => {
    calls.length = 0
    Element.prototype.scrollIntoView = function (options) { calls.push(options as ScrollIntoViewOptions) }
  })
  afterEach(() => {
    Element.prototype.scrollIntoView = original
    Reflect.deleteProperty(HTMLElement.prototype, 'offsetHeight')
  })

  it('never scrolls the page just to show the current tab', async () => {
    const { user } = await open('/training/sessions')
    await user.click(tab('Progress'))
    expect(calls).toEqual([])
  })

  it.each([[2000, 'start'], [300, 'nearest']])('shows an exercise panel %i px tall from its %s', async (height, block) => {
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => height })
    renderApp('/training/exercises/back-squat')
    await screen.findByRole('region', { name: 'Exercise details' })
    await vi.waitFor(() => expect(calls).toContainEqual({ block }))
  })
})
