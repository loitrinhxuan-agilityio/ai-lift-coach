import { useState } from 'react'

/** Copies a snippet and says whether it worked. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null)
  const current = result?.text === text ? result : null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult({ text, ok: true })
    } catch {
      setResult({ text, ok: false })
    }
  }

  return (
    <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
      {/* Seen only when copying fails; success is shown on the button itself. */}
      <span role="status" className={current && !current.ok ? 'text-xs text-muted' : 'sr-only'}>
        {current && (current.ok ? 'Copied to clipboard' : 'Could not copy. Select the text to copy it.')}
      </span>
      <button type="button" onClick={copy} className="min-h-8 shrink-0 cursor-pointer rounded-full border border-line-strong px-4 text-xs font-semibold hover:bg-surface-2 max-md:min-h-11">
        {current?.ok ? 'Copied' : label}
      </button>
    </span>
  )
}
