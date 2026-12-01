import { Apple, ChevronRight, Dumbbell, House, KeyRound, Settings, Sparkle, Target, TrendingUp, PersonStanding, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useQuery } from '../data/useQuery'
import { suggestedPhrase } from '../features/today/dashboard/phrase'

const SECTIONS: [string, string, LucideIcon][] = [
  ['Today', '/today', House],
  ['Training', '/training', Dumbbell],
  ['Food', '/food', Apple],
  ['Body', '/body', PersonStanding],
  ['Goals', '/goals', Target],
]
const TOOLS: [string, string, LucideIcon][] = [
  ['Your agents', '/settings/agents', KeyRound],
  ['Coach', '/coach', TrendingUp],
  ['Settings', '/settings', Settings],
]

// Phone: label under the icon. Icon rail: label for screen readers only. Sidebar: label beside the icon.
const ITEM =
  'flex w-full flex-col items-center gap-1 rounded-3xl px-1 py-2 text-xs text-muted hover:text-text md:justify-center md:rounded-xl md:py-2.5 xl:flex-row xl:justify-start xl:gap-3.5 xl:px-3 xl:text-[13.5px] xl:text-text-2'
const LABEL = 'md:sr-only xl:not-sr-only'
const ACTIVE = 'bg-surface-2 font-semibold text-text!'

function Item({ name, to, Icon, end = false }: { name: string; to: string; Icon: LucideIcon; end?: boolean }) {
  return (
    <li className="flex-1 md:flex-none">
      <NavLink to={to} end={end} title={name} className={({ isActive }) => `${ITEM} ${isActive ? ACTIVE : ''}`}>
        <Icon aria-hidden className="size-5 shrink-0" />
        <span className={LABEL}>{name}</span>
      </NavLink>
    </li>
  )
}

/** Copies the same phrase Today shows for this point of the day. */
function AskClaude() {
  const query = useQuery(async (s) => {
    const [day, sessions, exercises] = await Promise.all([s.getDay(), s.listSessions(), s.listExercises()])
    return suggestedPhrase(day, sessions, exercises)
  })
  const phrase = query.status === 'ready' ? query.data : null
  const [result, setResult] = useState<{ phrase: string; ok: boolean } | null>(null)
  const label = !result ? 'Ask Claude' : result.ok ? 'Copied' : 'Copy failed'

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 2500)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    if (!phrase) return
    try {
      await navigator.clipboard.writeText(phrase)
      setResult({ phrase, ok: true })
    } catch {
      setResult({ phrase, ok: false })
    }
  }

  return (
    <li>
      <button type="button" onClick={copy} disabled={!phrase} title={phrase ? `Copy: ${phrase}` : undefined} className={`${ITEM} cursor-pointer`}>
        <Sparkle aria-hidden className="size-5 shrink-0" />
        <span className={LABEL}>{label}</span>
      </button>
      <p
        role="status"
        className={result ? 'fixed bottom-24 left-20 z-40 max-w-xs rounded-xl border border-line bg-surface-2 p-3 text-sm shadow-2xl xl:left-68' : 'sr-only'}
      >
        {result && (result.ok ? `Copied: “${result.phrase}”` : `Could not copy. Type: “${result.phrase}”`)}
      </p>
    </li>
  )
}

export function Nav() {
  const access = useQuery((s) => s.listAccess())
  const agent = access.status === 'ready' ? access.data.find((a) => a.kind === 'agent') : undefined

  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-4 bottom-4 z-20 rounded-[30px] border border-line bg-surface-2 p-1 shadow-[0_10px_28px_-12px_rgb(0_0_0/0.5)] md:inset-y-0 md:right-auto md:left-0 md:flex md:w-16.5 md:flex-col md:overflow-y-auto md:rounded-none md:border-y-0 md:border-l-0 md:bg-surface md:p-2 md:shadow-none xl:w-63.5 xl:p-4.5"
    >
      <p className="hidden items-center gap-3 pt-3 pb-6 font-semibold md:flex md:justify-center xl:justify-start xl:px-3">
        <Dumbbell aria-hidden className="size-5 shrink-0" />
        <span className="sr-only xl:not-sr-only">AI Lift Coach</span>
      </p>
      <ul className="flex gap-1 md:flex-col">
        {SECTIONS.map(([name, to, Icon]) => (
          <Item key={to} name={name} to={to} Icon={Icon} />
        ))}
      </ul>
      <p className="mt-6 hidden px-3 pb-2 text-xs text-muted xl:block">Tools</p>
      <ul className="mt-3 hidden flex-col gap-1 border-t border-line pt-3 md:flex xl:mt-0 xl:border-t-0 xl:pt-0">
        <AskClaude />
        {TOOLS.map(([name, to, Icon]) => (
          <Item key={to} name={name} to={to} Icon={Icon} end={to === '/settings'} />
        ))}
      </ul>
      {access.status === 'ready' && (
        <Link to={agent ? '/settings/agents' : '/connect'} className="mt-auto hidden items-center gap-2.5 rounded-xl bg-surface-2 p-2.5 text-xs hover:bg-line xl:flex">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-tint-warn">
            <Sparkle aria-hidden className="size-3.5 text-muscle" />
          </span>
          <span className="flex-1">
            <span className="block font-semibold">{!agent ? 'No agent connected' : `${agent.name} is ${agent.lastHeard ? 'connected' : 'added'}`}</span>
            <span className="text-muted">{!agent ? 'Connect one' : agent.lastHeard ? `Last heard ${agent.lastHeard}` : 'Not heard from yet'}</span>
          </span>
          <ChevronRight aria-hidden className="size-3.5 text-muted" />
        </Link>
      )}
    </nav>
  )
}
