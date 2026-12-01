import { useState, type FormEvent } from 'react'
import { useService } from '../../data/context'
import type { Access } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { ErrorNote, errorText } from '../../ui/Messages'

interface Props {
  kind: Access['kind']
  label: string
  submit: string
  onMade(made: { name: string; secret: string }): void
  onCancel?(): void
}

/** Names an agent or a key and makes its key. */
export function NameForm({ kind, label, submit, onMade, onCancel }: Props) {
  const service = useService()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const make = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const { access, key } = await service.createAccess({ kind, name })
      onMade({ name: access.name, secret: key })
    } catch (cause) {
      setError(errorText(cause))
    }
  }

  return (
    <form onSubmit={make} noValidate className="space-y-2">
      <label className="block text-sm">
        {label}
        <input
          autoFocus
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 block min-h-11 w-full max-w-xs rounded-xl border border-line-strong bg-bg px-3 text-base"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={PRIMARY}>{submit}</button>
        {onCancel && <button type="button" className={OUTLINE} onClick={onCancel}>Cancel</button>}
      </div>
      <ErrorNote message={error} />
    </form>
  )
}
