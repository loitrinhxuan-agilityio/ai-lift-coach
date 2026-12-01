import { screen, within } from '@testing-library/react'
import { vi } from 'vitest'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const h2 = (name: string) => screen.getByRole('heading', { level: 2, name })
const box = (name: RegExp) => screen.getByRole('checkbox', { name })

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('the connector page', () => {
  it('says that nothing can connect yet and shows an example address', async () => {
    const { user } = renderApp('/connector')
    expect(await h1('How an agent connects')).toBeInTheDocument()
    expect(document.title).toBe('How an agent connects · AI Lift Coach')
    expect(screen.getByRole('note')).toHaveTextContent('Nothing can connect yet')
    expect(screen.getByRole('main')).toHaveTextContent('https://example.com/mcp')
    await user.click(screen.getByRole('button', { name: 'Copy address' }))
    expect(await navigator.clipboard.readText()).toBe('https://example.com/mcp')
    expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
  })

  it.each([
    ['Claude', 'Allow Claude to use your training log?'],
    ['Another MCP client', 'Allow another MCP client to use your training log?'],
  ])('carries %s to the approval page', async (agent, heading) => {
    const { user } = renderApp('/connector')
    await h1('How an agent connects')
    await user.click(screen.getByRole('radio', { name: agent }))
    await user.click(screen.getByRole('link', { name: 'Preview the approval page' }))
    expect(await h1(heading)).toBeInTheDocument()
  })
})

describe('the approval page', () => {
  it('says it is a preview and what an agent could never do', async () => {
    renderApp('/consent')
    expect(await h1('Allow Claude to use your training log?')).toBeInTheDocument()
    expect(document.title).toBe('Approve access · AI Lift Coach')
    expect(screen.getByRole('note')).toHaveTextContent('Preview only')
    expect(screen.getByRole('list', { name: 'Never allowed' })).toHaveTextContent(/Delete your account/)
    expect(box(/Read your training/)).toBeChecked()
    expect(box(/Read your training/)).toBeDisabled()
    expect(box(/Log workouts/)).toBeChecked()
    expect(box(/Fix and delete sets/)).not.toBeChecked()
  })

  it('does not trust a name taken from the address', async () => {
    renderApp('/consent?agent=Evil%20Corp')
    expect(await h1('Allow Claude to use your training log?')).toBeInTheDocument()
    expect(screen.getByRole('main')).not.toHaveTextContent('Evil Corp')
  })

  it('confirms exactly what was ticked, and that nothing connected', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { user } = renderApp('/consent')
    await h1('Allow Claude to use your training log?')
    await user.click(box(/Fix and delete sets/))
    await user.click(box(/Log workouts/))
    await user.click(screen.getByRole('button', { name: 'Allow access' }))
    expect(h2('Allowed, in this preview only')).toHaveFocus()
    const granted = screen.getByRole('list', { name: 'Allowed' })
    expect(within(granted).getAllByRole('listitem')).toHaveLength(2)
    expect(granted).toHaveTextContent('Read your training')
    expect(granted).toHaveTextContent('Fix and delete sets')
    expect(granted).not.toHaveTextContent('Log workouts')
    expect(screen.getByRole('main')).toHaveTextContent('Nothing was connected and no key was made')
    expect(screen.queryByRole('button', { name: 'Allow access' })).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
    expect(localStorage).toHaveLength(0)
  })

  it('refuses just as clearly, and can start again', async () => {
    const { user } = renderApp('/consent')
    await h1('Allow Claude to use your training log?')
    await user.click(screen.getByRole('button', { name: 'Don’t allow' }))
    expect(h2('Access refused')).toHaveFocus()
    expect(screen.getByRole('main')).toHaveTextContent('Nothing was connected')
    expect(screen.getByRole('link', { name: 'Go to Today' })).toHaveAttribute('href', '/today')
    await user.click(screen.getByRole('link', { name: 'Start again' }))
    expect(await h1('How an agent connects')).toBeInTheDocument()
  })
})
