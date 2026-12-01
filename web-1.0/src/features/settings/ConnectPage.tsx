import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '../../data/useQuery'
import type { Access } from '../../domain/types'
import { PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { Notice } from '../../ui/Messages'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { KeyOnce } from './KeyOnce'
import { NameForm } from './NameForm'

const HEADING = 'text-lg leading-snug font-medium'

export function ConnectPage() {
  const query = useQuery((s) => s.listAccess())
  return (
    <div className="max-w-xl space-y-4">
      <PageHeader back={{ to: '/settings/agents', label: 'Your agents' }} title="Connect an agent" />
      <QueryState query={query}>{(access) => <Connect agents={access.filter((a) => a.kind === 'agent')} />}</QueryState>
      <Link to="/connector" className={TEXT_LINK}>See how an agent asks for access</Link>
    </div>
  )
}

function Connect({ agents }: { agents: Access[] }) {
  const [notice, setNotice] = useState('')
  const [adding, setAdding] = useState(false)
  const [made, setMade] = useState<{ name: string; secret: string } | null>(null)
  const [finished, setFinished] = useState(false)

  const cancel = () => {
    setAdding(false)
    setFinished(true)
  }

  const done = () => {
    setMade(null)
    setAdding(false)
    setNotice('')
    setFinished(true)
  }

  return (
    <>
      <Notice quiet text={notice} />
      <Card className="space-y-3">
        {made ? (
          <>
            <h2 className={HEADING}>{`Give ${made.name} its key`}</h2>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-text-2">
              <li>Copy the key below.</li>
              <li>Paste it into your agent’s connection settings.</li>
              <li>Ask the agent what you should lift today.</li>
            </ol>
            <p className="text-sm text-muted">In this demo no real agent is contacted.</p>
            <KeyOnce {...made} announce={setNotice} onDone={done} />
          </>
        ) : agents.length > 0 && !adding ? (
          <Added agents={agents} focus={finished} onAdd={() => setAdding(true)} />
        ) : (
          <>
            <h2 className={HEADING}>Name your agent</h2>
            <p className="text-sm text-text-2">Your agent logs what you tell it and reads your history. It gets its own key, which you can revoke at any time.</p>
            <NameForm kind="agent" label="Agent name" submit="Make its key" onMade={setMade} onCancel={adding ? cancel : undefined} />
          </>
        )}
      </Card>
    </>
  )
}

/** Who is already there. */
function Added({ agents, focus, onAdd }: { agents: Access[]; focus: boolean; onAdd(): void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [only] = agents
  const single = agents.length === 1
  const heard = (agent: Access) => (agent.lastHeard ? `Last heard ${agent.lastHeard}` : 'Not heard from yet')

  useEffect(() => {
    if (focus) heading.current?.focus()
  }, [focus])

  return (
    <>
      <h2 ref={heading} tabIndex={-1} className={HEADING}>
        {single ? `${only.name} is ${only.lastHeard ? 'connected' : 'added'}` : `${agents.length} agents added`}
      </h2>
      <ul className="space-y-2">
        {agents.map((agent) => (
          // Green only for an agent that has actually been heard from.
          <li key={agent.id} className={`rounded-xl p-3 text-sm ${agent.lastHeard ? 'bg-tint-good text-good' : 'bg-surface-2 text-text-2'}`}>
            {!single && <span className="block font-semibold">{agent.name}</span>}{' '}
            <span>{heard(agent)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-stretch gap-1">
        <Link to="/today" className={PRIMARY}>Go to Today</Link>
        <button type="button" className={`cursor-pointer ${TEXT_LINK}`} onClick={onAdd}>Add another agent</button>
      </div>
    </>
  )
}
