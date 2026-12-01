import { Link, useParams } from 'react-router'
import { formatDay, formatDayYear, formatWeekday, plural } from '../../domain/format'
import { programWeekDates } from '../../domain/plan'
import { addDays, weekStart } from '../../domain/dates'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Facts } from '../../ui/Facts'
import { PageHeader } from '../../ui/PageHeader'
import { StatePage } from '../../ui/StatePage'
import { QueryState } from '../../ui/States'
import { Tabs } from '../../ui/Tabs'
import { TellClaude } from '../../ui/TellClaude'
import { usePlan, type PlanData } from './usePlan'

const BACK = { to: '/plan', label: 'Plan' }

interface Step {
  id: string
  tab: string
  title: string
  /** What Claude needs to know to change it. */
  about: string
  /** A question, so pasting it changes nothing by itself. */
  ask: string
  facts(data: PlanData): [string, string][]
  empty: string
}

const STEPS: Step[] = [
  {
    id: 'focus', tab: 'Focus', title: 'Focus',
    about: 'What you are training for. Goals and food targets follow from it.',
    ask: 'Can we review my focus? What do you need to know?',
    facts: ({ targets, goals }) => [['Focus', targets.focus], ...goals.map((g): [string, string] => [g.title, `by ${formatDayYear(g.due)}`])],
    empty: 'No focus set.',
  },
  {
    id: 'time', tab: 'Time', title: 'Days and time',
    about: 'Which days you train and how long you have.',
    ask: 'Can we change my training days? What do you need to know?',
    facts: ({ plan, day }) => plan.days.map((d) => [formatWeekday(addDays(weekStart(day.today), d.weekday - 1)), `${d.name} · about ${d.minutes} min`]),
    empty: 'No training days set.',
  },
  {
    id: 'program', tab: 'Program', title: 'Program',
    about: 'The block of weeks your sessions belong to.',
    ask: 'What program would you suggest next, and why?',
    facts: ({ program, profile }) => [
      ['Program', program.name],
      ['Now', `Week ${program.week} of ${program.weeks}, ${program.phase} phase`],
      ['Ends', formatDay(programWeekDates(profile.startDate, program.weeks)[1])],
    ],
    empty: 'No program set.',
  },
  {
    id: 'aches', tab: 'Aches', title: 'Aches and limits',
    about: 'Anything the plan should work around.',
    ask: 'Does my plan need to change for any ache or limit?',
    facts: ({ aches }) => aches.map((a) => {
      const latest = a.entries.at(-1)!
      return [a.area, `${latest.level} of 10 on ${formatDay(latest.date)}`]
    }),
    empty: 'No aches recorded.',
  },
]

export function SetupPage() {
  const { step: id = '' } = useParams()
  const query = usePlan()
  const index = STEPS.findIndex((s) => s.id === id)
  if (index < 0) {
    return (
      <StatePage back={BACK} title="Step not found" text={`Plan setup has ${plural(STEPS.length, 'step')}.`}>
        <Link to="/plan/setup/focus" className={PRIMARY}>Start setup</Link>
      </StatePage>
    )
  }
  const step = STEPS[index]
  const before = STEPS[index - 1]
  const after = STEPS[index + 1]

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader back={BACK} title={step.title} meta={`Plan setup, step ${index + 1} of ${STEPS.length} · changed by talking to Claude`} />
      <Tabs label="Setup steps" tabs={STEPS.map((s) => [s.tab, `/plan/setup/${s.id}`])} />
      <QueryState query={query}>
        {(data) => {
          const facts = step.facts(data)
          return (
            <>
              <Card as="section" aria-label="Set now">
                <h2 className={CARD_TITLE}>Set now</h2>
                <div className="mt-1">{facts.length === 0 ? <p className="py-2 text-sm text-muted">{step.empty}</p> : <Facts rows={facts} />}</div>
              </Card>
              <Card className="space-y-3">
                <p className="text-sm text-text-2">{step.about}</p>
                <div className="border-t border-line pt-3">
                  <TellClaude phrase={step.ask} />
                </div>
              </Card>
            </>
          )
        }}
      </QueryState>
      <nav aria-label="Setup" className="flex flex-wrap justify-between gap-3">
        {before ? <Link to={`/plan/setup/${before.id}`} className={OUTLINE}>{`Back: ${before.title}`}</Link> : <span />}
        {after ? <Link to={`/plan/setup/${after.id}`} className={PRIMARY}>{`Next: ${after.title}`}</Link> : <Link to="/plan" className={PRIMARY}>Back to your plan</Link>}
      </nav>
    </div>
  )
}
