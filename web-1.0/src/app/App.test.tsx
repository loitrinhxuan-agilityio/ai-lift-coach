import { render, screen } from '@testing-library/react'
import App from './App'

afterEach(() => window.history.pushState({}, '', '/'))

it('opens on the public landing page', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Know what to lift today')
  expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
})

it('shows the product name in the navigation', () => {
  window.history.pushState({}, '', '/today')
  render(<App />)
  expect(screen.getByRole('navigation', { name: 'Sections' })).toHaveTextContent('AI Lift Coach')
})
