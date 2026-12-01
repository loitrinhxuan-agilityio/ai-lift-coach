import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'

interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** Sibling screens, as pills; a white pill slides to the current one. Many tabs scroll sideways on phones. */
export function Tabs({ label, tabs }: { label: string; tabs: [name: string, to: string][] }) {
  const { pathname } = useLocation()
  const row = useRef<HTMLElement>(null)
  // Where the white pill sits. Unknown until it can be measured.
  const [pill, setPill] = useState<Box | null>(null)

  useLayoutEffect(() => {
    const nav = row.current!
    const measure = () => {
      const current = nav.querySelector<HTMLElement>('[aria-current="page"]')
      setPill(current?.offsetWidth ? { x: current.offsetLeft, y: current.offsetTop, width: current.offsetWidth, height: current.offsetHeight } : null)
    }
    measure()
    // Fonts arriving or the window resizing move the tabs.
    if (typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(measure)
    watch.observe(nav)
    nav.querySelectorAll('a').forEach((link) => watch.observe(link))
    return () => watch.disconnect()
  }, [pathname])

  // The current tab may be beyond the edge of a phone. Only the row scrolls, never the page.
  useEffect(() => {
    const nav = row.current!
    const current = nav.querySelector<HTMLElement>('[aria-current="page"]')
    if (!current) return
    const [start, end] = [current.offsetLeft - 4, current.offsetLeft + current.offsetWidth + 4]
    if (start < nav.scrollLeft) nav.scrollLeft = start
    else if (end > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = end - nav.clientWidth
  }, [pathname])

  return (
    <nav ref={row} data-scroll aria-label={label} className="relative flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 [scrollbar-width:none] md:flex-wrap md:rounded-[26px]">
      {pill && (
        <span
          aria-hidden
          data-pill
          className="absolute top-0 left-0 rounded-full bg-text transition-[translate,width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{ translate: `${pill.x}px ${pill.y}px`, width: pill.width, height: pill.height }}
        />
      )}
      {tabs.map(([name, to]) => (
        <NavLink
          key={to}
          to={to}
          // Without a measured pill, the current tab carries the white itself.
          className={({ isActive }) => `relative flex min-h-8 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none max-md:min-h-11 max-[359px]:px-3 ${isActive ? (pill ? 'text-bg' : 'bg-text text-bg') : 'text-muted hover:text-text'}`}
        >
          {name}
        </NavLink>
      ))}
    </nav>
  )
}
