import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useOutletContext } from 'react-router'
import { useQuery } from '../../data/useQuery'
import type { BodyReading, DayState, Exercise, Profile, Program, Session } from '../../domain/types'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { Tabs } from '../../ui/Tabs'

const TABS: [string, string][] = [
  ['Sessions', '/training/sessions'],
  ['Progress', '/training/progress'],
  ['Exercises', '/training/exercises'],
]

export interface TrainingData {
  day: DayState
  profile: Profile
  program: Program
  readings: BodyReading[]
  sessions: Session[]
  exercises: Exercise[]
}

/** The records behind all three screens, already loaded. */
export const useTraining = () => useOutletContext<TrainingData>()

/**
 * One heading and one row of tabs that stay in place while the screen under them
 * changes. The records are loaded once, so switching never shows a loading screen.
 */
export function TrainingLayout() {
  const { pathname } = useLocation()
  const [title] = TABS.find(([, to]) => pathname.startsWith(to)) ?? TABS[0]
  const query = useQuery<TrainingData>(async (s) => {
    const [day, profile, program, readings, sessions, exercises] = await Promise.all([
      s.getDay(), s.getProfile(), s.getProgram(), s.listBodyReadings(), s.listSessions(), s.listExercises(),
    ])
    return { day, profile, program, readings, sessions, exercises }
  })
  const heading = useRef<HTMLDivElement>(null)
  const shown = useRef(title)

  // A newly chosen screen starts at its top, with the tabs still in view.
  useLayoutEffect(() => {
    if (shown.current === title) return
    shown.current = title
    const box = heading.current!
    // Where the tabs begin to stick: just under the heading.
    const start = (box.offsetTop || 0) + (box.offsetHeight || 0) + 8
    if (window.scrollY > start) window.scrollTo(0, start)
  }, [title])

  return (
    <div className="flex flex-col gap-2">
      <div ref={heading}>
        <PageHeader title={title} />
      </div>
      {/* Stays at the top while a long screen scrolls under it. */}
      <div data-sticky-bar className="sticky top-0 z-20 -mx-4 bg-bg px-4 py-2 md:-mx-7 md:px-7">
        <Tabs label="Training" tabs={TABS} />
      </div>
      <QueryState query={query}>
        {(data) => (
          <div className="space-y-4">
            <Outlet context={data} />
          </div>
        )}
      </QueryState>
    </div>
  )
}
