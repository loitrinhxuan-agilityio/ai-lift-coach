import { useQuery } from '../../data/useQuery'
import { formatDay } from '../../domain/format'
import type { Note } from '../../domain/types'
import { Card, CARD_TITLE } from '../../ui/Card'
import { QueryState } from '../../ui/States'
import { TellClaude } from '../../ui/TellClaude'
import { SettingsSubpage } from './SettingsSubpage'

const AREAS: [Note['area'], string][] = [
  ['training', 'Training'],
  ['units', 'Units'],
  ['other', 'Other'],
  ['diet', 'Diet'],
]

export function NotesPage() {
  const query = useQuery((s) => s.listNotes())
  return (
    <SettingsSubpage title="What your agents know" meta="Every agent you connect reads these notes">
      <QueryState query={query}>
        {(notes) => (
          <>
            {AREAS.map(([area, title]) => {
              const here = notes.filter((n) => n.area === area)
              return (
                <Card key={area} as="section" aria-label={title}>
                  <h2 className={CARD_TITLE}>{title}</h2>
                  {here.length === 0 ? (
                    <p className="mt-1 text-sm text-muted">Nothing noted.</p>
                  ) : (
                    <ul className="mt-1 divide-y divide-line">
                      {here.map((note) => (
                        <li key={note.id} className="py-2">
                          <p className="text-sm">{note.text}</p>
                          <p className="text-xs text-muted">{`From ${note.from} · ${formatDay(note.date)}`}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  {area === 'diet' && <p className="mt-1 text-xs text-muted">Dietary needs are health data: they are kept only while health data is on.</p>}
                </Card>
              )
            })}
            <Card>
              <TellClaude phrase="Which notes do you keep about me, and are they still right?" />
            </Card>
          </>
        )}
      </QueryState>
    </SettingsSubpage>
  )
}
