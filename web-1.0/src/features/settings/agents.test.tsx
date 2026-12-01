import { act, screen, waitFor, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const region = (name: string) => within(screen.getByRole('region', { name }))
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const nav = () => within(screen.getByRole('navigation', { name: 'Sections' }))

describe('your agents', () => {
  it('lists the connected agent and has no keys yet', async () => {
    renderApp('/settings/agents')
    await h1('Your agents')
    expect(region('Connected agents').getByText('Added 7 Sep · last heard today, 12:30')).toBeInTheDocument()
    expect(region('Connected agents').getByRole('link', { name: 'Connect an agent' })).toHaveAttribute('href', '/connect')
    expect(region('Keys').getByText('No keys yet.')).toBeInTheDocument()
  })

  it('makes a key, shows it once and lists it', async () => {
    const { user } = renderApp('/settings/agents')
    await h1('Your agents')
    await user.click(button('Make a key'))
    const name = screen.getByRole('textbox', { name: 'Name of the key' })
    expect(name).toHaveFocus()
    await user.type(name, 'Phone shortcut')
    await user.click(button('Make key'))
    const once = await screen.findByRole('group', { name: 'New key for Phone shortcut' })
    expect(within(once).getByText('demo-key-0002-not-a-real-secret')).toBeInTheDocument()
    await user.click(within(once).getByRole('button', { name: 'Copy key' }))
    expect(await navigator.clipboard.readText()).toBe('demo-key-0002-not-a-real-secret')
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Key copied')
    // Said on the button too, where it is seen.
    expect(within(once).getByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(region('Keys').getByText('demo-key-0002 · made 1 Dec · not used yet')).toBeInTheDocument()
    await user.click(within(once).getByRole('button', { name: 'Done' }))
    expect(screen.queryByText('demo-key-0002-not-a-real-secret')).toBeNull()
    expect(button('Make a key')).toHaveFocus()
  })

  it('says what is wrong with a name', async () => {
    const { user } = renderApp('/settings/agents')
    await h1('Your agents')
    await user.click(button('Make a key'))
    await user.click(button('Make key'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a name')
    await user.click(button('Cancel'))
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('says beside the key when it cannot be copied', async () => {
    const { user } = renderApp('/settings/agents')
    await h1('Your agents')
    await user.click(button('Make a key'))
    await user.type(screen.getByRole('textbox'), 'Script')
    await user.click(button('Make key'))
    const once = await screen.findByRole('group', { name: 'New key for Script' })
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    await user.click(within(once).getByRole('button', { name: 'Copy key' }))
    expect(await within(once).findByText('Could not copy. Select the key to copy it.')).toBeInTheDocument()
  })

  it('asks before revoking, then the sidebar agrees', async () => {
    const { service, user } = renderApp('/settings/agents')
    await h1('Your agents')
    expect(await nav().findByText('Claude is connected')).toBeInTheDocument()
    await user.click(button('Revoke Claude'))
    expect(button('Keep it')).toHaveFocus()
    await user.click(button('Keep it'))
    expect(button('Revoke Claude')).toHaveFocus()
    await user.click(button('Revoke Claude'))
    await user.click(button('Revoke'))
    expect(await region('Connected agents').findByText('No agent connected.')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Revoked Claude')
    expect(await service.listAccess()).toEqual([])
    expect(await nav().findByText('No agent connected')).toBeInTheDocument()
    expect(nav().queryByText('Claude is connected')).toBeNull()
  })

  it('says when revoking fails', async () => {
    const memory = createMemoryService()
    const { user } = renderApp('/settings/agents', { service: { ...memory, revokeAccess: () => Promise.reject(new Error('Offline')) } })
    await h1('Your agents')
    await user.click(button('Revoke Claude'))
    await user.click(button('Revoke'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Offline')
    expect(button('Revoke Claude')).toHaveFocus()
  })
})

describe('connect an agent', () => {
  it('says who is already connected', async () => {
    renderApp('/connect')
    await h1('Connect an agent')
    expect(await screen.findByRole('heading', { level: 2, name: 'Claude is connected' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('Last heard today, 12:30')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Today' })).toHaveAttribute('href', '/today')
  })

  it('adds another agent and shows its key once', async () => {
    const { service, user } = renderApp('/connect')
    await h1('Connect an agent')
    await user.click(await screen.findByRole('button', { name: 'Add another agent' }))
    const name = screen.getByRole('textbox', { name: 'Agent name' })
    expect(name).toHaveFocus()
    await user.type(name, 'Claude')
    await user.click(button('Make its key'))
    expect(await screen.findByRole('alert')).toHaveTextContent('already used')
    await user.clear(name)
    await user.type(name, 'Desk assistant')
    await user.click(button('Make its key'))
    const once = await screen.findByRole('group', { name: 'New key for Desk assistant' })
    expect(within(once).getByText('demo-key-0002-not-a-real-secret')).toBeInTheDocument()
    expect(screen.getByText(/no real agent is contacted/)).toBeInTheDocument()
    expect(await service.listAccess()).toHaveLength(2)
    await user.click(within(once).getByRole('button', { name: 'Done' }))
    expect(screen.queryByText('demo-key-0002-not-a-real-secret')).toBeNull()
    expect(await screen.findByRole('heading', { level: 2, name: '2 agents added' })).toBeInTheDocument()
  })

  it('goes back to who is there when adding is cancelled', async () => {
    const { user } = renderApp('/connect')
    await h1('Connect an agent')
    await user.click(await screen.findByRole('button', { name: 'Add another agent' }))
    await user.click(button('Cancel'))
    expect(screen.getByRole('heading', { level: 2, name: 'Claude is connected' })).toHaveFocus()
  })

  it('starts with the form when no agent is connected', async () => {
    const service = createMemoryService()
    await service.revokeAccess('agent-claude')
    const { user } = renderApp('/connect', { service })
    await h1('Connect an agent')
    await user.type(await screen.findByRole('textbox', { name: 'Agent name' }), 'Claude')
    await user.click(button('Make its key'))
    await user.click(await screen.findByRole('button', { name: 'Done' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Claude is added' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('Not heard from yet')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Today' })).toBeInTheDocument()
  })
})

describe('the account button’s green dot', () => {
  const dot = () => screen.getByRole('button', { name: 'Account' }).querySelector('.bg-good')

  it('shows while an agent is connected and goes once it is revoked', async () => {
    const service = createMemoryService()
    renderApp('/settings/agents', { service })
    await h1('Your agents')
    await waitFor(() => expect(dot()).not.toBeNull())
    const [agent] = await service.listAccess()
    await act(() => service.revokeAccess(agent.id))
    await waitFor(() => expect(dot()).toBeNull())
  })
})

it('links the two pages about connecting an agent', async () => {
  const { user } = renderApp('/connect')
  await h1('Connect an agent')
  await user.click(screen.getByRole('link', { name: 'See how an agent asks for access' }))
  expect(await h1('How an agent connects')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Manage your agents in the demo' })).toHaveAttribute('href', '/connect')
})
