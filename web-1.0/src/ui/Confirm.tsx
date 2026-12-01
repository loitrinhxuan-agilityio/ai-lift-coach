import { OUTLINE, PRIMARY } from './buttons'

interface Props {
  question: string
  yes: string
  no: string
  onYes(): void
  onNo(): void
}

/** Asks before something that cannot be undone. The safe answer has the focus. */
export function Confirm({ question, yes, no, onYes, onNo }: Props) {
  return (
    <div role="group" aria-label={question}>
      <p className="text-sm">{question}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" autoFocus className={PRIMARY} onClick={onNo}>{no}</button>
        <button type="button" className={OUTLINE} onClick={onYes}>{yes}</button>
      </div>
    </div>
  )
}
