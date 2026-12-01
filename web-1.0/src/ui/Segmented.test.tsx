import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Segmented } from './Segmented'

it('shows the current option and reports a choice', async () => {
  const onChange = vi.fn()
  render(<Segmented label="Side" value="front" onChange={onChange} options={[{ value: 'front', label: 'Front' }, { value: 'back', label: 'Back' }]} />)
  expect(screen.getByRole('group', { name: 'Side' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Front' })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(onChange).toHaveBeenCalledWith('back')
})
