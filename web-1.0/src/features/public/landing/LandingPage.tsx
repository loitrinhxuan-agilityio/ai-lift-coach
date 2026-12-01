import { ArrowUpRight, Plus } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../../ui/buttons'
import { StatusChip } from '../../../ui/StatusChip'
import { isSignedIn } from '../auth'
import { CodeBlock } from '../CodeBlock'
import { LOG_WORKOUT_CALL } from '../content/api'
import { PublicPage } from '../PublicPage'
import { SiteFooter } from '../SiteFooter'
import { SiteHeader } from '../SiteHeader'
import { COLUMN, INLINE_LINK } from '../styles'
import { Features } from './Features'
import { HeroChat } from './HeroChat'
import { Section } from './Section'
import { SessionParts } from './SessionParts'

const AGENTS = [
  { name: 'Claude', text: 'The first one planned. You say what you lifted; it logs it and reads the next weight back.', status: 'Planned' },
  { name: 'Other MCP clients', text: 'Anything that speaks MCP is meant to use the same server and key. None has been tried.', status: 'Planned' },
  { name: 'This web app', text: 'Start today’s workout and log each set with the screen’s own buttons.', status: 'Works in the demo' },
]

const STEPS = [
  { title: 'Create an account', text: 'In this demo any made-up email and password will do.', to: '/signup', link: 'Try the sign-up' },
  { title: 'Connect your agent', text: 'You choose what it may read and change, and can take that away again. Planned.', to: '/connector', link: 'Preview the approval' },
  { title: 'Train and tell it', text: 'Say what you did, set by set, and your next weights follow. Until agents can connect, the demo logs by button.', to: '/today/before', link: 'Log a set in the demo' },
]

const ACTIVITIES = [
  { name: 'Lifting', text: 'Barbell, dumbbell, machine, cable, kettlebell and bodyweight sets, with a next target for each lift.', to: '/training/exercises' },
  { name: 'Runs', text: 'Distance, time and pace, compared with your earlier runs. Cardio gets no next target.', to: '/training/sessions' },
  { name: 'Food', text: 'Calories and macros left today, and the meals you eat often.', to: '/food' },
  { name: 'Body', text: 'Weight, waist, body scan results and aches, each with its date.', to: '/body' },
  { name: 'Goals and habits', text: 'Progress toward a due date, calculated from the records.', to: '/goals' },
]

const PLANS = [
  { name: 'Free', items: ['Workout log with the next weight and its reason', 'Food, body and goals', 'One agent key (planned)'] },
  { name: 'Pro', items: ['Everything in Free', 'Several agent keys (planned)', 'Coach notes and plans (planned)', 'Download your records (planned)'] },
]

const QUESTIONS: [question: string, answer: string][] = [
  ['Is this a real service?', 'No. It is a portfolio demonstration. There is no company, account system or payment behind it, and every figure is invented.'],
  ['Can Claude log my training now?', 'Not yet. The server that would let it is designed but not built. In the demo you log sets with the workout screen’s buttons.'],
  ['How is the next weight chosen?', 'By fixed rules. Hit every target set and it goes up; miss once and it stays; miss twice in a row and it comes down about 10%. Each weight is shown with the sets that led to it.'],
  ['What happens to what I type?', 'The sign-in and contact forms check it and throw it away. The one thing kept is a note in your browser that you signed in. Training records reset when you reload.'],
  ['Do I need to sign in?', 'No. Every screen of the demo app opens without it.'],
  ['Is this medical advice?', 'No. The rules only do arithmetic on logged sets. For pain or a health condition, see a qualified professional.'],
]

function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section aria-labelledby="hero-title">
      <div className={`${COLUMN} grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:py-20`}>
        <div>
          <h1 id="hero-title" className="max-w-[13ch] text-[40px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance md:text-6xl md:leading-[1.02]">
            Know what to lift today, and why.
          </h1>
          <p className="mt-5 max-w-[46ch] text-base text-pretty text-text-2 md:text-lg">
            A training log meant to be updated by telling Claude what you did. It works out your next weight with fixed progressive-overload rules and names the sets behind it.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {signedIn ? (
              <Link to="/today" className={PRIMARY}>Open the app</Link>
            ) : (
              <>
                <Link to="/signup" className={PRIMARY}>Create a demo account</Link>
                <Link to="/today" className={OUTLINE}>Try it without signing in</Link>
              </>
            )}
          </div>
          <p className="mt-5 max-w-[46ch] text-sm text-muted">A demonstration on invented data. Connecting an agent is planned, not built.</p>
        </div>
        <HeroChat />
      </div>
    </section>
  )
}

function Agents() {
  return (
    <Section id="agents" beside title="Which agents can connect" intro="The plan is one MCP server and an agent key you can revoke. Neither is built yet, so no agent can connect today.">
      <ul className="divide-y divide-line border-y border-line">
        {AGENTS.map(({ name, text, status }) => (
          <li key={name} className="grid gap-x-6 gap-y-2 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div>
              <h3 className="text-lg font-medium">{name}</h3>
              <p className="mt-1 max-w-[56ch] text-sm text-text-2">{text}</p>
            </div>
            <div className="md:pt-1">
              <StatusChip label={status} tone={status === 'Planned' ? 'plain' : 'good'} />
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Steps() {
  return (
    <Section id="how" title="How it works">
      <ol className="grid gap-x-8 gap-y-8 md:grid-cols-3">
        {STEPS.map(({ title, text, to, link }, i) => (
          <li key={title} className="flex gap-4 border-t border-line-strong pt-5 md:flex-col md:gap-3">
            <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong text-sm font-semibold tabular-nums">{i + 1}</span>
            <div className="flex flex-1 flex-col">
              <h3 className="text-lg leading-9 font-medium md:leading-snug">{title}</h3>
              <p className="mt-1 text-sm text-text-2">{text}</p>
              <Link to={to} className={`${TEXT_LINK} mt-auto w-fit underline`}>{link}</Link>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Activities() {
  return (
    <Section id="activities" beside title="What it keeps track of" intro="One log for the gym and what goes with it. Each line opens that part of the demo.">
      <ul className="divide-y divide-line border-y border-line">
        {ACTIVITIES.map(({ name, text, to }) => (
          <li key={to}>
            <Link to={to} className="group flex min-h-14 items-start gap-4 py-5">
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-medium tracking-[-0.01em] underline-offset-4 group-hover:underline md:text-2xl">{name}</span>{' '}
                <span className="mt-1 block max-w-[60ch] text-sm text-text-2">{text}</span>
              </span>
              <ArrowUpRight aria-hidden className="mt-1.5 size-5 shrink-0 text-muted group-hover:text-text" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Developers() {
  return (
    <section id="developers" tabIndex={-1} aria-labelledby="developers-title" className="border-t border-line py-16 focus:outline-none md:py-24">
      <div className={COLUMN}>
        <div className="grid gap-8 rounded-[18px] border border-line bg-surface p-4 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
          <div>
            <h2 id="developers-title" className="text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance md:text-3xl">Building your own agent</h2>
            <p className="mt-3 text-base text-text-2">
              Planned design: five tools on an MCP server, behind an agent key. The backend and MCP server do not exist yet, so this call goes nowhere.
            </p>
            <ul aria-label="Planned tools" className="mt-4 flex flex-wrap gap-2">
              {['log_workout', 'get_workout_history', 'fix_set', 'delete_set', 'get_coaching_recommendations'].map((tool) => (
                <li key={tool} className="max-w-full rounded-full border border-line px-3 py-1 font-mono text-xs break-all text-text-2">{tool}</li>
              ))}
            </ul>
            <Link to="/docs/api" className={`mt-6 ${OUTLINE}`}>Read the API reference</Link>
          </div>
          <CodeBlock label="Example request: log_workout" code={LOG_WORKOUT_CALL} copyLabel="Copy example" />
        </div>
      </div>
    </section>
  )
}

function Pricing({ signedIn }: { signedIn: boolean }) {
  return (
    <Section id="pricing" title="Sample pricing" intro="Placeholders that show the layout. Nothing is for sale, no price has been set and no payment can be made.">
      <div className="grid gap-4 md:grid-cols-2">
        {PLANS.map(({ name, items }, i) => (
          <div key={name} className="flex flex-col rounded-[18px] border border-line bg-surface p-5 md:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-4">
              <h3 className="text-2xl font-semibold">{name}</h3>
              <p className="text-sm text-muted">Price not set</p>
            </div>
            <ul className="mt-2 mb-6 divide-y divide-line text-sm text-text-2">
              {items.map((item) => <li key={item} className="py-3">{item}</li>)}
            </ul>
            {/* One white button between the two, on the plan anyone can try. */}
            <Link to={signedIn ? '/today' : '/signup'} className={`mt-auto ${i === 0 ? PRIMARY : OUTLINE}`}>
              {signedIn ? 'Open the app' : 'Create a demo account'}
            </Link>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Questions() {
  return (
    <Section
      id="questions"
      beside
      title="Questions"
      intro={<>Anything else, see the <Link to="/privacy" className={INLINE_LINK}>privacy notice</Link> or the <Link to="/docs" className={INLINE_LINK}>docs</Link>.</>}
    >
      <div className="divide-y divide-line border-y border-line">
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-medium [&::-webkit-details-marker]:hidden">
              {question}
              <Plus aria-hidden className="size-5 shrink-0 text-muted group-open:rotate-45" />
            </summary>
            <p className="max-w-[62ch] pb-5 text-sm leading-relaxed text-text-2">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}

export function LandingPage() {
  const signedIn = isSignedIn()
  // Set by the data settings page after the account is deleted.
  const deleted = (useLocation().state as { accountDeleted?: boolean } | null)?.accountDeleted
  return (
    <PublicPage title="AI Lift Coach · Know what to lift today" header={<SiteHeader />} footer={<SiteFooter />}>
      {deleted && (
        <div className={`${COLUMN} pt-4`}>
          <p role="status" className="rounded-xl bg-tint-good p-4 text-sm">Your demo account and its records were removed from this page. Nothing was sent anywhere.</p>
        </div>
      )}
      <Hero signedIn={signedIn} />
      <Agents />
      <Steps />
      <Section id="parts" title="Before, during and after a workout" intro="The same facts, arranged for the moment you are in.">
        <SessionParts />
      </Section>
      <Activities />
      <Features />
      <Developers />
      <Pricing signedIn={signedIn} />
      <Questions />
      <section aria-labelledby="start-title" className="border-t border-line py-20 text-center md:py-28">
        <div className={COLUMN}>
          <h2 id="start-title" className="mx-auto max-w-[18ch] text-[32px] leading-tight font-semibold tracking-[-0.03em] text-balance md:text-5xl">
            See today’s weights for yourself
          </h2>
          <p className="mt-4 text-base text-text-2">The demo opens without an account.</p>
          <Link to="/today" className={`mt-7 ${PRIMARY}`}>Open today’s workout</Link>
        </div>
      </section>
    </PublicPage>
  )
}
