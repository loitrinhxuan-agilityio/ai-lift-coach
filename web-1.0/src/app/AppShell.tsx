import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AccountGate } from '../features/settings/AccountGate'
import { AccountMenu } from './AccountMenu'
import { DemoSwitch } from './DemoSwitch'
import { Nav } from './Nav'
import { useStartAtTop } from './useStartAtTop'

const TITLES: Record<string, string> = {
  today: 'Today', training: 'Training', food: 'Food', body: 'Body', goals: 'Goals', coach: 'Coach',
  plan: 'Plan', settings: 'Settings', connect: 'Connect an agent', activity: 'What changed',
}

export function AppShell() {
  const section = useLocation().pathname.split('/')[1]
  useStartAtTop()

  useEffect(() => {
    document.title = `${TITLES[section] ?? 'Page not found'} · AI Lift Coach`
  }, [section])

  return (
    <div className="min-h-dvh md:pl-16.5 xl:pl-63.5">
      {/* First in the tab order, and seen only when focused. */}
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-text focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-bg">
        Skip to content
      </a>
      <Nav />
      <div className="relative mx-auto max-w-6xl px-4 pt-5 pb-28 md:px-7 md:pt-6 md:pb-8">
        {/* Shares the first row with each page's heading. */}
        <div className="absolute top-5 right-4 z-30 md:top-6 md:right-7">
          <AccountMenu />
        </div>
        <main id="content" tabIndex={-1}>
          <AccountGate>
            <Outlet />
          </AccountGate>
        </main>
        <DemoSwitch />
      </div>
    </div>
  )
}
