import { act, screen, waitFor, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

/** The heading shows before the records do, so wait for both. */
const h1 = async (name: string) => {
  const heading = await screen.findByRole('heading', { level: 1, name })
  await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
  return heading
}
const rows = () => screen.queryAllByRole('link').filter((a) => /\/training\/sessions\/s-/.test(a.getAttribute('href') ?? ''))

describe('list', () => {
  it('lists every session and filters them', async () => {
    const { user } = renderApp('/training/sessions')
    await h1('Sessions')
    expect(rows()).toHaveLength(49)
    const show = within(screen.getByRole('group', { name: 'Show' }))
    await user.click(show.getByRole('button', { name: 'Strength' }))
    expect(rows()).toHaveLength(37)
    await user.click(show.getByRole('button', { name: 'Outdoors' }))
    expect(rows()).toHaveLength(12)
    await user.click(show.getByRole('button', { name: 'Cardio' }))
    expect(rows()).toHaveLength(12)
  })

  it('groups by week, newest first', async () => {
    renderApp('/training/sessions')
    await h1('Sessions')
    const weeks = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(weeks).toContain('30 Nov – 6 Dec · 1 session')
    expect(weeks.indexOf('30 Nov – 6 Dec · 1 session')).toBeLessThan(weeks.indexOf('23 – 29 Nov · 4 sessions'))
  })

  it('links the training tabs', async () => {
    renderApp('/training/sessions')
    await h1('Sessions')
    const tabs = within(screen.getByRole('navigation', { name: 'Training' }))
    expect(tabs.getByRole('link', { name: 'Progress' })).toHaveAttribute('href', '/training/progress')
    expect(tabs.getByRole('link', { name: 'Exercises' })).toHaveAttribute('href', '/training/exercises')
  })

  it('marks a session in progress', async () => {
    const { service } = renderApp('/training/sessions')
    await h1('Sessions')
    await act(() => service.startSession())
    expect(await screen.findByRole('link', { name: /In progress/ })).toHaveAttribute('href', '/training/sessions/s-2026-12-01')
  })
})

describe('detail', () => {
  it('shows sets, last time and the next target for a lifting session', async () => {
    renderApp('/training/sessions/s-2026-11-24')
    await h1('Lower A')
    const squat = within(screen.getByRole('region', { name: 'Back squat' }))
    expect(squat.getByText(/Down 10 kg to 75 kg/)).toBeInTheDocument()
    expect(squat.getAllByRole('row')).toHaveLength(4)
    expect(squat.getAllByText('85 × 10')).toHaveLength(2) // first set, this time and last time
    expect(screen.getByRole('img', { name: 'Muscles this session' }).querySelector('[data-muscle="quads"]')).toHaveAttribute('data-level', 'main')
    expect(screen.getByRole('link', { name: /Previous/ })).toHaveAttribute('href', '/training/sessions/s-2026-11-23')
    expect(screen.getByRole('link', { name: /Next/ })).toHaveAttribute('href', '/training/sessions/s-2026-11-26')
  })

  it('shows distance and pace for a run', async () => {
    renderApp('/training/sessions/s-2026-11-28')
    await h1('Easy run')
    expect(screen.getByText('27:48')).toBeInTheDocument()
    expect(screen.getAllByText(/5:34/).length).toBeGreaterThan(0)
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('shows a session in progress without next-time advice', async () => {
    renderApp('/training/sessions/s-2026-12-01', { state: 'during' })
    await h1('Lower A')
    expect(screen.getByText('In progress')).toBeInTheDocument()
    expect(screen.queryByText(/Next time/)).toBeNull()
  })

  it('says when a session is not found', async () => {
    renderApp('/training/sessions/nope')
    await h1('Session not found')
    expect(screen.getByRole('link', { name: 'Back to Sessions' })).toHaveAttribute('href', '/training/sessions')
  })
})
