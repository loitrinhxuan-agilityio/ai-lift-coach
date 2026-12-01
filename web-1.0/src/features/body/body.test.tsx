import { screen, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const region = (name: string) => within(screen.getByRole('region', { name }))
const link = (name: RegExp) => screen.getByRole('link', { name })

it('shows the latest of each measure with its date and change', async () => {
  renderApp('/body')
  expect(await h1('Body')).toBeInTheDocument()
  expect(link(/^Weight/)).toHaveTextContent('82.2 kg')
  expect(link(/^Weight/)).toHaveTextContent('30 Nov')
  expect(link(/^Body fat 19%/)).toHaveTextContent('Down 1% since 19 Oct')
  expect(link(/^Fat mass/)).toHaveAttribute('href', '/body/metrics/fat-mass')
  expect(link(/Left knee/)).toHaveAttribute('href', '/body/aches/left-knee')
  expect(link(/Body fat to 16%/)).toHaveAttribute('href', '/goals/body-fat')
  expect(link(/All scans and readings/)).toHaveAttribute('href', '/body/scans')
})

describe('one measure', () => {
  const rows = () => region('Readings').getAllByRole('listitem')

  it('has tabs, a range and every reading', async () => {
    const { user } = renderApp('/body/metrics/weight')
    expect(await h1('Weight')).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Measures' })).getByRole('link', { name: 'Waist' })).toHaveAttribute('href', '/body/metrics/waist')
    expect(rows()).toHaveLength(13)
    await user.click(within(screen.getByRole('group', { name: 'Range' })).getByRole('button', { name: '1 mo' }))
    expect(rows()).toHaveLength(5)
    expect(screen.getByRole('img', { name: 'Weight' }).querySelectorAll('circle')).toHaveLength(5)
  })

  it('fixes a reading, and Today follows', async () => {
    const { service, user } = renderApp('/body/metrics/weight')
    await h1('Weight')
    await user.click(screen.getByRole('button', { name: 'Fix the reading of 30 Nov' }))
    const field = screen.getByRole('spinbutton', { name: 'Weight on 30 Nov, in kg' })
    expect(field).toHaveFocus()
    await user.clear(field)
    await user.type(field, '81.9')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('81.9 kg')).toBeInTheDocument()
    expect((await service.listBodyReadings()).at(-1)!.weightKg).toBe(81.9)
  })

  it('refuses a value out of range and keeps the form', async () => {
    const { user } = renderApp('/body/metrics/weight')
    await h1('Weight')
    await user.click(screen.getByRole('button', { name: 'Fix the reading of 30 Nov' }))
    await user.clear(screen.getByRole('spinbutton'))
    await user.type(screen.getByRole('spinbutton'), '5')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('between 30 and 300')
    expect(screen.getByRole('spinbutton')).toBeInTheDocument()
  })

  it('asks before deleting a reading', async () => {
    const { user } = renderApp('/body/metrics/weight')
    await h1('Weight')
    await user.click(screen.getByRole('button', { name: 'Delete the reading of 30 Nov' }))
    expect(screen.getByText('Delete 82.2 kg from 30 Nov?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep it' }))
    expect(rows()).toHaveLength(13)
    await user.click(screen.getByRole('button', { name: 'Delete the reading of 30 Nov' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await screen.findByText('82.4 kg on 23 Nov · Claude')
    expect(rows()).toHaveLength(12)
  })

  it('cannot edit a calculated measure', async () => {
    renderApp('/body/metrics/fat-mass')
    await h1('Fat mass')
    expect(screen.queryByRole('button', { name: /Fix the reading/ })).toBeNull()
    expect(screen.getByText(/Calculated here/)).toBeInTheDocument()
  })

  it('says when there are no readings or no such measure', async () => {
    const memory = createMemoryService()
    renderApp('/body/metrics/weight', { service: { ...memory, listBodyReadings: async () => [] } })
    await h1('Weight')
    expect(screen.getByText('No readings yet')).toBeInTheDocument()
  })

  it('says when a measure is unknown', async () => {
    renderApp('/body/metrics/nope')
    expect(await h1('Measure not found')).toBeInTheDocument()
  })
})

it('lists every day of readings and removes one', async () => {
  const { user } = renderApp('/body/scans')
  expect(await h1('Scans and readings')).toBeInTheDocument()
  expect(region('All readings').getAllByRole('link')).toHaveLength(13)
  await user.click(region('All readings').getByRole('link', { name: /30 Nov/ }))
  expect(await h1('Body scan')).toBeInTheDocument()
  expect(screen.getByRole('main')).toHaveTextContent('15.6 kg')
  await user.click(screen.getByRole('button', { name: 'Delete these readings' }))
  await user.click(screen.getByRole('button', { name: 'Delete' }))
  expect(await h1('Scans and readings')).toBeInTheDocument()
  expect(region('All readings').getAllByRole('link')).toHaveLength(12)
})

it('shows how an ache has changed', async () => {
  renderApp('/body/aches/left-knee')
  expect(await h1('Left knee')).toBeInTheDocument()
  expect(region('Entries').getAllByRole('listitem')).toHaveLength(4)
  expect(screen.getByText('Only on stairs.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
})

it.each([['/body/scans/nope', 'Readings not found'], ['/body/aches/nope', 'Ache not found']])('handles %s', async (path, title) => {
  renderApp(path)
  expect(await h1(title)).toBeInTheDocument()
})
