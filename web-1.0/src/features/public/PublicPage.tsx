import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { useLocation } from 'react-router'
import { COLUMN } from './styles'

/** Goes where the address points: the named part of the page, or the top of a new page. */
function useArrival(main: RefObject<HTMLElement | null>) {
  const { key, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView?.()
    } else if (key !== 'default') {
      // Not the first page of the visit: start at the top and tell screen readers.
      document.documentElement.scrollTop = 0
      main.current?.focus({ preventScroll: true })
    }
  }, [key, hash, main])
}

interface Props {
  /** The browser tab's name. */
  title: string
  header: ReactNode
  /** Navigation beside the content, outside <main> so the skip link passes it. */
  side?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/** The frame of a page outside the app: skip link, header, content and footer. */
export function PublicPage({ title, header, side, footer, children }: Props) {
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    document.title = title
  }, [title])
  useArrival(main)

  const content = (
    <main id="content" ref={main} tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
      {children}
    </main>
  )

  return (
    <div className="flex min-h-dvh flex-col caret-text selection:bg-text selection:text-bg">
      {/* First in the tab order, and seen only when focused. */}
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-text focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-bg">
        Skip to content
      </a>
      {header}
      {side ? (
        <div className={`${COLUMN} flex flex-1 flex-col lg:flex-row lg:gap-10`}>
          {side}
          {content}
        </div>
      ) : (
        content
      )}
      {footer}
    </div>
  )
}
