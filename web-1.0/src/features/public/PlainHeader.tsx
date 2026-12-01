import { Brand } from './Brand'
import { COLUMN } from './styles'

/** For a page with one task: only the way home. */
export function PlainHeader() {
  return (
    <header>
      <div className={`${COLUMN} py-2.5`}>
        <div className="w-fit">
          <Brand />
        </div>
      </div>
    </header>
  )
}
