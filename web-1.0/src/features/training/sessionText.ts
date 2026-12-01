import { sessionMinutes, volumeKg, workingSets } from '../../domain/calc'
import { formatDuration, formatKg, formatPace, plural } from '../../domain/format'
import type { Session } from '../../domain/types'

export const KIND_LABEL: Record<Session['kind'], string> = { strength: 'Strength', cardio: 'Cardio', outdoor: 'Outdoors' }

export function sessionSummary(session: Session): string {
  if (session.cardio) {
    const { distanceKm, seconds } = session.cardio
    return `${formatKg(distanceKm)} km · ${formatDuration(seconds)} · ${formatPace(seconds, distanceKm)} /km`
  }
  const sets = session.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)
  const time = session.end === null ? [] : [`${sessionMinutes(session)} min`]
  return [...time, plural(sets, 'set'), `${formatKg(Math.round(volumeKg(session)))} kg`].join(' · ')
}
