import { Search } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { plural } from '../../../domain/format'
import { INPUT } from '../form'
import { searchDocs } from './search'
import { Breakable } from './text'

const SHORTCUT = /Mac|iP(hone|ad|od)/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

/** Searches the sample pages as you type. Arrow keys walk the results; Enter opens the first. */
export function DocsSearch({ className = '' }: { className?: string }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const id = useId()
  const listId = useId()
  const results = searchDocs(query)
  const asked = query.trim()
  const showing = open && asked !== ''
  const found = results.length > 0 ? plural(results.length, 'result') : `No results for “${asked}”`

  // Arriving anywhere closes the search.
  useEffect(() => {
    setQuery('')
    setOpen(false)
  }, [location])

  useEffect(() => {
    const shortcut = (event: globalThis.KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      input.current?.focus()
      setOpen(true)
    }
    const away = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', shortcut)
    document.addEventListener('mousedown', away)
    document.addEventListener('focusin', away)
    return () => {
      document.removeEventListener('keydown', shortcut)
      document.removeEventListener('mousedown', away)
      document.removeEventListener('focusin', away)
    }
  }, [])

  const onKeyDown = (event: KeyboardEvent) => {
    const links = [...root.current!.querySelectorAll<HTMLAnchorElement>('ul a')]
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      setQuery('')
      input.current?.focus()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      links[Math.min(at + 1, links.length - 1)]?.focus()
    } else if (event.key === 'ArrowUp' && at >= 0) {
      event.preventDefault()
      ;(at === 0 ? input.current : links[at - 1])?.focus()
    } else if (event.key === 'Enter' && event.target === input.current) {
      event.preventDefault()
      if (results[0]) navigate(results[0].to)
    }
  }

  return (
    <div ref={root} role="search" onKeyDown={onKeyDown} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">Search the docs</label>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
      <input
        ref={input}
        id={id}
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Search the docs"
        aria-controls={showing ? listId : undefined}
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        className={`${INPUT} pl-10! text-sm! placeholder:text-muted md:pr-20!`}
      />
      {!query && (
        <kbd aria-hidden className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-line-strong px-1.5 py-0.5 font-sans text-xs text-muted md:block">{SHORTCUT}</kbd>
      )}
      <p role="status" className="sr-only">{showing ? found : ''}</p>
      {showing && (
        <div id={listId} className="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(26rem,70dvh)] overflow-y-auto rounded-2xl border border-line-strong bg-surface p-2 shadow-2xl">
          {results.length === 0 ? (
            <p aria-hidden className="px-3 py-2 text-sm text-muted">{found}</p>
          ) : (
            <ul aria-label="Search results">
              {results.map(({ page, section, to }) => (
                <li key={to}>
                  <Link to={to} className="flex min-h-11 flex-col justify-center rounded-xl px-3 py-2 hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:-outline-offset-2">
                    <span className="text-sm font-medium"><Breakable>{page.title}</Breakable></span>
                    <span className="text-xs text-muted">{section ? section.title : page.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
