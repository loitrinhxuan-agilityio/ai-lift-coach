import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { PRIMARY } from '../../ui/buttons'
import { isSignedIn } from './auth'
import { Brand } from './Brand'
import { COLUMN, NAV_LINK } from './styles'

const LINKS: [name: string, to: string][] = [
  ['How it works', '/#how'],
  ['Features', '/#features'],
  ['Pricing', '/#pricing'],
  ['Docs', '/docs'],
]

/** The header of the front page and the pages around it. Below 1024px the links fold into a menu. */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const signedIn = isSignedIn()

  useEffect(() => setOpen(false), [location])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const Icon = open ? X : Menu

  return (
    <header className="border-b border-line">
      <div className={`${COLUMN} flex flex-wrap items-center gap-x-10 py-2.5`}>
        <Brand />
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
          className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-surface-2 lg:hidden"
        >
          <Icon aria-hidden className="size-4" />
          Menu
        </button>
        <div id="site-menu" className={`${open ? 'flex' : 'hidden'} w-full flex-col pt-2 pb-1 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:p-0`}>
          <nav aria-label="Site">
            <ul className="flex flex-col divide-y divide-line border-t border-line lg:flex-row lg:gap-7 lg:divide-y-0 lg:border-t-0">
              {LINKS.map(([name, to]) => (
                <li key={to}>
                  <Link to={to} onClick={() => setOpen(false)} className={NAV_LINK}>{name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 lg:ml-auto lg:border-t-0 lg:pt-0">
            {signedIn ? (
              <Link to="/today" className={PRIMARY}>Open the app</Link>
            ) : (
              <>
                <Link to="/signin" className={NAV_LINK}>Sign in</Link>
                <Link to="/signup" className={PRIMARY}>Create account</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
