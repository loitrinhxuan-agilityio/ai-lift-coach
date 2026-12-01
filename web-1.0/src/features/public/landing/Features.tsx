import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { TEXT_LINK } from '../../../ui/buttons'
import { Card } from '../../../ui/Card'
import { LineChart } from '../../../ui/LineChart'
import { MuscleFigure } from '../../../ui/MuscleFigure'
import { MuscleLegend } from '../../../ui/MuscleKey'
import type { Muscle } from '../../../domain/types'
import { exerciseById, plan, squat, squatWeights } from '../content/example'
import { RULES } from '../content/rules'
import { Section } from './Section'

const planned = plan.exercises.map((e) => exerciseById.get(e.exerciseId)!)
// A muscle that is main in any lift stays main.
const worked: Partial<Record<Muscle, 'main' | 'also'>> = {
  ...Object.fromEntries(planned.flatMap((e) => e.also).map((muscle) => [muscle, 'also'])),
  ...Object.fromEntries(planned.flatMap((e) => e.main).map((muscle) => [muscle, 'main'])),
}

function Feature({ title, text, to, link, children }: { title: string; text: string; to: string; link: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col">
      <h3 className="text-xl font-semibold tracking-[-0.01em] text-balance md:text-2xl">{title}</h3>
      <p className="mt-2 max-w-[52ch] text-base text-text-2">{text}</p>
      <Card className="mt-5 flex flex-1 flex-col justify-center md:p-6">{children}</Card>
      <Link to={to} className={`${TEXT_LINK} w-fit underline`}>{link}</Link>
    </div>
  )
}

export function Features() {
  return (
    <Section id="features" title="What you get" intro="A next weight you can check, and the records behind it.">
      <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div>
          <h3 className="text-xl font-semibold tracking-[-0.01em] text-balance md:text-2xl">Fixed rules, shown with their reason</h3>
          <p className="mt-2 max-w-[48ch] text-base text-text-2">The same sets always give the same next target. The default is 3 sets of 10.</p>
          <p className="mt-2 text-sm text-balance text-muted">Cardio and timed exercises get no recommendation.</p>
          <Link to="/docs/next-weight" className={`${TEXT_LINK} underline`}>Read how it is worked out</Link>
        </div>
        <table aria-label="How the next target is chosen" className="w-full self-start border-y border-line text-left">
          <thead>
            <tr className="text-xs text-muted">
              <th scope="col" className="w-[40%] py-3 pr-4 font-normal md:pr-6">What happened</th>
              <th scope="col" className="py-3 font-normal">Next target</th>
            </tr>
          </thead>
          <tbody>
            {RULES.map(([happened, next]) => (
              <tr key={happened} className="border-t border-line align-top">
                <th scope="row" className="py-4 pr-4 text-sm font-medium md:pr-6">{happened}</th>
                <td className="py-4 text-sm text-text-2">{next}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-16 grid gap-x-8 gap-y-12 md:mt-20 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Feature title="Every lift keeps its history" text={`Back squat in the invented log: steady rises, then two missed sessions, so today steps back to ${squat.target.weight}\u00a0kg.`} to="/training/exercises/back-squat" link="Open back squat">
          <LineChart label="Back squat working weight in the demo log" unit="kg" points={squatWeights} />
        </Feature>
        <Feature title="See which muscles you train" text={`What today’s ${plan.name} works: main muscles solid, helping muscles outlined.`} to="/today" link="See the week on Today">
          <div className="h-64 md:h-72">
            <MuscleFigure view="both" highlight={worked} title={`Muscles worked by ${plan.name}`} />
          </div>
          <div className="mt-3">
            <MuscleLegend />
          </div>
        </Feature>
      </div>
    </Section>
  )
}
