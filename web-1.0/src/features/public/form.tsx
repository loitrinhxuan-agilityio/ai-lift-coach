import { useId, type ComponentPropsWithRef } from 'react'

/** A text field's box. The border keeps 3:1 against the card, so the field can be found. */
export const INPUT =
  'w-full min-h-11 rounded-xl border border-muted/60 bg-bg px-3.5 py-2.5 text-base text-text hover:border-muted aria-invalid:border-bad'

export const emailError = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Enter an email address like sam@example.com'

interface Extra {
  label: string
  hint?: string
  error?: string
  /** Written beside the label, such as a character count. */
  count?: string
}

type Props = Extra & (({ multiline?: false } & ComponentPropsWithRef<'input'>) | ({ multiline: true } & ComponentPropsWithRef<'textarea'>))

/** A labelled field, with its hint and error read out along with it. */
export function Field({ label, hint, error, count, ...rest }: Props) {
  const id = useId()
  // An error says what the hint said and more, so it takes the hint's place.
  const help = error ? undefined : hint
  const notes = [error && `${id}-error`, help && `${id}-hint`, count && `${id}-count`].filter(Boolean).join(' ')
  const shared = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': notes || undefined }

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {count && <span id={`${id}-count`} className="text-xs text-muted tabular-nums">{count}</span>}
      </div>
      {rest.multiline ? (
        <textarea {...omitFlag(rest)} {...shared} className={`${INPUT} min-h-36 resize-y`} />
      ) : (
        <input {...omitFlag(rest)} {...shared} className={INPUT} />
      )}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-bad">{error}</p>}
      {help && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{help}</p>}
    </div>
  )
}

/** `multiline` chooses the element and is not an attribute of it. */
function omitFlag<T extends { multiline?: boolean }>({ multiline: _, ...attributes }: T) {
  return attributes
}

/** What is announced, and shown above the button, when a form is not ready. */
export const problems = (count: number) =>
  count === 0 ? '' : `Check ${count} ${count === 1 ? 'field' : 'fields'} above.`
