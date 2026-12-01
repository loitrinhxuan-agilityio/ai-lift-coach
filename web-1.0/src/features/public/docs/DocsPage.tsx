import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { PRIMARY, TEXT_LINK } from '../../../ui/buttons'
import { Brand } from '../Brand'
import { PublicPage } from '../PublicPage'
import { SiteFooter } from '../SiteFooter'
import { COLUMN, NAV_LINK } from '../styles'
import { DocBlock } from './Blocks'
import { DOC_PAGES, TABS, type DocPage, type DocTab } from './content'
import { DocsSearch } from './DocsSearch'
import { Breakable } from './text'

function Header({ tab }: { tab: DocTab }) {
  return (
    <header className="border-b border-line">
      <div className={COLUMN}>
        {/* On phones the search takes a row of its own. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2.5 md:gap-x-6">
          <div className="flex items-center gap-2.5">
            <Brand />
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-text-2">Docs</span>
          </div>
          <DocsSearch className="order-last w-full md:order-none md:w-auto md:max-w-md md:flex-1" />
          <Link to="/today" className={`ml-auto ${NAV_LINK}`}>Demo app</Link>
        </div>
        <nav aria-label="Documentation" className="mt-1">
          <ul className="flex flex-wrap gap-x-6">
            {TABS.map((item) => (
              <li key={item.tab}>
                <Link
                  to={item.to}
                  aria-current={item.tab === tab ? 'page' : undefined}
                  className="flex min-h-11 items-center border-b-2 border-transparent text-sm font-medium text-muted hover:text-text aria-[current=page]:border-text aria-[current=page]:text-text"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

/** The pages of the open tab. A button folds it away below 1024px. */
function Sidebar({ tab, path }: { tab: DocTab; path: string }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const menu = useId()
  const pages = DOC_PAGES.filter((page) => page.tab === tab)
  const groups = [...new Set(pages.map((page) => page.group))]
  useEffect(() => setOpen(false), [location])

  return (
    <div className="shrink-0 pt-4 lg:w-60 lg:border-r lg:border-line lg:py-8 lg:pr-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menu}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-line-strong px-4 text-sm font-semibold hover:bg-surface-2 lg:hidden"
      >
        Pages in {TABS.find((item) => item.tab === tab)!.name}
        <ChevronDown aria-hidden className={`size-4 ${open ? 'rotate-180' : ''}`} />
      </button>
      <nav id={menu} aria-label="Pages" className={`${open ? 'block' : 'hidden'} lg:sticky lg:top-6 lg:block`}>
        {groups.map((group) => (
          <div key={group} className="mt-5 first:mt-4 lg:first:mt-0">
            <p className="px-3 pb-1 text-xs text-muted">{group}</p>
            <ul aria-label={group}>
              {pages.filter((page) => page.group === group).map((page) => (
                <li key={page.path}>
                  <Link
                    to={page.path}
                    onClick={() => setOpen(false)}
                    aria-current={page.path === path ? 'page' : undefined}
                    className="flex min-h-11 items-center rounded-xl px-3 py-1.5 text-sm text-text-2 hover:text-text aria-[current=page]:bg-surface-2 aria-[current=page]:font-semibold aria-[current=page]:text-text lg:min-h-9"
                  >
                    <span className="min-w-0"><Breakable>{page.title}</Breakable></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}

function Pager({ page }: { page: DocPage }) {
  const pages = DOC_PAGES.filter((other) => other.tab === page.tab)
  const at = pages.indexOf(page)
  const previous = pages[at - 1]
  const next = pages[at + 1]
  if (!previous && !next) return null
  const LINK = 'flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-medium hover:border-line-strong'

  return (
    <nav aria-label="Previous and next" className="mt-4 flex flex-wrap justify-between gap-3 border-t border-line pt-5">
      {previous && (
        <Link to={previous.path} className={LINK}>
          <ArrowLeft aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0"><span className="text-muted">Previous: </span><Breakable>{previous.title}</Breakable></span>
        </Link>
      )}
      {next && (
        <Link to={next.path} className={`ml-auto ${LINK}`}>
          <span className="min-w-0"><span className="text-muted">Next: </span><Breakable>{next.title}</Breakable></span>
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </Link>
      )}
    </nav>
  )
}

function Article({ page }: { page: DocPage }) {
  const { hash } = useLocation()
  return (
    // The list of sections follows the heading, and moves to the right on wide screens.
    <article className="py-6 lg:py-8 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:grid-rows-[auto_1fr] xl:gap-x-10">
      <div className="xl:col-start-1">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] break-words md:text-4xl"><Breakable>{page.title}</Breakable></h1>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-text-2">{page.summary}</p>
        {page.planned && (
          <p role="note" aria-label="Planned" className="mt-4 rounded-xl bg-tint-warn p-4 text-sm leading-relaxed">
            <strong className="font-semibold">Planned design.</strong> The backend and MCP server do not exist yet, so no agent can connect to or call anything.
          </p>
        )}
      </div>
      <nav aria-label="On this page" className="mt-6 border-y border-line py-3 xl:sticky xl:top-6 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:self-start xl:border-0 xl:py-0">
        <p className="text-xs text-muted">On this page</p>
        {/* Side by side until it has a column of its own. */}
        <ul className="mt-1 flex flex-wrap gap-x-6 xl:block">
          {page.sections.map((section) => (
            <li key={section.id}>
              <Link
                to={`${page.path}#${section.id}`}
                aria-current={hash === `#${section.id}` ? 'location' : undefined}
                className="flex min-h-11 items-center text-sm text-text-2 underline-offset-4 hover:text-text hover:underline aria-[current=location]:font-semibold aria-[current=location]:text-text xl:min-h-8 xl:py-1.5 xl:leading-snug"
              >
                <Breakable>{section.title}</Breakable>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0 xl:col-start-1">
        {page.sections.map((section) => (
          <section key={section.id} id={section.id} tabIndex={-1} aria-labelledby={`${section.id}-title`} className="space-y-4 py-6 focus:outline-none">
            <h2 id={`${section.id}-title`} className="text-xl font-semibold tracking-[-0.01em] break-words md:text-2xl"><Breakable>{section.title}</Breakable></h2>
            {section.blocks.map((block, i) => <DocBlock key={`${page.path}-${i}`} block={block} />)}
          </section>
        ))}
        <Pager page={page} />
      </div>
    </article>
  )
}

export function DocsPage() {
  const path = useLocation().pathname.replace(/\/+$/, '')
  const page = DOC_PAGES.find((other) => other.path === path)
  const tab = page?.tab ?? (path.startsWith('/docs/api') ? 'api' : 'guides')

  return (
    <PublicPage
      title={`${page?.title ?? 'Page not found'} · Docs · AI Lift Coach`}
      header={<Header tab={tab} />}
      side={<Sidebar tab={tab} path={path} />}
      footer={<SiteFooter />}
    >
      {page ? (
        <Article key={page.path} page={page} />
      ) : (
        <div className="py-8">
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.025em]">Docs page not found</h1>
          <p className="mt-3 text-base text-text-2">That address does not match a page.</p>
          <Link to="/docs" className={`mt-5 ${PRIMARY}`}>Go to the introduction</Link>
          <br />
          <Link to="/" className={`${TEXT_LINK} mt-2 underline`}>Back to the front page</Link>
        </div>
      )}
    </PublicPage>
  )
}
