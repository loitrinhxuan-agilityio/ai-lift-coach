import { screen, within } from '@testing-library/react'
import { vi } from 'vitest'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const field = (name: string) => screen.getByRole('textbox', { name })
const send = () => screen.getByRole('button', { name: 'Send (demo)' })

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('says before anyone types that nothing is sent', async () => {
  renderApp('/contact')
  expect(await h1('Contact us')).toBeInTheDocument()
  expect(document.title).toBe('Contact · AI Lift Coach')
  expect(screen.getByRole('note')).toHaveTextContent('nothing is sent')
  expect(screen.getByRole('region', { name: 'Reply times' })).toHaveTextContent('Nobody will reply')
  expect(within(screen.getByRole('group', { name: 'What is it about?' })).getAllByRole('radio')).toHaveLength(5)
})

it('explains what is missing, announces it and focuses the first problem', async () => {
  const { user } = renderApp('/contact')
  await h1('Contact us')
  await user.click(send())
  expect(screen.getByRole('status', { name: 'Form problems' })).toHaveTextContent('Check 4 fields')
  const first = within(screen.getByRole('group', { name: 'What is it about?' })).getAllByRole('radio')[0]
  expect(first).toHaveFocus()
  expect(screen.getByRole('group', { name: 'What is it about?' })).toHaveAccessibleDescription('Choose a topic')
  expect(field('Subject')).toHaveAccessibleDescription(/Write a subject/)
  expect(field('Message')).toHaveAccessibleDescription(/at least 10 characters/)
  expect(field('Your email')).toHaveAccessibleDescription(/like sam@example\.com/)
  await user.click(screen.getByRole('radio', { name: 'An idea' }))
  await user.click(send())
  expect(screen.getByRole('status', { name: 'Form problems' })).toHaveTextContent('Check 3 fields')
  expect(field('Subject')).toHaveFocus()
})

it('counts the characters and stops at the limit', async () => {
  const { user } = renderApp('/contact')
  await h1('Contact us')
  expect(field('Subject')).toHaveAttribute('maxlength', '120')
  expect(field('Message')).toHaveAttribute('maxlength', '2000')
  await user.type(field('Subject'), 'Hello')
  expect(screen.getByText('5 of 120')).toBeInTheDocument()
})

it('confirms in clearly fake words and keeps or sends nothing', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const log = vi.spyOn(console, 'log')
  const { user } = renderApp('/contact')
  await h1('Contact us')
  await user.click(screen.getByRole('radio', { name: 'Privacy' }))
  await user.type(field('Subject'), 'A question')
  await user.type(field('Message'), 'Is any of this stored anywhere?')
  await user.type(field('Your email'), 'sam@example.com')
  await user.click(send())
  const done = screen.getByRole('heading', { level: 2, name: 'Nothing was sent' })
  expect(done).toHaveFocus()
  expect(screen.getByRole('main')).toHaveTextContent('nothing was stored or sent, and no reply will come')
  expect(screen.queryByRole('button', { name: 'Send (demo)' })).toBeNull()
  expect(localStorage).toHaveLength(0)
  expect(fetch).not.toHaveBeenCalled()
  expect(log).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Write another' }))
  expect(field('Subject')).toHaveValue('')
  expect(screen.getByRole('radio', { name: 'Privacy' })).not.toBeChecked()
  expect(within(screen.getByRole('group', { name: 'What is it about?' })).getAllByRole('radio')[0]).toHaveFocus()
})
