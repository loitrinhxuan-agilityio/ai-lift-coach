import { CopyButton } from './CopyButton'

/** Code that scrolls sideways inside its own box, reachable by keyboard. */
export function CodeBlock({ label, code, copyLabel = 'Copy' }: { label: string; code: string; copyLabel?: string }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-line bg-bg">
      <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-4">
        <p className="min-w-0 text-xs text-muted">{label}</p>
        <CopyButton text={code} label={copyLabel} />
      </div>
      <pre role="region" aria-label={label} tabIndex={0} data-scroll className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-text-2 focus-visible:-outline-offset-2">
        {code}
      </pre>
    </div>
  )
}
