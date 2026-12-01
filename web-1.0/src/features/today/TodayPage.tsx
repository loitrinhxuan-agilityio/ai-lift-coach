import { useQuery } from '../../data/useQuery'
import { sessionsInRange } from '../../domain/calc'
import { addDays, weekStart } from '../../domain/dates'
import type { BodyReading, DayState, Exercise, Goal, Profile, Program, Session } from '../../domain/types'
import { QueryState } from '../../ui/States'
import { GoalCard } from './dashboard/GoalCard'
import { Greeting } from './dashboard/Greeting'
import { Insights } from './dashboard/Insights'
import { MusclePanel } from './dashboard/MusclePanel'
import { suggestedPhrase } from './dashboard/phrase'
import { StatGrid } from './dashboard/StatGrid'
import { Timeline } from './dashboard/Timeline'
import { WorkoutCard } from './dashboard/WorkoutCard'

interface Data {
  profile: Profile
  day: DayState
  sessions: Session[]
  exercises: Exercise[]
  readings: BodyReading[]
  goal: Goal
  program: Program
}

export function TodayPage() {
  const query = useQuery<Data>(async (s) => {
    const [profile, day, sessions, exercises, readings, goal, program] = await Promise.all([
      s.getProfile(), s.getDay(), s.listSessions(), s.listExercises(), s.listBodyReadings(), s.getGoal(), s.getProgram(),
    ])
    return { profile, day, sessions, exercises, readings, goal, program }
  })
  return <QueryState query={query}>{(data) => <Dashboard {...data} />}</QueryState>
}

/*
 * Phone: one column with the cards in pairs.
 * Medium: workout and goal across the top, then the figure beside the cards.
 * Wide (85rem and up): the figure takes the left column. Its last row is empty and flexible, so a
 * figure taller than the cards beside it does not stretch them.
 */
const TOP = 'col-span-2 md:col-span-12 min-[85rem]:col-span-3 min-[85rem]:col-start-2'

function Dashboard({ profile, day, sessions, exercises, readings, goal, program }: Data) {
  const from = weekStart(day.today)
  const week = sessionsInRange(sessions, from, addDays(from, 6))

  return (
    <div className="space-y-4">
      <Greeting name={profile.name} today={day.today} />

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-12 md:gap-3 min-[85rem]:mb-0 min-[85rem]:grid-cols-[minmax(0,2.2fr)_repeat(3,minmax(0,1fr))] min-[85rem]:grid-rows-[repeat(4,auto)_1fr] min-[85rem]:gap-4">
        <WorkoutCard className={TOP} day={day} sessions={sessions} exercises={exercises} phrase={suggestedPhrase(day, sessions, exercises)} />
        <GoalCard className={TOP} goal={goal} program={program} readings={readings} today={day.today} />
        <MusclePanel
          className="col-span-2 md:col-span-4 md:row-span-2 min-[85rem]:col-span-1 min-[85rem]:col-start-1 min-[85rem]:row-span-5 min-[85rem]:row-start-1 min-[85rem]:pb-4"
          sessions={week}
          since={from}
          exercises={exercises}
        />
        <StatGrid profile={profile} sessions={sessions} today={day.today} />
      </div>

      <div className="grid gap-2.5 md:grid-cols-2 md:gap-3 min-[85rem]:gap-4">
        <Timeline day={day} sessions={sessions} />
        <Insights day={day} sessions={sessions} exercises={exercises} />
      </div>
    </div>
  )
}
