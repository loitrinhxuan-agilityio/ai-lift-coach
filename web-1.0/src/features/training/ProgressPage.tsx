import { useState } from 'react'
import { Link } from 'react-router'
import { bestLifts, e1rm, exerciseHistory, improvedLiftCount, muscleHighlight, muscleSets, sessionsInRange, totalVolumeKg, weekStreak, workingSets, yearWeeks } from '../../domain/calc'
import { addDays, weekStart } from '../../domain/dates'
import { formatDay, formatDuration, formatKg, formatPace, plural } from '../../domain/format'
import type { BodyReading, Exercise, Program, Session } from '../../domain/types'
import { Card, CARD_TITLE, METRIC } from '../../ui/Card'
import { LineChart } from '../../ui/LineChart'
import { MuscleFigure } from '../../ui/MuscleFigure'
import { MuscleLegend, MuscleList } from '../../ui/MuscleKey'
import { Segmented } from '../../ui/Segmented'
import { EmptyState } from '../../ui/States'
import { useTraining, type TrainingData } from './TrainingLayout'
import { YearGrid } from './YearGrid'

type Activity = 'lifts' | 'runs'
type Period = '4' | '12' | 'all'

export function ProgressPage() {
  return <Progress {...useTraining()} />
}

function Progress({ day, profile, program, readings, sessions, exercises }: TrainingData) {
  const [activity, setActivity] = useState<Activity>('lifts')
  const [period, setPeriod] = useState<Period>('all')
  // A workout in progress counts once it is finished.
  const finished = sessions.filter((s) => s.end !== null)
  const inPeriod = period === 'all' ? sessions : sessionsInRange(sessions, addDays(day.today, -7 * Number(period) + 1), day.today)

  const trainedWeeks = new Set(finished.map((s) => weekStart(s.date))).size
  const allWeeks = yearWeeks(finished, profile.startDate, day.today)
  const weeksSinceStart = allWeeks.filter((w) => w.start >= weekStart(profile.startDate) && w.state !== 'future').length
  const distance = finished.reduce((sum, s) => sum + (s.cardio?.distanceKm ?? 0), 0)
  const totals: [string, string][] = [
    ['Workouts', String(finished.length)],
    ['Lifted', `${(totalVolumeKg(finished) / 1000).toFixed(1)} t`],
    ['Distance', `${formatKg(distance)} km`],
    ['Weeks trained', `${trainedWeeks} of ${weeksSinceStart}`],
    ['Lifts improved', String(improvedLiftCount(finished))],
  ]

  return (
    <>
      <p className="text-xs text-muted">Since you started on {formatDay(profile.startDate)}</p>
      <div role="group" aria-label="Totals" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {totals.map(([label, value]) => (
          <Card key={label} className="max-md:last:col-span-2">
            <p className={CARD_TITLE}>{label}</p>{' '}
            <p className={`mt-2 ${METRIC}`}>{value}</p>
          </Card>
        ))}
      </div>

      <Trends program={program} readings={readings} />

      <div className="flex flex-wrap justify-between gap-2">
        <Segmented<Activity> label="Activity" value={activity} onChange={setActivity} options={[{ value: 'lifts', label: 'Lifts' }, { value: 'runs', label: 'Runs' }]} />
        <Segmented<Period> label="Period" value={period} onChange={setPeriod} options={[{ value: '4', label: '4 weeks' }, { value: '12', label: '12 weeks' }, { value: 'all', label: 'All' }]} />
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[2fr_1fr]">
        {activity === 'lifts' ? <Lifts sessions={inPeriod} exercises={exercises} /> : <Runs sessions={inPeriod} />}
        <Muscles sessions={inPeriod} exercises={exercises} />
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <Bests sessions={finished} exercises={exercises} />
        <Card as="section">
          <h2 className={CARD_TITLE}>Your year</h2>
          <p className="mb-3 text-xs text-muted">Longest streak: {plural(weekStreak(finished, day.today).best, 'week')}</p>
          <YearGrid weeks={allWeeks} />
        </Card>
      </div>
    </>
  )
}

function Trends({ program, readings }: { program: Program; readings: BodyReading[] }) {
  const series = (pick: (r: BodyReading) => number | undefined) =>
    readings.flatMap((r) => {
      const value = pick(r)
      return value === undefined ? [] : [{ label: formatDay(r.date), value }]
    })
  const charts = [
    { label: 'Weight', unit: 'kg', points: series((r) => r.weightKg) },
    { label: 'Waist', unit: 'cm', points: series((r) => r.waistCm) },
    { label: 'Body fat', unit: '%', points: series((r) => r.bodyFatPct) },
  ]
  return (
    <Card>
      <h2 className={CARD_TITLE}>Week {program.week} of {program.weeks} · {program.name}</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {charts.map((chart) => (
          <div key={chart.label}>
            <p className="text-xs font-medium text-text-2">{chart.label}</p>
            <LineChart {...chart} />
          </div>
        ))}
      </div>
    </Card>
  )
}

function Lifts({ sessions, exercises }: { sessions: Session[]; exercises: Exercise[] }) {
  const lifts = exercises.flatMap((exercise) => {
    const bodyweight = exercise.equipment === 'bodyweight'
    const points = exerciseHistory(sessions, exercise.id).flatMap((entry) => {
      const values = workingSets(entry.sets).map((s) => (bodyweight ? s.reps : e1rm(s.weight, s.reps)))
      return values.length > 0 ? [{ label: formatDay(entry.date), value: Math.max(...values) }] : []
    })
    return points.length > 0 ? [{ exercise, points, unit: bodyweight ? 'reps' : 'kg' }] : []
  })
  if (lifts.length === 0) return <EmptyState title="No lifts in this period" />

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {lifts.map(({ exercise, points, unit }) => {
        const change = Math.round((points[points.length - 1].value - points[0].value) * 10) / 10
        return (
          <Card key={exercise.id}>
            <div className="flex justify-between gap-2">
              <Link to={`/training/exercises/${exercise.id}`} className="py-0.5 text-sm font-medium underline-offset-4 hover:underline">{exercise.name}</Link>
              <span className="text-right text-xs text-muted tabular-nums">{change > 0 ? '+' : ''}{change} {unit === 'kg' ? 'kg est. 1RM' : unit}</span>
            </div>
            <LineChart label={`${exercise.name} progress`} unit={unit} points={points} />
          </Card>
        )
      })}
    </div>
  )
}

function Runs({ sessions }: { sessions: Session[] }) {
  const runs = sessions.filter((s) => s.cardio && s.end !== null).reverse()
  if (runs.length === 0) return <EmptyState title="No runs in this period" />
  return (
    <Card>
      <h2 className={CARD_TITLE}>Run pace</h2>
      <p className="text-xs text-muted">Time per km; lower is faster.</p>
      <LineChart label="Run pace" unit="/km" format={formatDuration} points={runs.map((s) => ({ label: formatDay(s.date), value: s.cardio!.seconds / s.cardio!.distanceKm }))} />
      <ul className="mt-3 divide-y divide-line text-sm">
        {[...runs].reverse().map((s) => (
          <li key={s.id}>
            <Link to={`/training/sessions/${s.id}`} className="flex min-h-11 items-center justify-between hover:underline">
              <span>{formatDay(s.date)}</span>
              <span className="text-muted">{formatKg(s.cardio!.distanceKm)} km · {formatPace(s.cardio!.seconds, s.cardio!.distanceKm)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Muscles({ sessions, exercises }: { sessions: Session[]; exercises: Exercise[] }) {
  const trained = muscleSets(sessions, exercises)
  return (
    <Card as="section" aria-label="Muscles trained">
      <h2 className={CARD_TITLE}>Muscles trained</h2>
      <div className="my-3 h-64"><MuscleFigure view="both" highlight={muscleHighlight(trained)} title="Muscles trained in this period" /></div>
      <MuscleLegend />
      <MuscleList className="mt-3 border-t border-line" trained={trained} describe={(sets) => (sets.main > 0 ? plural(sets.main, 'set') : `${sets.helping} helping`)} />
    </Card>
  )
}

function Bests({ sessions, exercises }: { sessions: Session[]; exercises: Exercise[] }) {
  const lifts = bestLifts(sessions)
  const fastest = sessions
    .filter((s) => s.cardio)
    .sort((a, b) => a.cardio!.seconds / a.cardio!.distanceKm - b.cardio!.seconds / b.cardio!.distanceKm)[0]
  return (
    <Card as="section" aria-label="Bests">
        <h2 className={CARD_TITLE}>Bests</h2>
        <ul className="mt-2 divide-y divide-line text-sm">
          {exercises.filter((e) => lifts[e.id]).map((e) => (
            <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2">
              <Link to={`/training/exercises/${e.id}`} className="py-0.5 underline-offset-4 hover:underline">{e.name}</Link>
              <span className="ml-auto text-xs whitespace-nowrap text-muted tabular-nums">
                {lifts[e.id].weight > 0 ? `${formatKg(Math.round(lifts[e.id].e1rm))} kg est. 1RM` : `${lifts[e.id].reps} reps`} · {formatDay(lifts[e.id].date)}
              </span>
            </li>
          ))}
          {fastest && (
            <li className="flex flex-wrap items-baseline justify-between gap-x-3 py-2">
              <Link to={`/training/sessions/${fastest.id}`} className="py-0.5 underline-offset-4 hover:underline">Fastest run</Link>
              <span className="ml-auto text-xs whitespace-nowrap text-muted tabular-nums">{formatPace(fastest.cardio!.seconds, fastest.cardio!.distanceKm)} /km · {formatDay(fastest.date)}</span>
            </li>
          )}
        </ul>
    </Card>
  )
}
