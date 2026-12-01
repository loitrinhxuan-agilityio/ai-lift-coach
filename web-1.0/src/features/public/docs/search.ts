import { DOC_PAGES, type Block, type DocPage, type DocSection } from './content'

export interface Result {
  page: DocPage
  /** Null when the page as a whole matched by its title. */
  section: DocSection | null
  to: string
}

/** Tool names are written with underscores and typed with spaces. */
const plain = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\s+/g, ' ').trim()

function words(block: Block): string[] {
  switch (block.type) {
    case 'text': return [block.text]
    case 'list':
    case 'steps': return block.items
    case 'code': return [block.label, block.code]
    case 'table': return [...block.head, ...block.rows.flat()]
    case 'links': return block.items.flatMap((item) => [item.label, item.text])
  }
}

const has = (haystack: string, needles: string[]) => needles.every((needle) => haystack.includes(needle))

/**
 * Every word must appear. A page named by the query comes first, then matching
 * headings, then matching text, each in the order of the sidebar.
 */
export function searchDocs(query: string, limit = 8): Result[] {
  const phrase = plain(query)
  if (!phrase) return []
  const wanted = phrase.split(' ')
  const found: (Result & { score: number })[] = []

  for (const page of DOC_PAGES) {
    const title = plain(page.title)
    if (has(plain(`${page.title} ${page.summary}`), wanted)) {
      const score = title === phrase ? 4 : has(title, wanted) ? 3 : 1
      found.push({ page, section: null, to: page.path, score })
    }
    for (const section of page.sections) {
      const heading = plain(section.title)
      const all = plain([section.title, ...section.blocks.flatMap(words)].join(' '))
      if (has(all, wanted)) found.push({ page, section, to: `${page.path}#${section.id}`, score: has(heading, wanted) ? 2 : 0 })
    }
  }

  return found
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score: _, ...rest }) => rest)
}
