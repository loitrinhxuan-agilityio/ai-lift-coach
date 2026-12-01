import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useService } from '../../data/context'
import { useQuery } from '../../data/useQuery'
import { formatDayYear, plural } from '../../domain/format'
import type { Access, Account, Ache, BodyReading, Meal, Note, SavedMeal } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { RowLink } from '../../ui/CardLink'
import { Confirm } from '../../ui/Confirm'
import { Facts } from '../../ui/Facts'
import { ErrorNote, errorText, Notice } from '../../ui/Messages'
import { QueryState } from '../../ui/States'
import { StatusChip } from '../../ui/StatusChip'
import { download } from './download'
import { SettingsSubpage } from './SettingsSubpage'

interface Data {
  account: Account
  readings: BodyReading[]
  meals: Meal[]
  saved: SavedMeal[]
  aches: Ache[]
  notes: Note[]
  access: Access[]
}

export function PrivacyPage() {
  const query = useQuery<Data>(async (s) => {
    const [account, readings, meals, saved, aches, notes, access] = await Promise.all([
      s.getAccount(), s.listBodyReadings(), s.listMeals(), s.listSavedMeals(), s.listAches(), s.listNotes(), s.listAccess(),
    ])
    return { account, readings, meals, saved, aches, notes, access }
  })
  return (
    <SettingsSubpage title="Privacy" meta="Health data and who can read it">
      <QueryState query={query}>{(data) => <Privacy {...data} />}</QueryState>
    </SettingsSubpage>
  )
}

function Privacy({ account, readings, meals, saved, aches, notes, access }: Data) {
  const service = useService()
  const [asking, setAsking] = useState(false)
  const [kept, setKept] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const agents = access.filter((a) => a.kind === 'agent').length

  const run = async (action: () => Promise<void>, done: string) => {
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(done)
    } catch (cause) {
      setError(errorText(cause))
    }
  }

  const save = () =>
    run(async () => {
      const data = await service.exportData()
      const health = {
        exportedOn: data.exportedOn, bodyReadings: data.bodyReadings, meals: data.meals, savedMeals: data.savedMeals,
        aches: data.aches, notes: data.notes.filter((n) => n.health),
      }
      download(`ai-lift-coach-health-${data.exportedOn}.json`, JSON.stringify(health, null, 2), 'application/json')
    }, 'Health data downloaded.')

  return (
    <>
      <Card as="section" aria-label="Health data" className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className={CARD_TITLE}>Health data</h2>
          <StatusChip label={account.healthData ? 'On' : 'Off'} tone={account.healthData ? 'good' : 'plain'} />
        </div>
        {account.healthData ? (
          <>
            <p className="text-sm text-text-2">Body readings, meals, aches and notes about your health.</p>
            <Facts
              rows={[
                ['Agreed', formatDayYear(account.healthAgreedOn)],
                ['Body readings', plural(readings.length, 'day')],
                ['Meals', plural(meals.length, 'meal')],
                ['Usual meals', plural(saved.length, 'meal')],
                ['Ache entries', String(aches.reduce((n, a) => n + a.entries.length, 0))],
                ['Health notes', String(notes.filter((n) => n.health).length)],
              ]}
            />
            {asking ? (
              <Confirm
                question="Turn off health data and delete everything listed here? Your sessions and goals stay. This cannot be undone."
                yes="Delete health data"
                no="Keep it on"
                onYes={() => { setKept(true); setAsking(false); void run(() => service.setHealthData(false), 'Health data is off and was deleted.') }}
                onNo={() => { setKept(true); setAsking(false) }}
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={PRIMARY} onClick={save}>Download health data (JSON)</button>
                <button type="button" autoFocus={kept} className={OUTLINE} onClick={() => setAsking(true)}>Turn off and delete</button>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="text-sm text-text-2">No body readings, meals or aches are kept. Your sessions and goals stay. Turning it on again starts empty.</p>
            <button type="button" autoFocus={kept} className={PRIMARY} onClick={() => run(() => service.setHealthData(true), 'Health data is on again.')}>Turn on again</button>
          </>
        )}
        <Notice text={notice} />
        <ErrorNote message={error} />
      </Card>
      <Card as="section" aria-label="Who can read it">
        <h2 className={CARD_TITLE}>Who can read it</h2>
        <p className="mt-1 text-sm text-text-2">A connected agent can read and change your log.</p>
        <ul className="mt-2 border-t border-line text-sm">
          <RowLink to="/settings/agents">
            <span>{agents === 0 ? 'No agent connected' : `${plural(agents, 'agent')} connected`}</span>
            <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
          </RowLink>
        </ul>
        <p className="border-t border-line pt-3 text-xs text-muted">This demo keeps everything in this page’s memory and sends nothing. Reloading resets it.</p>
      </Card>
    </>
  )
}
