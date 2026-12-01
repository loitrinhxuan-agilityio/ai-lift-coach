import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TellClaude } from './TellClaude'

it('copies the phrase and confirms', async () => {
  const user = userEvent.setup()
  render(<TellClaude phrase="Bench 60, 10 reps" />)
  await user.click(screen.getByRole('button', { name: 'Copy' }))
  expect(await navigator.clipboard.readText()).toBe('Bench 60, 10 reps')
  expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
})

it('explains what to do when copying is refused', async () => {
  const user = userEvent.setup()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
  render(<TellClaude phrase="Bench 60, 10 reps" />)
  await user.click(screen.getByRole('button', { name: 'Copy' }))
  expect(await screen.findByText('Select the text to copy it')).toBeInTheDocument()
})

it('announces a successful copy to screen readers', async () => {
  const user = userEvent.setup()
  render(<TellClaude phrase="What should I train next?" />)
  expect(screen.getByRole('status')).toHaveTextContent('')
  await user.click(screen.getByRole('button', { name: 'Copy' }))
  expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard')
})

it('announces a refused copy to screen readers', async () => {
  const user = userEvent.setup()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
  render(<TellClaude phrase="Bench 60, 10 reps" />)
  await user.click(screen.getByRole('button', { name: 'Copy' }))
  expect(screen.getByRole('status')).toHaveTextContent('Could not copy. Select the text to copy it.')
})
