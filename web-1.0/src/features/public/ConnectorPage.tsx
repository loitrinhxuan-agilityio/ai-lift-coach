import { useState } from 'react'
import { Link } from 'react-router'
import { PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { CodeBlock } from './CodeBlock'
import { AGENT_NAMES, type Agent } from './content/access'
import { MCP_URL } from './content/api'
import { PlainHeader } from './PlainHeader'
import { PublicPage } from './PublicPage'

const STEPS = [
  'Add the server address below to your agent as a connector.',
  'Your agent sends you to an approval page here.',
  'You choose what it may do. Only then does it get access.',
]

/** The start of connecting an agent. A preview: there is no server behind the address. */
export function ConnectorPage() {
  const [agent, setAgent] = useState<Agent>('claude')

  return (
    <PublicPage title="How an agent connects · AI Lift Coach" header={<PlainHeader />}>
      <div className="mx-auto w-full max-w-xl px-4 pt-2 pb-16 md:pt-8">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] text-balance md:text-[32px]">How an agent connects</h1>
        <p role="note" className="mt-4 rounded-xl bg-tint-warn p-4 text-sm leading-relaxed">
          <strong className="font-semibold">Planned design. Nothing can connect yet:</strong> the backend and MCP server do not exist.
        </p>

        <Card className="mt-4 space-y-5 md:p-6">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Which agent?</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(AGENT_NAMES) as Agent[]).map((value) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-surface-2 has-checked:border-text has-checked:bg-text has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
                  <input type="radio" name="agent" className="sr-only" checked={agent === value} onChange={() => setAgent(value)} />
                  {AGENT_NAMES[value].choice}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <h2 className="mb-2 text-sm font-medium">What will happen</h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-text-2 marker:text-muted">
              {STEPS.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <CodeBlock label="Server address (example)" code={MCP_URL} copyLabel="Copy address" />
          <Link to={`/consent?agent=${agent}`} className={`w-full ${PRIMARY}`}>Preview the approval page</Link>
        </Card>

        <div className="mt-3 flex flex-wrap justify-center gap-x-6">
          <Link to="/docs/connect" className={`${TEXT_LINK} underline`}>Read the planned design</Link>
          <Link to="/connect" className={`${TEXT_LINK} underline`}>Manage your agents in the demo</Link>
          <Link to="/today" className={`${TEXT_LINK} underline`}>Go to the demo app</Link>
        </div>
      </div>
    </PublicPage>
  )
}
