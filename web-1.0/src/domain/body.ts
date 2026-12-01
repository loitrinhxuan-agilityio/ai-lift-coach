import { formatKg } from './format'
import type { BodyField, BodyReading, IsoDate } from './types'

export interface Metric {
  id: string
  name: string
  unit: string
  /** The recorded field; a calculated measure has none and cannot be edited. */
  field?: BodyField
  calculate?: (reading: BodyReading) => number | undefined
  about: string
}

const tenth = (n: number) => Math.round(n * 10) / 10

export const METRICS: Metric[] = [
  { id: 'weight', name: 'Weight', unit: 'kg', field: 'weightKg', about: 'Weight moves by a kilo or more in a day with water and food. Weigh in the morning before eating, and watch the trend over weeks.' },
  { id: 'body-fat', name: 'Body fat', unit: '%', field: 'bodyFatPct', about: 'The share of your weight that is fat, as a body scan estimates it. Compare scans from the same device, taken at the same time of day.' },
  { id: 'muscle', name: 'Muscle', unit: 'kg', field: 'muscleKg', about: 'Skeletal muscle as estimated by a body scan. It changes slowly, over months.' },
  { id: 'waist', name: 'Waist', unit: 'cm', field: 'waistCm', about: 'Measure around the navel, relaxed, with the same tape. A falling waist with steady weight usually means less fat and more muscle.' },
  {
    id: 'fat-mass', name: 'Fat mass', unit: 'kg',
    calculate: (r) => (r.weightKg === undefined || r.bodyFatPct === undefined ? undefined : tenth((r.weightKg * r.bodyFatPct) / 100)),
    about: 'Calculated here as weight times body fat. To change it, fix the weight or the body fat it comes from.',
  },
  { id: 'visceral-fat', name: 'Visceral fat', unit: 'level', field: 'visceralFat', about: 'A scan’s level for the fat around your organs. Lower is better; each device has its own scale.' },
  { id: 'bmr', name: 'Resting energy', unit: 'kcal', field: 'bmrKcal', about: 'A scan’s estimate of the energy your body uses at rest in a day.' },
  { id: 'resting-hr', name: 'Resting heart rate', unit: 'bpm', field: 'restingHr', about: 'Beats per minute on waking. A rise of several beats over some days can mean poor sleep, illness or hard training.' },
]

export const FIELD_LIMITS: Record<BodyField, [min: number, max: number]> = {
  weightKg: [30, 300], waistCm: [40, 200], bodyFatPct: [3, 60], muscleKg: [10, 80],
  visceralFat: [1, 30], bmrKcal: [800, 4000], restingHr: [30, 150],
}

export interface Point {
  date: IsoDate
  value: number
  source: string
}

export const valueOf = (reading: BodyReading, metric: Metric): number | undefined =>
  metric.field ? reading[metric.field] : metric.calculate!(reading)

/** Oldest first, leaving out readings that do not have this measure. */
export function series(readings: BodyReading[], metric: Metric): Point[] {
  return [...readings]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((reading) => {
      const value = valueOf(reading, metric)
      return value === undefined ? [] : [{ date: reading.date, value, source: reading.source }]
    })
}

/** How the latest value differs from the one before it. */
export function changeSince(points: Point[]): { by: number; since: IsoDate } | null {
  if (points.length < 2) return null
  const [before, last] = points.slice(-2)
  return { by: tenth(last.value - before.value), since: before.date }
}

/** For example "82.2 kg", "19%" or "level 7". */
export function formatMetric(value: number, { unit }: Metric): string {
  if (unit === '%') return `${formatKg(value)}%`
  if (unit === 'level') return `level ${formatKg(value)}`
  if (unit === 'kcal') return `${value.toLocaleString('en-US')} kcal`
  return `${formatKg(value)} ${unit}`
}
