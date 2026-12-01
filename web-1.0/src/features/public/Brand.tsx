import { Dumbbell } from 'lucide-react'
import { Link } from 'react-router'

export function Brand() {
  return (
    <Link to="/" className="flex min-h-11 shrink-0 items-center gap-2.5 font-semibold">
      <Dumbbell aria-hidden className="size-5 shrink-0" />
      AI Lift Coach
    </Link>
  )
}
