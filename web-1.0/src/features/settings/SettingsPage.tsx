import { ChevronRight } from 'lucide-react'
import { useQuery } from '../../data/useQuery'
import { plural } from '../../domain/format'
import type { Access, Account, CheckIn, FoodTargets, Gym, Note, Profile, TrainingPlan } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { RowLink } from '../../ui/CardLink'
import { PageHeader } from '../../ui/PageHeader'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { CURRENT_PLAN } from './SubscriptionPage'

interface Data {
  profile: Profile
  account: Account
  access: Access[]
  edit: { minutesLeft: number }
  gym: Gym | null
  notes: Note[]
  checkIns: CheckIn[]
  targets: FoodTargets
  plan: TrainingPlan
}

export function SettingsPage() {
  const query = useQuery<Data>(async (s) => {
    const [profile, account, access, edit, gym, notes, checkIns, targets, plan] = await Promise.all([
      s.getProfile(), s.getAccount(), s.listAccess(), s.getManualEdit(), s.getGym(), s.listNotes(), s.listCheckIns(), s.getFoodTargets(), s.getTrainingPlan(),
    ])
    return { profile, account, access, edit, gym, notes, checkIns, targets, plan }
  })
  return <QueryState query={query}>{(data) => <Settings {...data} />}</QueryState>
}

function Name({ title, value }: { title: string; value: string }) {
  return (
    <span className="min-w-0">
      <span className="block text-sm font-medium">{title}</span>{' '}
      <span className="block text-xs text-muted">{value}</span>
    </span>
  )
}

function Row({ to, title, value }: { to: string; title: string; value: string }) {
  return (
    <RowLink to={to}>
      <Name title={title} value={value} />
      <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
    </RowLink>
  )
}

function checkInText(checkIns: CheckIn[]): string {
  const on = checkIns.filter((c) => c.on).length
  if (checkIns.length === 0) return 'None set'
  return on === checkIns.length ? 'All on' : `${on} of ${checkIns.length} on`
}

function Settings({ profile, account, access, edit, gym, notes, checkIns, targets, plan }: Data) {
  const agents = access.filter((a) => a.kind === 'agent').length
  const keys = access.length - agents
  const count = (n: number, word: string) => (n === 0 ? `no ${word}s` : plural(n, word))
  const who = `${count(agents, 'agent')}, ${count(keys, 'key')}`

  return (
    <div className="space-y-4">
      <PageHeader title="Settings" meta={`${profile.name} · demo account`} />
      <div className="grid items-start gap-2.5 md:grid-cols-2 md:gap-3 lg:gap-4">
        <Card as="section" aria-label="Set here">
          <h2 className={CARD_TITLE}>Set here</h2>
          <ul className="mt-1 divide-y divide-line">
            <Row to="/settings/appearance" title="Appearance" value="Dark" />
            <Row to="/settings/agents" title="Agents and keys" value={who.charAt(0).toUpperCase() + who.slice(1)} />
            <Row to="/settings/privacy" title="Privacy" value={`Health data ${account.healthData ? 'on' : 'off'}`} />
            <Row to="/settings/subscription" title="Subscription" value={`${CURRENT_PLAN} plan`} />
            <Row to="/settings/data" title="Your data" value="Download it, or delete your account" />
            <Row to="/settings/manual-edit" title="Fix by hand" value={edit.minutesLeft > 0 ? `Open, ${edit.minutesLeft} min left` : 'Closed'} />
            <Row to="/activity" title="What changed" value="Review changes and undo recent ones" />
          </ul>
        </Card>
        <div className="space-y-2.5 md:space-y-3">
          <Card as="section" aria-label="Set by your agent">
            <h2 className={CARD_TITLE}>Set by your agent</h2>
            <ul className="mt-1 divide-y divide-line">
              <li className="flex min-h-11 items-center py-2">
                <Name title="Name and units" value={`${profile.name} · kg · km`} />
              </li>
              <Row to="/settings/gym" title="Your gym" value={gym ? `${gym.barKg} kg bar` : 'Not set'} />
              <Row to="/settings/notes" title="What your agents know" value={notes.length === 0 ? 'No notes' : plural(notes.length, 'note')} />
              <Row to="/coach" title="Coach check-ins" value={checkInText(checkIns)} />
              <Row to="/food/targets" title="Food focus" value={targets.focus} />
              <Row to="/plan" title="Training week" value={plan.days.length === 0 ? 'Not set' : `${plan.days.length} days a week`} />
            </ul>
          </Card>
          <Card>
            <TellClaude phrase="Which of my settings can you change, and how?" />
          </Card>
        </div>
      </div>
    </div>
  )
}
