import { cleanup, screen, within } from '@testing-library/react'
import { renderApp } from '../../test/render'
import { DOC_PAGES } from './docs/content'
import { searchDocs } from './docs/search'

const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const tabs = () => within(screen.getByRole('navigation', { name: 'Documentation' }))
const side = () => within(screen.getByRole('navigation', { name: 'Pages' }))
const toc = () => within(screen.getByRole('navigation', { name: 'On this page' }))
const box = () => screen.getByRole('searchbox', { name: 'Search the docs' })
const results = () => within(screen.getByRole('list', { name: 'Search results' }))

it('opens on the introduction with a header, tabs, a sidebar and a page list', async () => {
  renderApp('/docs')
  expect(await h1('Introduction')).toBeInTheDocument()
  expect(document.title).toBe('Introduction · Docs · AI Lift Coach')
  expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()
  expect(tabs().getByRole('link', { name: 'Guides' })).toHaveAttribute('aria-current', 'page')
  expect(side().getByRole('link', { name: 'Introduction' })).toHaveAttribute('aria-current', 'page')
  expect(toc().getAllByRole('link').length).toBeGreaterThan(1)
})

it.each(DOC_PAGES.map((page) => [page.path, page.title]))('%s shows its page, with every section it lists', async (path, title) => {
  renderApp(path)
  expect(await h1(title)).toBeInTheDocument()
  const links = toc().getAllByRole('link')
  const ids = links.map((a) => a.getAttribute('href')!.split('#')[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (const id of ids) {
    expect(document.getElementById(id)?.querySelector('h2')).toBeTruthy()
  }
})

it('says on every page about agents or the API that none of it exists yet', async () => {
  const planned = DOC_PAGES.filter((page) => page.tab === 'api' || page.path === '/docs/connect')
  expect(planned.length).toBeGreaterThan(4)
  for (const page of planned) {
    renderApp(page.path)
    await h1(page.title)
    expect(screen.getByRole('note', { name: 'Planned' })).toHaveTextContent('The backend and MCP server do not exist yet')
    cleanup()
  }
})

it('uses only obviously fake keys and the example domain', () => {
  const text = JSON.stringify(DOC_PAGES)
  for (const key of text.match(/Bearer [\w-]+/g)!) expect(key).toMatch(/^Bearer demo-/)
  for (const url of text.match(/https?:\/\/[^\s"\\]+/g)!) expect(new URL(url).hostname).toBe('example.com')
})

it('changes tab and page, moving the focus to the new page', async () => {
  const { user } = renderApp('/docs')
  await h1('Introduction')
  await user.click(tabs().getByRole('link', { name: 'API reference' }))
  expect(await h1('API overview')).toBeInTheDocument()
  expect(screen.getByRole('main')).toHaveFocus()
  expect(tabs().getByRole('link', { name: 'API reference' })).toHaveAttribute('aria-current', 'page')
  await user.click(side().getByRole('link', { name: 'log_workout' }))
  expect(await h1('log_workout')).toBeInTheDocument()
  expect(tabs().getByRole('link', { name: 'API reference' })).toHaveAttribute('aria-current', 'page')
  expect(document.title).toBe('log_workout · Docs · AI Lift Coach')
  await user.click(tabs().getByRole('link', { name: 'Changelog' }))
  expect(await h1('Changelog')).toBeInTheDocument()
})

it('lists the sidebar pages of the open tab only', async () => {
  renderApp('/docs/api')
  await h1('API overview')
  expect(side().queryByRole('link', { name: 'Introduction' })).toBeNull()
  expect(side().getByRole('link', { name: 'get_workout_history' })).toBeInTheDocument()
})

it('jumps to a section of the page', async () => {
  const { user } = renderApp('/docs')
  await h1('Introduction')
  const link = toc().getAllByRole('link')[1]
  const id = link.getAttribute('href')!.split('#')[1]
  await user.click(link)
  expect(document.getElementById(id)).toHaveFocus()
})

it('opens and closes the page list on small screens', async () => {
  const { user } = renderApp('/docs')
  await h1('Introduction')
  const menu = screen.getByRole('button', { name: 'Pages in Guides' })
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  await user.click(menu)
  expect(menu).toHaveAttribute('aria-expanded', 'true')
  await user.click(side().getByRole('link', { name: 'Log a workout' }))
  await h1('Log a workout')
  expect(screen.getByRole('button', { name: 'Pages in Guides' })).toHaveAttribute('aria-expanded', 'false')
})

it('links to the next and previous page', async () => {
  const { user } = renderApp('/docs')
  await h1('Introduction')
  const pager = within(screen.getByRole('navigation', { name: 'Previous and next' }))
  expect(pager.getAllByRole('link')).toHaveLength(1)
  await user.click(pager.getByRole('link', { name: /Next/ }))
  expect(await h1('Connect your agent')).toBeInTheDocument()
  expect(within(screen.getByRole('navigation', { name: 'Previous and next' })).getAllByRole('link')).toHaveLength(2)
})

it('has a page for unknown docs addresses', async () => {
  const { user } = renderApp('/docs/nothing-here')
  expect(await h1('Docs page not found')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Go to the introduction' }))
  expect(await h1('Introduction')).toBeInTheDocument()
})

describe('searching', () => {
  it('finds words in titles, headings and text', () => {
    expect(searchDocs('deload').map((r) => r.page.path)).toContain('/docs/next-weight')
    expect(searchDocs('log workout')[0].page.title).toMatch(/log.?workout/i)
    expect(searchDocs('  KETTLEBELL ')[0].page.path).toBe('/docs/next-weight')
    expect(searchDocs('zzzz')).toEqual([])
    expect(searchDocs('   ')).toEqual([])
    // Every word must appear.
    expect(searchDocs('deload zzzz')).toEqual([])
  })

  it('shows and counts the results as you type', async () => {
    const { user } = renderApp('/docs')
    await h1('Introduction')
    expect(screen.queryByRole('list', { name: 'Search results' })).toBeNull()
    expect(document.querySelector('kbd')).toHaveTextContent(/K$/)
    await user.type(box(), 'kettlebell')
    expect(document.querySelector('kbd')).toBeNull()
    const count = results().getAllByRole('link').length
    expect(count).toBeGreaterThan(0)
    expect(screen.getByRole('status')).toHaveTextContent(`${count} result${count === 1 ? '' : 's'}`)
  })

  it('opens a result at its section', async () => {
    const { user } = renderApp('/docs')
    await h1('Introduction')
    await user.type(box(), 'kettlebell')
    const first = results().getAllByRole('link')[0]
    const [, id] = first.getAttribute('href')!.split('#')
    await user.click(first)
    expect(await h1('How the next weight is chosen')).toBeInTheDocument()
    expect(document.getElementById(id)).toHaveFocus()
    expect(box()).toHaveValue('')
    expect(screen.queryByRole('list', { name: 'Search results' })).toBeNull()
  })

  it('works from the keyboard', async () => {
    const { user } = renderApp('/docs')
    await h1('Introduction')
    await user.keyboard('{Control>}k{/Control}')
    expect(box()).toHaveFocus()
    await user.keyboard('workout')
    const links = results().getAllByRole('link')
    await user.keyboard('{ArrowDown}')
    expect(links[0]).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(links[1]).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(box()).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(box()).toHaveValue('')
    expect(screen.queryByRole('list', { name: 'Search results' })).toBeNull()
    await user.keyboard('kettlebell{Enter}')
    expect(await h1('How the next weight is chosen')).toBeInTheDocument()
  })

  it('says when nothing matches', async () => {
    const { user } = renderApp('/docs')
    await h1('Introduction')
    await user.type(box(), 'zzzz')
    expect(screen.getByRole('status')).toHaveTextContent('No results for “zzzz”')
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { level: 1, name: 'Introduction' })).toBeInTheDocument()
  })
})

it('says that Plan, Coach and Settings now work', async () => {
  renderApp('/docs')
  expect(await screen.findByRole('heading', { level: 1, name: 'Introduction' })).toBeInTheDocument()
  expect(screen.getByRole('main')).toHaveTextContent('Plan, coach, change history and settings screens.')
})

it('lists them in the changelog', async () => {
  renderApp('/docs/changelog')
  expect(await screen.findByRole('heading', { level: 2, name: '1 December 2026: Plan, Coach and Settings' })).toBeInTheDocument()
})
