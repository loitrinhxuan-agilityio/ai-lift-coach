import { render, screen } from '@testing-library/react'
import { LineChart } from './LineChart'

it('says so when there is nothing to draw', () => {
  render(<LineChart label="Squat" unit="kg" points={[]} />)
  expect(screen.getByText('No history yet')).toBeInTheDocument()
  expect(screen.queryByRole('img')).toBeNull()
})

it.each([[[100]], [[80, 80, 80]], [[60, 70]]])('draws %j without broken coordinates', (values) => {
  const { container } = render(
    <LineChart label="Squat" unit="kg" points={values.map((value, i) => ({ label: `${i}`, value }))} />,
  )
  expect(screen.getByRole('img', { name: 'Squat' })).toBeInTheDocument()
  expect(container.innerHTML).not.toContain('NaN')
  expect(container.innerHTML).not.toContain('Infinity')
  expect(container.querySelectorAll('circle')).toHaveLength(values.length)
})
