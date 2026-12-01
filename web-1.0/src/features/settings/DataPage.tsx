import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useService } from '../../data/context'
import { signOut } from '../public/auth'
import { useQuery } from '../../data/useQuery'
import { mealsCsv, readingsCsv, setsCsv } from '../../domain/export'
import type { ExportData, Exercise } from '../../domain/types'
import { OUTLINE, PRIMARY } from '../../ui/buttons'
import { Card, CARD_TITLE } from '../../ui/Card'
import { Confirm } from '../../ui/Confirm'
import { Facts } from '../../ui/Facts'
import { ErrorNote, errorText, Notice } from '../../ui/Messages'
import { QueryState } from '../../ui/States'
import { download } from './download'
import { SettingsSubpage } from './SettingsSubpage'

type File = [name: string, text: string, type: 'application/json' | 'text/csv']
type Make = (data: ExportData, exercises: Exercise[]) => File

const JSON_FILE: Make = (data) => [`ai-lift-coach-${data.exportedOn}.json`, JSON.stringify(data, null, 2), 'application/json']
const csv = (name: string, data: ExportData, text: string): File => [`ai-lift-coach-${name}-${data.exportedOn}.csv`, text, 'text/csv']
const TABLES: [label: string, make: Make][] = [
  ['Training sets (CSV)', (data, exercises) => csv('sets', data, setsCsv(data.sessions, exercises))],
  ['Meals (CSV)', (data) => csv('meals', data, mealsCsv(data.meals))],
  ['Body readings (CSV)', (data) => csv('body', data, readingsCsv(data.bodyReadings))],
]

export function DataPage() {
  const query = useQuery(async (s) => {
    const [profile, exercises] = await Promise.all([s.getProfile(), s.listExercises()])
    return { profile, exercises }
  })
  return (
    <SettingsSubpage title="Your data" meta="Download it, or delete your account">
      <QueryState query={query}>{({ profile, exercises }) => <Data name={profile.name} exercises={exercises} />}</QueryState>
    </SettingsSubpage>
  )
}

function Data({ name, exercises }: { name: string; exercises: Exercise[] }) {
  const service = useService()
  const navigate = useNavigate()
  /** Signing out goes to the front page, which says if the account went with it. */
  const leave = (state?: { accountDeleted: true }) => {
    signOut()
    navigate('/', { state })
  }
  const [asking, setAsking] = useState(false)
  const [kept, setKept] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const fail = (cause: unknown) => setError(errorText(cause))

  const save = async (make: Make) => {
    setError('')
    setNotice('')
    try {
      const file = make(await service.exportData(), exercises)
      download(...file)
      setNotice(`Downloaded ${file[0]}`)
    } catch (cause) {
      fail(cause)
    }
  }

  return (
    <>
      <Card as="section" aria-label="Export" className="space-y-3">
        <h2 className={CARD_TITLE}>Export</h2>
        <p className="text-sm text-text-2">Everything you and your agent have logged. Keys are never included.</p>
        <button type="button" className={PRIMARY} onClick={() => save(JSON_FILE)}>Download everything (JSON)</button>
        <div className="flex flex-wrap gap-2 border-t border-line pt-3">
          {TABLES.map(([label, make]) => (
            <button key={label} type="button" className={OUTLINE} onClick={() => save(make)}>{label}</button>
          ))}
        </div>
        {/* Under the buttons, so they do not move as it appears. */}
        <Notice text={notice} />
        <ErrorNote message={error} />
      </Card>
      <Card as="section" aria-label="Account" className="space-y-3">
        <h2 className={CARD_TITLE}>Account</h2>
        <Facts rows={[['Signed in as', `${name}, a demo account`]]} />
        <button type="button" className={OUTLINE} onClick={() => leave()}>Sign out</button>
        <div className="border-t border-line pt-3">
          {asking ? (
            <Confirm
              question="Delete your account and everything in it? This cannot be undone."
              yes="Delete everything"
              no="Keep my account"
              onYes={() => service.deleteAccount().then(() => leave({ accountDeleted: true }), fail)}
              onNo={() => { setKept(true); setAsking(false) }}
            />
          ) : (
            <button type="button" autoFocus={kept} className={OUTLINE} onClick={() => setAsking(true)}>Delete account</button>
          )}
        </div>
      </Card>
    </>
  )
}
