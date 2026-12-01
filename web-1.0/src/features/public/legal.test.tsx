import { screen, within } from '@testing-library/react'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })

describe.each([
  ['/privacy', 'Privacy notice (sample)', 'Privacy · AI Lift Coach', 'Privacy'],
  ['/terms', 'Terms of use (sample)', 'Terms · AI Lift Coach', 'Terms'],
])('%s', (path, heading, title, tab) => {
  it('is marked as a sample and not legal advice', async () => {
    renderApp(path)
    expect(await h1(heading)).toBeInTheDocument()
    expect(document.title).toBe(title)
    expect(screen.getByRole('note')).toHaveTextContent('Sample text for a demonstration. It is not legal advice')
    expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
  })

  it('shows which of the two is open', async () => {
    renderApp(path)
    await h1(heading)
    const tabs = within(screen.getByRole('navigation', { name: 'Legal pages' }))
    expect(tabs.getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getAllByRole('link')).toHaveLength(2)
  })
})

it('moves between privacy and terms', async () => {
  const { user } = renderApp('/privacy')
  await h1('Privacy notice (sample)')
  await user.click(within(screen.getByRole('navigation', { name: 'Legal pages' })).getByRole('link', { name: 'Terms' }))
  expect(await h1('Terms of use (sample)')).toBeInTheDocument()
})

it('says what the demonstration really keeps', async () => {
  renderApp('/privacy')
  await h1('Privacy notice (sample)')
  const main = screen.getByRole('main')
  expect(main).toHaveTextContent('ai-lift-coach.signed-in')
  expect(main).toHaveTextContent(/held in memory/)
  expect(main).toHaveTextContent(/Do not enter a real password/)
})

it('says the coaching is not medical advice', async () => {
  renderApp('/terms')
  await h1('Terms of use (sample)')
  expect(screen.getByRole('main')).toHaveTextContent(/not medical advice/)
  expect(screen.getByRole('main')).toHaveTextContent(/Nothing is for sale/)
})
