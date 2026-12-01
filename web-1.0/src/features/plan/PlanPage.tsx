import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { countedSessions, sessionsInRange } from '../../domain/calc'
import { dayTargets } from '../../domain/food'
import { formatWeekday, plural } from '../../domain/format'
import { goalStatus } from '../../domain/goals'
import type { ProgramWeek } from '../../domain/plan'
import { TEXT_LINK } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { CardLink, RowLink } from '../../ui/CardLink'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { Tabs } from '../../ui/Tabs'
import { TellClaude } from '../../ui/TellClaude'
import { COACH_PLAN } from '../coach/switch'
import { GoalChip, goalValue } from '../goals/goalText'
import { DayKey, DayMark } from './DayMark'
import { dayName, stateWords } from './dayText'
import { usePlan, weeksOf, type PlanData } from './usePlan'

export function PlanPage() {
  const query = usePlan()
  return (
    <div className="space-y-4">
      <PageHeader title="Plan" meta="What you are working towards, and the week that gets you there" />
      <Tabs label="Coach and plan" tabs={COACH_PLAN} />
      <QueryState query={query}>{(data) => <Plan {...data} />}</QueryState>
    </div>
  )
}

const number = (n: number) => n.toLocaleString('en-US')

/** Seven days side by side; the mark's shape and the hidden words give the state. */
function WeekStrip({ week, today }: { week: ProgramWeek; today: string }) {
  return (
    <ul aria-label="This week by day" className="grid grid-cols-7 gap-1 py-3 text-center text-xs">
      {week.days.map((day) => {
        const name = dayName(day)
        const now = day.date === today
        return (
          <li key={day.date} className={`flex flex-col items-center gap-1 rounded-lg py-1 ${now ? 'bg-surface-2' : ''}`}>
            <span aria-hidden className={now ? 'font-semibold' : 'text-muted'}>{formatWeekday(day.date).slice(0, 3)}</span>
            <DayMark state={day.state} className="h-7 w-full max-w-10" />
            <span aria-hidden className="text-muted">{!name ? 'Rest' : (day.plan?.kind ?? day.sessions[0]?.kind) === 'strength' ? 'Lift' : 'Run'}</span>
            <span className="sr-only">{`${formatWeekday(day.date)}${now ? ', today' : ''}: ${name ? `${name}, ${stateWords(day).replace(' as planned', '')}` : 'rest'}`}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** "3 lifting days · 1 run · 30 to 60 min" */
function shape({ plan }: PlanData): string {
  const lifts = plan.days.filter((d) => d.kind === 'strength').length
  const runs = plan.days.length - lifts
  const minutes = plan.days.map((d) => d.minutes)
  const [low, high] = [Math.min(...minutes), Math.max(...minutes)]
  return [plural(lifts, 'lifting day'), runs > 0 && plural(runs, 'run'), low === high ? `${low} min` : `${low} to ${high} min`]
    .filter(Boolean)
    .join(' · ')
}

function Plan(data: PlanData) {
  const { day, profile, program, plan, sessions, goals, readings, targets } = data
  const week = weeksOf(data).find((w) => w.current)
  const done = week ? countedSessions(sessionsInRange(sessions, week.from, week.to)).length : 0

  return (
    <div className="grid items-start gap-2.5 md:grid-cols-2 md:gap-3 lg:gap-4">
      <div className="space-y-2.5 md:space-y-3">
        <Card as="section" aria-label="Focus">
          <div className="flex items-start justify-between gap-3">
            <h2 className={CARD_TITLE}>Focus</h2>
            <Link to="/plan/setup/focus" className={`-my-3 ${TEXT_LINK}`}>Review setup</Link>
          </div>
          <p className="mt-1 text-lg leading-snug font-medium">{targets.focus}</p>
          <p className="mt-1 text-sm text-text-2">Food, training and goals are all set around this.</p>
        </Card>

        <Card as="section" aria-label="Training">
          <div className="flex items-start justify-between gap-3">
            <h2 className={CARD_TITLE}>Training</h2>
            <Link to="/plan/setup/time" className={`-my-3 ${TEXT_LINK}`}>Days and time</Link>
          </div>
          {plan.days.length === 0 || !week ? (
            <div className="mt-2 space-y-3">
              <p className="text-sm text-muted">No training week set yet.</p>
              <TellClaude phrase="Can we set up my training week? What do you need to know?" />
            </div>
          ) : (
            <>
              <p className="mt-1 text-2xl leading-snug font-semibold tracking-[-0.015em]">{`${plan.days.length} days a week`}</p>
              <p className="text-xs text-muted">{shape(data)}</p>
              <ul className="mt-3 divide-y divide-line border-t border-line">
                <RowLink to="/plan/program">
                  <span>
                    <span className="block text-sm font-medium">{program.name}</span>{' '}
                    <span className="block text-xs text-muted">{`Week ${program.week} of ${program.weeks} · ${program.phase} phase`}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                </RowLink>
                <RowLink to={`/plan/week/${week.number}`}>
                  <span>
                    <span className="block text-sm font-medium">This week</span>{' '}
                    <span className="block text-xs text-muted">{`${done} of ${profile.weeklySessions} sessions`}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                </RowLink>
              </ul>
              <WeekStrip week={week} today={day.today} />
              <DayKey shown={week.days.map((d) => d.state).filter((state) => state !== 'rest')} />
            </>
          )}
        </Card>
      </div>

      <div className="space-y-2.5 md:space-y-3">
        <Card as="section" aria-label="Goals">
          <div className="flex items-start justify-between gap-3">
            <h2 className={CARD_TITLE}>Goals</h2>
            <Link to="/goals" className={`-my-3 ${TEXT_LINK}`}>All goals</Link>
          </div>
          {goals.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No goals set.</p>
          ) : (
            <ul className="mt-1 divide-y divide-line">
              {goals.map((goal) => {
                const { now, status } = goalStatus(goal, sessions, readings, day.today)
                return (
                  <RowLink key={goal.id} to={`/goals/${goal.id}`}>
                    <span>
                      <span className="block text-sm font-medium">{goal.title}</span>{' '}
                      <span className="block text-xs text-muted">{now === null ? 'No record yet' : `${goalValue(goal, now)} now, from ${goalValue(goal, goal.start)}`}</span>
                    </span>{' '}
                    <GoalChip status={status} />
                  </RowLink>
                )
              })}
            </ul>
          )}
        </Card>

        <CardLink to="/food/targets" title="Food targets">
          <span className="mt-2 text-lg leading-snug font-medium tabular-nums">{`${number(targets.kcal)}\u00a0kcal a day on average · ${targets.protein}\u00a0g protein`}</span>{' '}
          <span className="mt-1 text-xs text-muted">{`Training days ${number(dayTargets(targets, true).kcal)} kcal, rest days ${number(dayTargets(targets, false).kcal)} kcal. Protein stays the same.`}</span>
        </CardLink>

        <CardLink to="/plan/zones" title="Training zones">
          <span className="mt-1 text-xs text-muted">Paces and power for running, riding and swimming, set from a test.</span>
        </CardLink>

        <Card>
          <TellClaude phrase="What would you change in my plan, and why?" />
        </Card>
      </div>
    </div>
  )
}
