interface Props {
  label: string
  points: { label: string; value: number }[]
  unit: string
  /** How to write a value; defaults to one decimal place. */
  format?: (value: number) => string
}

const WIDTH = 480
const HEIGHT = 160
const PAD = 10

const round = (n: number) => Math.round(n * 10) / 10

export function LineChart({ label, points, unit, format = (value) => String(round(value)) }: Props) {
  if (points.length === 0) return <p className="py-6 text-sm text-muted">No history yet</p>

  const values = points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const x = (i: number) => (points.length === 1 ? WIDTH / 2 : PAD + (i * (WIDTH - 2 * PAD)) / (points.length - 1))
  const y = (value: number) => (max === min ? HEIGHT / 2 : HEIGHT - PAD - ((value - min) * (HEIGHT - 2 * PAD)) / (max - min))
  const first = points[0]
  const last = points[points.length - 1]

  return (
    <figure>
      <figcaption className="flex justify-between text-xs text-muted">
        <span>{min === max ? `${format(max)} ${unit}` : `${format(min)} – ${format(max)} ${unit}`}</span>
        <span>
          latest {format(last.value)} {unit}
        </span>
      </figcaption>
      <svg role="img" aria-label={label} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="mt-1 w-full">
        <polyline
          fill="none"
          strokeWidth="2"
          className="stroke-chart"
          points={points.map((point, i) => `${x(i)},${y(point.value)}`).join(' ')}
        />
        {points.map((point, i) => (
          <circle key={`${point.label}-${i}`} cx={x(i)} cy={y(point.value)} r="4" className="fill-chart">
            <title>{`${point.label}: ${format(point.value)} ${unit}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between text-xs text-muted">
        <span>{first.label}</span>
        {points.length > 1 && <span>{last.label}</span>}
      </div>
    </figure>
  )
}
