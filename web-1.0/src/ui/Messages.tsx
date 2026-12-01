/**
 * What just happened. It stays in the page when empty, so screen readers hear it change.
 * `quiet` is for screens where the change itself is already in sight.
 */
export function Notice({ text, quiet = false }: { text: string; quiet?: boolean }) {
  return (
    <p role="status" className={text && !quiet ? 'rounded-xl border border-line bg-surface-2 p-3 text-sm' : 'sr-only'}>
      {text}
    </p>
  )
}

/** Why something did not work. */
export function ErrorNote({ message }: { message: string }) {
  return message ? <p role="alert" className="rounded-xl bg-tint-bad p-3 text-sm">{message}</p> : null
}

export const errorText = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause))
