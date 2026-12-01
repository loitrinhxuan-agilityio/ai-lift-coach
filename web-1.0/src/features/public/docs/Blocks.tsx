import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { CodeBlock } from '../CodeBlock'
import type { Block } from './content'
import { Breakable } from './text'

const PROSE = 'max-w-[68ch] text-base leading-relaxed text-text-2'
const LIST = `${PROSE} space-y-2 pl-5 marker:text-muted`

export function DocBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return <p className={PROSE}><Breakable>{block.text}</Breakable></p>
    case 'list':
      return <ul className={`${LIST} list-disc`}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>
    case 'steps':
      return <ol className={`${LIST} list-decimal`}>{block.items.map((item) => <li key={item}>{item}</li>)}</ol>
    case 'code':
      return <CodeBlock label={block.label} code={block.code} />
    case 'table':
      return (
        <div data-scroll className="overflow-x-auto">
          <table aria-label={block.label} className="w-full border-y border-line text-left text-sm">
            <thead>
              <tr className="text-xs text-muted">
                {block.head.map((head) => <th key={head} scope="col" className="py-2.5 pr-4 align-bottom font-normal last:pr-0">{head}</th>)}
              </tr>
            </thead>
            <tbody>
              {block.rows.map(([first, ...rest]) => (
                <tr key={first} className="border-t border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-medium"><Breakable>{first}</Breakable></th>
                  {rest.map((cell, i) => <td key={i} className="py-3 pr-4 text-text-2 last:pr-0">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'links':
      return (
        <ul className="divide-y divide-line border-y border-line">
          {block.items.map(({ to, label, text }) => (
            <li key={to}>
              <Link to={to} className="group flex min-h-14 items-center justify-between gap-4 py-3">
                <span>
                  <span className="block text-base font-medium underline-offset-4 group-hover:underline">{label}</span>{' '}
                  <span className="block text-sm text-muted">{text}</span>
                </span>
                <ArrowRight aria-hidden className="size-4 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )
  }
}
