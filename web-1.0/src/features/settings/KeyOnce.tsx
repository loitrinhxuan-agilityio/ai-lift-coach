import { useState } from 'react'
import { OUTLINE, PRIMARY } from '../../ui/buttons'

interface Props {
  name: string
  secret: string
  announce(text: string): void
  onDone(): void
}

const FAILED = 'Could not copy. Select the key to copy it.'

/** A new key, on screen until Done and never again. */
export function KeyOnce({ name, secret, announce, onDone }: Props) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret)
      setResult('copied')
      announce('Key copied')
    } catch {
      setResult('failed')
      announce(FAILED)
    }
  }
  return (
    <div role="group" aria-label={`New key for ${name}`} className="space-y-3 rounded-xl border border-line-strong p-3">
      <p className="text-sm">Copy this key now. It is shown only once.</p>
      <code className="block rounded-xl bg-bg p-3 text-sm break-all select-all">{secret}</code>
      <p className="text-xs text-muted">A demo key: it opens nothing.</p>
      {result === 'failed' && <p className="text-sm">{FAILED}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" autoFocus className={PRIMARY} onClick={copy}>{result === 'copied' ? 'Copied' : 'Copy key'}</button>
        <button type="button" className={OUTLINE} onClick={onDone}>Done</button>
      </div>
    </div>
  )
}
