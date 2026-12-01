import { Check, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { AGENT_NAMES, NEVER, PERMISSIONS, type Permission } from './content/access'
import { PlainHeader } from './PlainHeader'
import { PublicPage } from './PublicPage'

function Choice({ permission, checked, onChange }: { permission: Permission; checked: boolean; onChange(checked: boolean): void }) {
  const id = useId()
  return (
    <li>
      {/* The whole row ticks the box, so it is easy to hit. */}
      <label className={`flex min-h-11 items-start gap-3 py-3 ${permission.required ? '' : 'cursor-pointer'}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={permission.required}
          aria-labelledby={`${id}-name`}
          aria-describedby={`${id}-text`}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={`flex size-6 shrink-0 items-center justify-center rounded-md border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-text peer-disabled:opacity-60 ${checked ? 'border-text bg-text text-bg' : 'border-muted'}`}
        >
          {checked && <Check className="size-4" />}
        </span>
        <span className="min-w-0 flex-1">
          <span id={`${id}-name`} className="block text-sm leading-6 font-semibold">{permission.label}</span>
          <span id={`${id}-text`} className="mt-0.5 block text-sm text-text-2">{permission.text}</span>
        </span>
      </label>
    </li>
  )
}

/** What was decided, said where the question was. */
function Answer({ agent, allowed }: { agent: string; allowed: Permission[] | null }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <Card className="mt-4 md:p-6">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold focus:outline-none">
        {allowed ? 'Allowed, in this preview only' : 'Access refused'}
      </h2>
      {allowed ? (
        <>
          <p className="mt-2 text-sm leading-relaxed text-text-2">
            Nothing was connected and no key was made. In the planned product, {agent} could now:
          </p>
          <ul aria-label="Allowed" className="mt-3 divide-y divide-line border-y border-line text-sm">
            {allowed.map((permission) => (
              <li key={permission.id} className="flex items-center gap-3 py-3">
                <Check aria-hidden className="size-4 shrink-0 text-good" />
                {permission.label}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-text-2">
          Nothing was connected. In the planned product, {agent} would get no key and see nothing.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link to="/today" className={PRIMARY}>Go to Today</Link>
        <Link to="/connector" className={`${TEXT_LINK} underline`}>Start again</Link>
      </div>
    </Card>
  )
}

/** The approval an agent will need. A preview: no agent is asking and nothing is granted. */
export function ConsentPage() {
  // Only a known choice is named: the address can say anything.
  const [params] = useSearchParams()
  const agent = AGENT_NAMES[params.get('agent') === 'other' ? 'other' : 'claude'].inSentence
  const [ticked, setTicked] = useState(() => new Set(PERMISSIONS.filter((p) => p.on).map((p) => p.id)))
  const [answer, setAnswer] = useState<'allowed' | 'refused' | null>(null)

  const tick = (id: Permission['id'], on: boolean) =>
    setTicked((now) => {
      const next = new Set(now)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  return (
    <PublicPage title="Approve access · AI Lift Coach" header={<PlainHeader />}>
      <div className="mx-auto w-full max-w-xl px-4 pt-2 pb-16 md:pt-8">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] text-balance md:text-[32px]">
          Allow {agent} to use your training log?
        </h1>
        <p role="note" className="mt-4 rounded-xl bg-tint-warn p-4 text-sm leading-relaxed">
          <strong className="font-semibold">Preview only:</strong> no agent is asking, and nothing will connect. The backend and MCP server do not exist yet.
        </p>

        {answer ? (
          <Answer agent={agent} allowed={answer === 'allowed' ? PERMISSIONS.filter((p) => ticked.has(p.id)) : null} />
        ) : (
          <Card className="mt-4 md:p-6">
            <fieldset>
              <legend className="text-sm font-medium">It would be able to</legend>
              <ul className="mt-1 divide-y divide-line">
                {PERMISSIONS.map((permission) => (
                  <Choice key={permission.id} permission={permission} checked={ticked.has(permission.id)} onChange={(on) => tick(permission.id, on)} />
                ))}
              </ul>
            </fieldset>

            <div className="mt-2 border-t border-line pt-4">
              <h2 className="text-sm font-medium">It could never</h2>
              <ul aria-label="Never allowed" className="mt-2 space-y-2 text-sm text-text-2">
                {NEVER.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <X aria-hidden className="size-4 shrink-0 text-muted" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Both answers are as easy to reach; neither is pressed for you. */}
            <div className="mt-5 grid gap-2 border-t border-line pt-5 min-[420px]:grid-cols-2">
              <button type="button" className={OUTLINE} onClick={() => setAnswer('refused')}>Don’t allow</button>
              <button type="button" className={PRIMARY} onClick={() => setAnswer('allowed')}>Allow access</button>
            </div>
          </Card>
        )}
      </div>
    </PublicPage>
  )
}
