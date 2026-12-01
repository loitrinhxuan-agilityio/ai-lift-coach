import { countedSessions, heaviestSet, newBestCount, sessionPace, sessionsInRange, topSetSeries, totalMinutes, totalVolumeKg, weekStreak, weeklyNewBests, weeklyVolume } from '../../../domain/calc'
import { addDays, weekStart } from '../../../domain/dates'
import { formatDay, formatKg, formatSpan, plural } from '../../../domain/format'
import type { IsoDate, Profile, Session } from '../../../domain/types'
import { StatCard } from '../../../ui/StatCard'
import { Arc, Bars, Meter, Segments } from './graphics'

const PACE = { met: 'Week goal met', onTrack: 'On pace', behind: 'Behind pace' }

/* Two across on phones, beside the figure on medium screens, three across when wide. */
const NARROW = 'md:col-span-4 min-[85rem]:col-span-1'
const HALF = 'md:col-span-6 min-[85rem]:col-span-1'

export function StatGrid({ profile, sessions, today }: { profile: Profile; sessions: Session[]; today: IsoDate }) {
  const from = weekStart(today)
  const to = addDays(from, 6)
  const week = sessionsInRange(sessions, from, to)
  const done = countedSessions(week).length
  const pace = sessionPace(done, profile.weeklySessions, today)
  const squat = heaviestSet(sessions, 'back-squat')
  const squatBars = topSetSeries(sessions, 'back-squat')
  const streak = weekStreak(sessions, today)
  const minutes = totalMinutes(week)
  const running = week.some((s) => s.end === null)
  const atBest = streak.current > 0 && streak.current === streak.best
  const lost = streak.current === 0 && streak.best > 0

  return (
    <>
      <StatCard
        className={NARROW}
        to="/training/sessions"
        title="Sessions this week"
        tone={pace === 'behind' ? 'warn' : 'good'}
        value={String(done)}
        unit={`of ${profile.weeklySessions} sessions`}
        graphic={<Segments done={done} total={profile.weeklySessions} />}
        footer={<><span>{PACE[pace]}</span><span>Mon–Sun</span></>}
      />
      <StatCard
        className={NARROW}
        to="/training/progress"
        title="Volume"
        value={totalVolumeKg(week).toLocaleString('en-US')}
        unit="kg lifted this week"
        graphic={<Bars points={weeklyVolume(sessions, today)} />}
        footer={<span>Last 8 weeks · this one so far</span>}
      />
      <StatCard
        className={NARROW}
        to="/training/exercises/back-squat"
        title="Strength"
        value={squat ? formatKg(squat.weight) : 'None yet'}
        unit={squat ? `kg × ${squat.reps} back squat` : 'back squat'}
        graphic={<Bars points={squatBars} />}
        footer={
          squat ? (
            <>
              <span className="text-text-2">Heaviest set, {formatDay(squat.date)}</span>
              <span>Bars: last {squatBars.length} top sets</span>
            </>
          ) : (
            <span>No back squat sets logged</span>
          )
        }
      />
      <StatCard
        className={NARROW}
        to="/training/progress"
        title="New bests"
        value={String(newBestCount(sessions, from, to))}
        unit="this week"
        graphic={<Bars points={weeklyNewBests(sessions, today)} />}
        footer={<span>Last 8 weeks · this one so far</span>}
      />
      <StatCard
        className={HALF}
        to="/training/progress"
        title="Streak"
        tone={atBest ? 'good' : lost ? 'bad' : undefined}
        value={String(streak.current)}
        unit={`${streak.current === 1 ? 'week' : 'weeks'} in a row`}
        graphic={<Arc fraction={streak.best > 0 ? streak.current / streak.best : 0} />}
        footer={<><span>Longest {plural(streak.best, 'week')}</span>{(atBest || lost) && <span>{atBest ? 'Your longest yet' : 'Streak ended'}</span>}</>}
      />
      <StatCard
        className={`col-span-1 ${HALF}`}
        to="/training/sessions"
        title="Time trained"
        value={formatSpan(minutes)}
        unit="this week"
        graphic={<Meter fraction={minutes / profile.weeklyMinutes} />}
        footer={<span>{`of a ${formatSpan(profile.weeklyMinutes)} weekly goal${running ? ' · workout in progress not included' : ''}`}</span>}
      />
    </>
  )
}
