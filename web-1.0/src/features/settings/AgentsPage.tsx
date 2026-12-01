import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { formatDay } from '../../domain/format'
import type { Access } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Confirm } from '../../ui/Confirm'
import { ErrorNote, errorText, Notice } from '../../ui/Messages'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { KeyOnce } from './KeyOnce'
import { NameForm } from './NameForm'

const facts = ({ kind, addedOn, keyHint, lastHeard }: Access) =>
  kind === 'agent'
    ? `Added ${formatDay(addedOn)} · ${lastHeard ? `last heard ${lastHeard}` : 'not heard from yet'}`
    : `${keyHint} · made ${formatDay(addedOn)} · ${lastHeard ? `used ${lastHeard}` : 'not used yet'}`

export function AgentsPage() {
  const query = useQuery((s) => s.listAccess())
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={{ to: '/settings', label: 'Settings' }} title="Your agents" meta="Who may read and change your log" />
      <QueryState query={query}>{(access) => <Agents access={access} />}</QueryState>
    </div>
  )
}

function Agents({ access }: { access: Access[] }) {
  const [notice, setNotice] = useState('')
  const [mode, setMode] = useState<'list' | 'naming' | 'closed'>('list')
  const [made, setMade] = useState<{ name: string; secret: string } | null>(null)
  const agents = access.filter((a) => a.kind === 'agent')
  const keys = access.filter((a) => a.kind === 'key')
  const close = () => {
    setMade(null)
    setNotice('')
    setMode('closed')
  }

  return (
    <>
      <Notice quiet text={notice} />
      <Group title="Connected agents" list={agents} empty="No agent connected." announce={setNotice}>
        <Link to="/connect" className={PRIMARY}>Connect an agent</Link>
      </Group>
      <Group title="Keys" list={keys} empty="No keys yet." announce={setNotice}>
        {made ? (
          <KeyOnce {...made} announce={setNotice} onDone={close} />
        ) : mode === 'naming' ? (
          <NameForm kind="key" label="Name of the key" submit="Make key" onMade={setMade} onCancel={close} />
        ) : (
          <button type="button" autoFocus={mode === 'closed'} className={OUTLINE} onClick={() => setMode('naming')}>Make a key</button>
        )}
      </Group>
      <p className="text-xs text-muted">This demo keeps these lists in memory. No agent or key reaches a real service.</p>
    </>
  )
}

interface GroupProps {
  title: string
  list: Access[]
  empty: string
  announce(text: string): void
  /** How to add one. */
  children: ReactNode
}

function Group({ title, list, empty, announce, children }: GroupProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <Card as="section" aria-label={title}>
      <h2 ref={heading} tabIndex={-1} className={CARD_TITLE}>{title}</h2>
      {list.length === 0 ? (
        <p className="py-2.5 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {list.map((item) => (
            <Row
              key={item.id}
              item={item}
              onRevoked={() => {
                announce(`Revoked ${item.name}`)
                heading.current?.focus()
              }}
            />
          ))}
        </ul>
      )}
      <div className="border-t border-line pt-3">{children}</div>
    </Card>
  )
}

function Row({ item, onRevoked }: { item: Access; onRevoked(): void }) {
  const service = useService()
  const [asking, setAsking] = useState(false)
  const [kept, setKept] = useState(false)
  const [error, setError] = useState('')

  const revoke = async () => {
    // If it fails, the Revoke button comes back and takes the focus.
    setKept(true)
    setAsking(false)
    setError('')
    try {
      await service.revokeAccess(item.id)
      onRevoked()
    } catch (cause) {
      setError(errorText(cause))
    }
  }

  return (
    <li className="space-y-2 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-sm font-medium break-words">{item.name}</span>{' '}
          <span className="block text-xs text-muted">{facts(item)}</span>
        </span>
        {!asking && (
          <button type="button" autoFocus={kept} aria-label={`Revoke ${item.name}`} className={OUTLINE} onClick={() => setAsking(true)}>Revoke</button>
        )}
      </div>
      {asking && (
        <Confirm
          question={`Revoke ${item.name}? It will no longer be able to read or change your log.`}
          yes="Revoke"
          no="Keep it"
          onYes={revoke}
          onNo={() => { setKept(true); setAsking(false) }}
        />
      )}
      <ErrorNote message={error} />
    </li>
  )
}
