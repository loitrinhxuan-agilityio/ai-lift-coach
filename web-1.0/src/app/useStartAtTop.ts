import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/** The three Training tabs, and an exercise beside its list, are one page: their header decides where it starts. */
const pageOf = (path: string) => (/^\/training\/(sessions$|progress|exercises)/.test(path) ? '/training' : path)

/** A newly opened screen starts at its top. Going back or forward is left to the browser. */
export function useStartAtTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const page = pageOf(pathname)
  const shown = useRef(page)

  useLayoutEffect(() => {
    if (shown.current === page) return
    shown.current = page
    if (type !== 'POP' && window.scrollY > 0) window.scrollTo(0, 0)
  }, [page, type])
}
