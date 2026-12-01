import { useId } from 'react'
import { Link } from 'react-router'
import { Brand } from './Brand'
import { COLUMN, NAV_LINK } from './styles'

const GROUPS: [title: string, links: [name: string, to: string][]][] = [
  ['Product', [['How it works', '/#how'], ['Features', '/#features'], ['Pricing', '/#pricing'], ['Demo app', '/today']]],
  ['Docs', [['Guides', '/docs'], ['API reference', '/docs/api'], ['Changelog', '/docs/changelog']]],
  ['Account', [['Sign in', '/signin'], ['Sign up', '/signup'], ['How an agent connects', '/connector']]],
  ['Legal and help', [['Privacy', '/privacy'], ['Terms', '/terms'], ['Contact', '/contact']]],
]

function Group({ title, links }: { title: string; links: [string, string][] }) {
  const id = useId()
  return (
    <div>
      <p id={id} className="text-xs text-muted">{title}</p>
      <ul aria-labelledby={id} className="mt-1">
        {links.map(([name, to]) => (
          <li key={to}>
            <Link to={to} className={`${NAV_LINK} w-fit min-w-11`}>{name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className={`${COLUMN} py-12`}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {GROUPS.map(([title, links]) => <Group key={title} title={title} links={links} />)}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line pt-6">
          <Brand />
          <p className="text-xs text-muted">A demonstration. All figures are invented and nothing is for sale.</p>
        </div>
      </div>
    </footer>
  )
}
