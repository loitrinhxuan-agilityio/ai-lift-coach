import { render, screen } from '@testing-library/react'
import { QueryState } from './States'

it('shows loading, an error, or the content', () => {
  const content = (name: string) => <p>Hello {name}</p>
  const { rerender } = render(<QueryState query={{ status: 'loading' }}>{content}</QueryState>)
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  rerender(<QueryState query={{ status: 'error', error: new Error('boom') }}>{content}</QueryState>)
  expect(screen.getByRole('alert')).toHaveTextContent('boom')
  rerender(<QueryState query={{ status: 'ready', data: 'Sam' }}>{content}</QueryState>)
  expect(screen.getByText('Hello Sam')).toBeInTheDocument()
})
