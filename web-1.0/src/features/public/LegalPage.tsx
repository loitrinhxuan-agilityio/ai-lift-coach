import { Link } from 'react-router'
import { Tabs } from '../../ui/Tabs'
import { LEGAL } from './content/legal'
import { PublicPage } from './PublicPage'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'
import { INLINE_LINK } from './styles'

export function LegalPage({ doc }: { doc: keyof typeof LEGAL }) {
  const { tab, heading, sections } = LEGAL[doc]

  return (
    <PublicPage title={`${tab} · AI Lift Coach`} header={<SiteHeader />} footer={<SiteFooter />}>
      <article className="mx-auto w-full max-w-3xl px-4 pt-8 pb-16 md:pt-12 md:pb-24">
        <Tabs label="Legal pages" tabs={[['Privacy', '/privacy'], ['Terms', '/terms']]} />
        <h1 className="mt-6 text-[32px] leading-tight font-semibold tracking-[-0.025em] text-balance md:text-4xl">{heading}</h1>
        <p className="mt-2 text-xs text-muted">Updated 1 December 2026</p>
        <p role="note" className="mt-5 rounded-xl bg-tint-warn p-4 text-sm leading-relaxed">
          <strong className="font-semibold">Sample text for a demonstration. It is not legal advice</strong> and creates no agreement.
        </p>
        <div className="mt-4 divide-y divide-line">
          {sections.map((section) => (
            <section key={section.title} className="py-6">
              <h2 className="text-xl font-semibold tracking-[-0.01em]">{section.title}</h2>
              {section.text?.map((paragraph) => (
                <p key={paragraph} className="mt-3 max-w-[68ch] text-base leading-relaxed text-text-2">{paragraph}</p>
              ))}
              {section.items && (
                <ul className="mt-3 max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-text-2 marker:text-muted">
                  {section.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
        <p className="border-t border-line pt-4 text-sm text-muted">
          Questions about the demonstration? <Link to="/contact" className={`inline-flex min-h-11 items-center ${INLINE_LINK}`}>Open the contact page</Link>
        </p>
      </article>
    </PublicPage>
  )
}
