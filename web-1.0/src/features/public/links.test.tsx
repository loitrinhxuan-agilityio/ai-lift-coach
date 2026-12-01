import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderApp } from '../../test/render'
import { DOC_PAGES } from './docs/content'

const PUBLIC = [
  '/', '/signin', '/signup', '/privacy', '/terms', '/contact', '/connector', '/consent',
  ...DOC_PAGES.map((page) => page.path), '/docs/nothing-here',
]

const settle = async () => {
  await screen.findByRole('heading', { level: 1 })
  await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
}

it('every link on a public page goes somewhere real', async () => {
  const found = new Set<string>()
  for (const path of PUBLIC) {
    renderApp(path)
    await settle()
    for (const link of document.querySelectorAll('a')) {
      const href = link.getAttribute('href')!
      // Nothing leaves the app.
      expect(href).toMatch(/^[/#]/)
      // The skip link of the missing page stays on the missing page.
      if (path !== '/docs/nothing-here' || !href.startsWith('#')) found.add(href.startsWith('#') ? `${path}${href}` : href)
    }
    cleanup()
  }
  expect(found.size).toBeGreaterThan(30)
  for (const href of found) {
    renderApp(href)
    await settle()
    const heading = screen.getByRole('heading', { level: 1 }).textContent!
    expect([href, heading]).not.toEqual([href, expect.stringMatching(/not found|Coming/i)])
    const hash = href.split('#')[1]
    if (hash) expect([href, document.getElementById(hash)]).not.toEqual([href, null])
    cleanup()
  }
}, 30_000)

it.each(PUBLIC)('%s names its tab and has one h1', async (path) => {
  renderApp(path)
  await settle()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(document.title).toMatch(/AI Lift Coach/)
})
