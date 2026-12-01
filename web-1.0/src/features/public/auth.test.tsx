import { screen, within } from '@testing-library/react'
import { vi } from 'vitest'
import { renderApp } from '../../test/render'
import { isSignedIn, signIn, signOut } from './auth'

const FLAG = 'ai-lift-coach.signed-in'
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const email = () => screen.getByRole('textbox', { name: 'Email' })
const password = () => screen.getByLabelText('Made-up password')

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('the signed-in flag', () => {
  it('is one value in local storage', () => {
    expect(isSignedIn()).toBe(false)
    signIn()
    expect(localStorage.getItem(FLAG)).toBe('1')
    expect(isSignedIn()).toBe(true)
    signOut()
    expect(localStorage.getItem(FLAG)).toBeNull()
  })

  it('does not break when storage is blocked', () => {
    for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error('blocked')
      })
    }
    expect(() => {
      signIn()
      signOut()
    }).not.toThrow()
    expect(isSignedIn()).toBe(false)
  })
})

describe.each([
  ['/signin', 'Sign in', 'Sign in', 'Sign in · AI Lift Coach'],
  ['/signup', 'Create a demo account', 'Create account', 'Create account · AI Lift Coach'],
])('%s', (path, heading, submit, title) => {
  const send = () => screen.getByRole('button', { name: submit })

  it('says it is a demonstration and asks for no real password', async () => {
    renderApp(path)
    expect(await h1(heading)).toBeInTheDocument()
    expect(document.title).toBe(title)
    const note = screen.getByRole('note')
    expect(note).toHaveTextContent('This is a demonstration')
    expect(note).toHaveTextContent('Do not enter a real password')
    expect(note).toHaveTextContent('Nothing you type is saved or sent')
    expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
  })

  it('keeps password managers and native form posts away from the password', async () => {
    renderApp(path)
    await h1(heading)
    expect(password()).toHaveAttribute('type', 'password')
    expect(password()).toHaveAttribute('autocomplete', 'off')
    expect(password()).not.toHaveAttribute('name')
    expect(email()).not.toHaveAttribute('name')
  })

  it('explains each problem, announces them and focuses the first', async () => {
    const { user } = renderApp(path)
    await h1(heading)
    await user.click(send())
    expect(screen.getByRole('status')).toHaveTextContent('Check 2 fields')
    expect(email()).toHaveFocus()
    expect(email()).toHaveAttribute('aria-invalid', 'true')
    expect(email()).toHaveAccessibleDescription(/Enter an email address like sam@example\.com/)
    expect(password()).toHaveAccessibleDescription(/Use at least 8 characters/)
    // The error replaces the hint rather than repeating it.
    expect(screen.queryByText('At least 8 characters')).toBeNull()
    await user.type(email(), 'sam@example.com')
    await user.type(password(), 'short')
    await user.click(send())
    expect(screen.getByRole('status')).toHaveTextContent('Check 1 field')
    expect(password()).toHaveFocus()
    expect(email()).not.toHaveAttribute('aria-invalid')
    expect(isSignedIn()).toBe(false)
  })

  it.each(['sam', 'sam@', 'sam@example', 'sam example@x.com'])('refuses %s as an email', async (value) => {
    const { user } = renderApp(path)
    await h1(heading)
    await user.type(email(), value)
    await user.type(password(), 'made-up-123')
    await user.click(send())
    expect(email()).toHaveAttribute('aria-invalid', 'true')
    expect(isSignedIn()).toBe(false)
  })

  it('accepts any valid-looking pair, opens Today and keeps nothing typed', async () => {
    const logs = (['log', 'info', 'debug', 'warn', 'error'] as const).map((m) => vi.spyOn(console, m))
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const beacon = vi.fn()
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true })
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'send')
    const { user } = renderApp(path)
    await h1(heading)
    await user.type(email(), 'sam@example.com')
    await user.type(password(), 'made-up-secret{Enter}')
    expect(await h1(/Sam/)).toBeInTheDocument()
    expect(isSignedIn()).toBe(true)
    expect({ ...localStorage }).toEqual({ [FLAG]: '1' })
    expect(sessionStorage).toHaveLength(0)
    expect(document.cookie).toBe('')
    expect(fetch).not.toHaveBeenCalled()
    expect(beacon).not.toHaveBeenCalled()
    expect(xhr).not.toHaveBeenCalled()
    for (const log of logs) expect(log).not.toHaveBeenCalled()
  })

  it('still signs in when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { user } = renderApp(path)
    await h1(heading)
    await user.type(email(), 'sam@example.com')
    await user.type(password(), 'made-up-secret')
    await user.click(send())
    expect(await h1(/Sam/)).toBeInTheDocument()
  })

  it('has a Google stand-in that says so and asks for nothing', async () => {
    const { user } = renderApp(path)
    await h1(heading)
    const button = screen.getByRole('button', { name: 'Continue with Google (demo)' })
    expect(button).toHaveAccessibleDescription(/contacts nobody and collects nothing/)
    expect(button.querySelector('img, svg')).toBeNull()
    await user.click(button)
    expect(await h1(/Sam/)).toBeInTheDocument()
    expect(isSignedIn()).toBe(true)
  })

  it('links to the sample terms and privacy notice, and into the app', async () => {
    renderApp(path)
    await h1(heading)
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: 'sample terms' })).toHaveAttribute('href', '/terms')
    expect(main.getByRole('link', { name: 'privacy notice' })).toHaveAttribute('href', '/privacy')
    expect(main.getByRole('link', { name: 'Look around without signing in' })).toHaveAttribute('href', '/today')
  })
})

it('starts the other form empty', async () => {
  const { user } = renderApp('/signin')
  await h1('Sign in')
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
  await user.type(email(), 'sam@')
  await user.click(screen.getByRole('link', { name: 'Create a demo account' }))
  await h1('Create a demo account')
  expect(email()).toHaveValue('')
  expect(email()).not.toHaveAttribute('aria-invalid')
  expect(screen.getByRole('status')).toHaveTextContent('')
  await user.click(screen.getByRole('link', { name: 'Sign in' }))
  expect(await h1('Sign in')).toBeInTheDocument()
})

it('signs out from the account menu and goes to the front page', async () => {
  localStorage.setItem(FLAG, '1')
  const { user } = renderApp('/today')
  await user.click(screen.getByRole('button', { name: 'Account' }))
  // Both rows are full-size targets on phones.
  for (const row of [screen.getByRole('button', { name: 'Sign out' }), screen.getByRole('link', { name: 'Contact us' })]) {
    expect(row.className).toContain('max-md:min-h-11')
  }
  await user.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(await h1(/Know what/)).toBeInTheDocument()
  expect(isSignedIn()).toBe(false)
  expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
})

it('reaches Contact us from the account menu', async () => {
  const { user } = renderApp('/today')
  await user.click(screen.getByRole('button', { name: 'Account' }))
  await user.click(screen.getByRole('link', { name: 'Contact us' }))
  expect(await h1('Contact us')).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
})
