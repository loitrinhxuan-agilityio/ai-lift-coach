import { Link } from 'react-router'
import { PRIMARY } from '../ui/buttons'
import { StatePage } from '../ui/StatePage'

export function NotFound() {
  return (
    <StatePage title="Page not found" text="That address does not match a screen.">
      <Link to="/today" className={PRIMARY}>Go to Today</Link>
    </StatePage>
  )
}
