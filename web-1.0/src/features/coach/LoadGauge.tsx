import type { TrainingLoad } from '../../domain/calc'
import { LOAD_WORDS } from '../../domain/coach'

/* The gauge runs from 0 to 200% of a usual week; the widths follow the band limits. */
const BANDS: { band: TrainingLoad['band']; width: string; range: string }[] = [
  { band: 'low', width: 'w-[40%]', range: 'under 80%' },
  { band: 'building', width: 'w-[25%]', range: '80 to 130%' },
  { band: 'pushing', width: 'w-[10%]', range: '130 to 150%' },
  { band: 'risky', width: 'w-[25%]', range: 'over 150%' },
]

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function LoadGauge({ load }: { load: TrainingLoad }) {
  const percent = Math.round(load.ratio * 100)
  return (
    <div>
      <div role="img" aria-label={`Training load ${percent}% of a usual week: ${LOAD_WORDS[load.band]}`} className="relative py-1">
        <div className="flex gap-0.5">
          {BANDS.map(({ band, width }) => (
            <span key={band} className={`h-2.5 rounded-sm ${width} ${band === load.band ? 'bg-text/45' : 'bg-text/12'}`} />
          ))}
        </div>
        <span className="absolute inset-y-0 w-1 -translate-x-1/2 rounded-full bg-text" style={{ left: `${Math.min(100, percent / 2)}%` }} />
      </div>
      <ul aria-label="Load bands" className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted md:grid-cols-4">
        {BANDS.map(({ band, range }) => (
          <li key={band} className={band === load.band ? 'text-text' : ''}>
            <span className="block font-medium">{capital(LOAD_WORDS[band])}{band === load.band && ' (now)'}</span>{' '}
            <span className="block">{range}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
