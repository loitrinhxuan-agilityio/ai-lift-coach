import { Card, CARD_TITLE } from '../../ui/Card'
import { StatusChip } from '../../ui/StatusChip'
import { SettingsSubpage } from './SettingsSubpage'

const THEMES = [
  { id: 'dark', name: 'Dark', about: 'Near-black, with white for the main actions.', built: true },
  { id: 'light', name: 'Light', about: 'Pale background with black text.', built: false },
  { id: 'device', name: 'Match your device', about: 'Follows your system setting.', built: false },
]

export function AppearancePage() {
  return (
    <SettingsSubpage title="Appearance" meta="One theme is built so far">
      <Card>
        <fieldset>
          <legend className={CARD_TITLE}>Theme</legend>
          <div className="mt-1 divide-y divide-line">
            {THEMES.map((theme) => (
              <label key={theme.id} className={`flex min-h-14 items-center gap-3 py-2 has-focus-visible:outline-2 has-focus-visible:outline-text ${theme.built ? 'cursor-pointer' : ''}`}>
                <input type="radio" name="theme" value={theme.id} defaultChecked={theme.built} disabled={!theme.built} className="peer sr-only" />
                <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-line-strong peer-checked:border-text peer-checked:*:bg-text">
                  <span className="size-2.5 rounded-full" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-medium ${theme.built ? '' : 'text-muted'}`}>{theme.name}</span>{' '}
                  <span className="block text-xs text-muted">{theme.about}</span>
                </span>{' '}
                {!theme.built && <StatusChip label="Later" />}
              </label>
            ))}
          </div>
        </fieldset>
      </Card>
    </SettingsSubpage>
  )
}
