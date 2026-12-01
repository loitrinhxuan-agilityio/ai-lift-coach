import { Fragment } from 'react'

/** Lets a long tool name wrap after its underscores on narrow screens. */
export function Breakable({ children }: { children: string }) {
  return children.split('_').map((part, i, parts) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && (
        <>
          _<wbr />
        </>
      )}
    </Fragment>
  ))
}
