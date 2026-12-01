import { ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useService } from '../../../data/context'
import { formatRepsAt, formatTarget, plural } from '../../../domain/format'
import { PRIMARY } from '../../../ui/buttons'
import { Card } from '../../../ui/Card'
import { Segmented } from '../../../ui/Segmented'
import { TellClaude } from '../../../ui/TellClaude'
import { Segments } from '../../today/dashboard/graphics'
import { PlanRows, REASON, TARGET, tidy } from '../../today/PlanRows'
import { exerciseById, exercises, history, nextAfter, plan, squat } from '../content/example'

type Part = 'before' | 'during' | 'after'

const PARTS: Record<Part, { label: string; title: string; text: string }> = {
  before: {
    label: 'Before',
    title: 'The weight, and the reason for it',
    text: 'Today’s lifts come first: each weight, how it moved since last time and the sets that caused that.',
  },
  during: {
    label: 'During',
    title: 'One set at a time',
    text: 'The set you are on, what you have done so far and what is left. Log it with the screen’s own buttons, or, once agents can connect, by saying it.',
  },
  after: {
    label: 'After',
    title: 'What you hit, and what comes next',
    text: 'Check the record against what you did. Every lift then has its next target, worked out from these sets.',
  },
}

const total = plan.exercises.reduce((sum, e) => sum + e.target.sets, 0)
const squatName = exerciseById.get(squat.exerciseId)!.name

function CardHead({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="pb-3">
      <h4 className="text-lg leading-snug font-medium">{title}</h4>
      <p className="text-xs text-muted">{meta}</p>
    </div>
  )
}

function Before() {
  return (
    <>
      <CardHead title={plan.name} meta={`Today’s workout · about ${plan.minutes} min · ${plural(plan.exercises.length, 'lift')}`} />
      <PlanRows plan={plan} earlier={history} exercises={exercises} className="border-t border-line" />
    </>
  )
}

function During() {
  const { sets, reps, weight } = squat.target
  return (
    <>
      <CardHead title={squatName} meta={`Workout in progress · exercise 1 of ${plan.exercises.length}`} />
      <Segments done={2} total={total} label={`2 of ${total} sets done`} />
      <p className={`mt-4 text-balance ${TARGET}`}>{tidy(`Set 3 of ${sets}: ${formatRepsAt(reps, weight, 'barbell')}`)}</p>
      <p className="text-sm text-text-2 tabular-nums">Done so far: {reps}, {reps} reps</p>
      <p className={`mt-2 mb-4 ${REASON}`}>{tidy(squat.reason)}</p>
      <div className="border-t border-line pt-3">
        <TellClaude phrase={`${squatName} ${weight} kg, set 3: I did __ reps`} />
      </div>
    </>
  )
}

function After() {
  return (
    <>
      <CardHead title={plan.name} meta="Workout done, with every set as planned" />
      <p className={TARGET}>{total} of {total} target sets hit</p>
      <div className="mt-3">
        <Segments done={total} total={total} />
      </div>
      <ul aria-label="Next targets" className="my-4 divide-y divide-line border-y border-line">
        {plan.exercises.map((planned) => {
          const exercise = exerciseById.get(planned.exerciseId)!
          const next = nextAfter(planned, Array<number>(planned.target.sets).fill(planned.target.reps))
          return (
            <li key={planned.exerciseId} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
              <span className="text-sm text-text-2">{exercise.name}</span>{' '}
              <span className="text-base font-semibold tabular-nums">
                <span className="text-xs font-normal text-muted">Next </span>
                {tidy(formatTarget(next.target, exercise.equipment))}
              </span>
            </li>
          )
        })}
      </ul>
      <TellClaude phrase="How did today’s workout compare with last time?" />
    </>
  )
}

const EXAMPLE: Record<Part, () => ReactNode> = { before: Before, during: During, after: After }

/** The same workout at three moments, each of which opens in the demo app. */
export function SessionParts() {
  const [part, setPart] = useState<Part>('before')
  const service = useService()
  const navigate = useNavigate()
  const { title, text } = PARTS[part]
  const Example = EXAMPLE[part]

  // The app's screens follow the demo day, so move it there first.
  // A day already at that point is left alone, with whatever was logged in it.
  const open = async () => {
    if ((await service.getDay()).state !== part) await service.setDemoState(part)
    if (part !== 'after') return navigate(`/today/${part}`)
    const { sessionId } = await service.getDay()
    navigate(`/today/after/${sessionId}`)
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16">
      <div className="lg:sticky lg:top-8">
        <Segmented<Part>
          label="Part of the workout"
          value={part}
          onChange={setPart}
          options={(Object.keys(PARTS) as Part[]).map((value) => ({ value, label: PARTS[value].label }))}
        />
        <h3 className="mt-6 text-xl font-semibold tracking-[-0.01em] text-balance md:text-2xl">{title}</h3>
        <p className="mt-2 max-w-[52ch] text-base text-text-2">{text}</p>
        <button type="button" onClick={open} className={`mt-5 ${PRIMARY}`}>
          Open this screen in the demo
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
      {/* Tall enough for the longest of the three on wide screens, so switching does not move the page. */}
      <Card className="md:p-6 lg:min-h-[27rem]">
        <Example />
      </Card>
    </div>
  )
}
