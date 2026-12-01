import { Sparkle } from 'lucide-react'
import { useState } from 'react'

export function TellClaude({ phrase }: { phrase: string }) {
  const [result, setResult] = useState<{ phrase: string; ok: boolean } | null>(null)
  const current = result?.phrase === phrase ? result : null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(phrase)
      setResult({ phrase, ok: true })
    } catch {
      setResult({ phrase, ok: false })
    }
  }

  return (
    <div className="flex items-center gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-tint-warn">
        <Sparkle aria-hidden className="size-3.5 text-muscle" />
      </span>
      <p className="min-w-0 flex-1 text-[13px] text-pretty">
        <span className="text-muted">Tell Claude: </span>
        <span className="select-all">{phrase}</span>
        {current && !current.ok && <span className="block text-muted">Select the text to copy it</span>}
      </p>
      <span role="status" className="sr-only">
        {current && (current.ok ? 'Copied to clipboard' : 'Could not copy. Select the text to copy it.')}
      </span>
      {/* Outlined, so the card keeps one white main button. */}
      <button type="button" onClick={copy} className="min-h-8 max-md:min-h-11 shrink-0 cursor-pointer rounded-full border border-line-strong px-4 text-xs font-semibold hover:bg-surface-2">
        {current?.ok ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}
