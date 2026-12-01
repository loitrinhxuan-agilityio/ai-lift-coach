import { ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useQuery } from '../data/useQuery'
import { signOut } from '../features/public/auth'

const LINKS: [string, string][] = [
  ['Your plan', '/plan'],
  ['Coach', '/coach'],
  ['Your agents', '/settings/agents'],
  ['What changed', '/activity'],
  ['Settings', '/settings'],
  ['Appearance', '/settings/appearance'],
  ['Subscription', '/settings/subscription'],
  ['Contact us', '/contact'],
]

const ROW = 'flex w-full items-center justify-between gap-3 border-t border-line py-2.5 text-left text-sm font-semibold max-md:min-h-11'

export function AccountMenu() {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const profile = useQuery((s) => s.getProfile())
  const name = profile.status === 'ready' ? profile.data.name : ''
  const access = useQuery((s) => s.listAccess())
  const connected = access.status === 'ready' && access.data.some((a) => a.kind === 'agent' && a.lastHeard)

  useEffect(() => setOpen(false), [location])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onDown = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label="Account"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-9 max-md:size-11 cursor-pointer items-center justify-center rounded-full bg-tint-warn text-sm font-semibold hover:bg-surface-2"
      >
        {name.slice(0, 1)}
        {/* Only while an agent is connected; the sidebar and Your agents say so in words. */}
        {connected && <span aria-hidden className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-bg bg-good" />}
      </button>
      {open && (
        <div className="absolute top-12 right-0 z-30 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface p-4 shadow-2xl">
          <p className="pb-3 font-semibold">{name}</p>
          <ul>
            {LINKS.map(([label, to]) => (
              <li key={to}>
                <Link to={to} onClick={() => setOpen(false)} className={ROW}>
                  {label}
                  <ChevronRight aria-hidden className="size-4 text-muted" />
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  signOut()
                  navigate('/')
                }}
                className={`${ROW} cursor-pointer`}
              >
                Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
