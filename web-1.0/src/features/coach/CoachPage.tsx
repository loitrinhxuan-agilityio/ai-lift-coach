import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { useQuery } from '../../data/useQuery'
import type { TrainingLoad } from '../../domain/calc'
import { currentLoad, lastWeek, LOAD_WORDS, loadDetail, stepBacks } from '../../domain/coach'
import { formatRange, formatSpan, plural } from '../../domain/format'
import type { CheckIn, DayState, Exercise, Habit, Meal, Profile, Session } from '../../domain/types'
import { TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { RowLink } from '../../ui/CardLink'
import { Facts } from '../../ui/Facts'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { Tabs } from '../../ui/Tabs'
import { TellClaude } from '../../ui/TellClaude'
import { LoadGauge } from './LoadGauge'
import { COACH_PLAN } from './switch'

interface Data {
  day: DayState
  profile: Profile
  sessions: Session[]
  exercises: Exercise[]
  meals: Meal[]
  habits: Habit[]
  checkIns: CheckIn[]
}

const ADVICE: Record<TrainingLoad['band'], string> = {
  low: 'Fine if an easy week was the plan. If not, pick up the next planned session as written.',
  building: 'A steady week. Keep to the planned sessions and their targets.',
  pushing: 'More than usual. Keep an eye on sleep and soreness before adding anything.',
  risky: 'A big jump. An easier session next may help you recover.',
}

export function CoachPage() {
  const query = useQuery<Data>(async (s) => {
    const [day, profile, sessions, exercises, meals, habits, checkIns] = await Promise.all([
      s.getDay(), s.getProfile(), s.listSessions(), s.listExercises(), s.listMeals(), s.listHabits(), s.listCheckIns(),
    ])
    return { day, profile, sessions, exercises, meals, habits, checkIns }
  })
  return (
    <div className="space-y-4">
      <PageHeader title="Coach" meta="Worked out from your records" />
      <Tabs label="Coach and plan" tabs={COACH_PLAN} />
      <QueryState query={query}>{(data) => <Coach {...data} />}</QueryState>
    </div>
  )
}

function Coach({ day, profile, sessions, exercises, meals, habits, checkIns }: Data) {
  const load = currentLoad(sessions, day.today)
  const steps = stepBacks(day, sessions, exercises)
  const week = lastWeek(sessions, meals, habits, day.today)
  const kg = (n: number) => `${Math.round(n).toLocaleString('en-US')} kg`

  return (
    <div className="grid items-start gap-2.5 md:gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-4">
      <div className="space-y-2.5 md:space-y-3">
        <Card as="section" aria-label="One thing for this week">
          <h2 className={CARD_TITLE}>One thing for this week</h2>
          {load ? (
            <div className="mt-2 space-y-4">
              <div>
                <h3 className="text-2xl leading-snug font-semibold tracking-[-0.015em] text-balance">{`Lifting is ${LOAD_WORDS[load.band]}`}</h3>
                <p className="mt-1 max-w-[65ch] text-sm text-text-2">{loadDetail(load)}</p>
              </div>
              <LoadGauge load={load} />
              <div className="border-t border-line pt-3">
                <p className="max-w-[65ch] text-sm">{ADVICE[load.band]}</p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">Not enough training to compare yet. It takes some lifting in the four weeks before the last seven days.</p>
          )}
        </Card>

        {steps.length > 0 && (
          <Card as="section" aria-label="Before your next lifts">
            <h2 className={CARD_TITLE}>Before your next lifts</h2>
            <ul className="mt-1 divide-y divide-line">
              {steps.map((step) => (
                <RowLink key={step.exerciseId} to={`/training/exercises/${step.exerciseId}`}>
                  <span>
                    <span className="block text-sm font-medium">{step.title}</span>{' '}
                    <span className="block text-xs text-muted">{step.detail}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                </RowLink>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <div className="space-y-2.5 md:space-y-3">
        <Card as="section" aria-label="Last week">
          <h2 className={CARD_TITLE}>Last week</h2>
          <p className="text-xs text-muted">{formatRange(week.from, week.to)}</p>
          {week.sessions === 0 ? (
            <p className="mt-2 text-sm text-muted">No sessions that week.</p>
          ) : (
            <div className="mt-1">
              <Facts
                rows={[
                  ['Sessions', `${week.sessions} of ${profile.weeklySessions}`],
                  ['Lifted', `${kg(week.volumeKg)}, ${kg(week.volumeBeforeKg)} the week before`],
                  ['Time trained', formatSpan(week.minutes)],
                  ['New bests', plural(week.newBests, 'lift')],
                  ...(week.protein
                    ? [['Protein', `${week.protein.days} days at ${week.protein.grams} g or more, goal ${week.protein.perWeek}`] as [string, string]]
                    : []),
                ]}
              />
            </div>
          )}
          <div className="border-t border-line">
            <Link to="/training/sessions" className={TEXT_LINK}>See your sessions</Link>
          </div>
        </Card>

        <Card as="section" aria-label="How your coach checks in">
          <h2 className={CARD_TITLE}>How your coach checks in</h2>
          {checkIns.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No check-ins set.</p>
          ) : (
            <ul className="mt-1 divide-y divide-line text-sm">
              {checkIns.map((checkIn) => (
                <li key={checkIn.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span>{checkIn.name}</span>{' '}
                  <span className="text-xs text-muted">{checkIn.on ? 'On' : 'Off'}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-line py-3 text-xs text-muted">Kept by your agent. This demo sends no messages.</p>
          <TellClaude phrase="Which check-ins do I get, and should we change any?" />
        </Card>
      </div>
    </div>
  )
}
