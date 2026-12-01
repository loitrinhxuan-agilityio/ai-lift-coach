import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { emailError, Field, problems } from './form'
import { PublicPage } from './PublicPage'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

const TOPICS = ['Something is broken', 'An idea', 'A question about the demo', 'Privacy', 'Something else']
const LIMIT = { subject: 120, message: 2000 }

interface Errors {
  topic?: string
  subject?: string
  message?: string
  email?: string
}

/** Checks a message and throws it away. Only the character counts are kept while typing. */
function ContactForm({ onSent, again }: { onSent(): void; again: boolean }) {
  const first = useRef<HTMLInputElement>(null)
  const subject = useRef<HTMLInputElement>(null)
  const message = useRef<HTMLTextAreaElement>(null)
  const email = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [length, setLength] = useState({ subject: 0, message: 0 })
  const topicError = useId()

  useEffect(() => {
    if (again) first.current?.focus()
  }, [again])

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const next: Errors = {
      topic: form.querySelector('input[name="topic"]:checked') ? undefined : 'Choose a topic',
      subject: subject.current!.value.trim() ? undefined : 'Write a subject',
      message: message.current!.value.trim().length >= 10 ? undefined : 'Write a message of at least 10 characters',
      email: emailError(email.current!.value),
    }
    setErrors(next)
    const wrong = [
      next.topic && first.current,
      next.subject && subject.current,
      next.message && message.current,
      next.email && email.current,
    ].find(Boolean)
    if (wrong) return wrong.focus()
    form.reset()
    onSent()
  }

  return (
    <Card className="md:p-7">
      <form noValidate onSubmit={send} className="space-y-5">
        <fieldset aria-describedby={errors.topic ? topicError : undefined}>
          <legend className="mb-2 text-sm font-medium">What is it about?</legend>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((topic, i) => (
              <label key={topic} className="flex min-h-11 cursor-pointer items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-surface-2 has-checked:border-text has-checked:bg-text has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
                <input ref={i === 0 ? first : undefined} type="radio" name="topic" value={topic} className="sr-only" />
                {topic}
              </label>
            ))}
          </div>
          {errors.topic && <p id={topicError} className="mt-1.5 text-sm text-bad">{errors.topic}</p>}
        </fieldset>

        <Field
          ref={subject} label="Subject" type="text" maxLength={LIMIT.subject} autoComplete="off" error={errors.subject}
          count={`${length.subject} of ${LIMIT.subject}`}
          onChange={(event) => {
            const size = event.target.value.length
            setLength((now) => ({ ...now, subject: size }))
          }}
        />
        <Field
          multiline ref={message} label="Message" rows={6} maxLength={LIMIT.message} error={errors.message}
          count={`${length.message} of ${LIMIT.message}`}
          onChange={(event) => {
            const size = event.target.value.length
            setLength((now) => ({ ...now, message: size }))
          }}
        />
        <Field ref={email} label="Your email" type="email" inputMode="email" autoComplete="email" error={errors.email} hint="For example sam@example.com. It is not used for anything." />

        <div>
          <p role="status" aria-label="Form problems" className="mb-2 text-sm text-bad empty:mb-0">{problems(Object.values(errors).filter(Boolean).length)}</p>
          <button type="submit" className={`w-full md:w-auto md:min-w-40 ${PRIMARY}`}>Send (demo)</button>
        </div>
      </form>
    </Card>
  )
}

function Sent({ onAgain }: { onAgain(): void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <Card className="md:p-7">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold focus:outline-none">Nothing was sent</h2>
      <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-text-2">
        Your message passed the checks. In this demonstration it is then discarded: nothing was stored or sent, and no reply will come.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" onClick={onAgain} className={OUTLINE}>Write another</button>
        <Link to="/" className={`${TEXT_LINK} underline`}>Back to the front page</Link>
      </div>
    </Card>
  )
}

export function ContactPage() {
  const [state, setState] = useState<'writing' | 'sent' | 'again'>('writing')

  return (
    <PublicPage title="Contact · AI Lift Coach" header={<SiteHeader />} footer={<SiteFooter />}>
      <div className="mx-auto w-full max-w-2xl px-4 pt-8 pb-16 md:pt-14 md:pb-24">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.025em] md:text-4xl">Contact us</h1>
        <p role="note" className="mt-4 mb-6 rounded-xl bg-tint-warn p-4 text-sm leading-relaxed">
          <strong className="font-semibold">This is a demonstration: nothing is sent.</strong> The form checks what you write and throws it away. Leave out health details, passwords and keys.
        </p>

        {state === 'sent' ? <Sent onAgain={() => setState('again')} /> : <ContactForm again={state === 'again'} onSent={() => setState('sent')} />}

        <section aria-labelledby="reply-title" className="mt-8 border-t border-line pt-6">
          <h2 id="reply-title" className="text-lg font-medium">Reply times</h2>
          <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-text-2">
            Nobody will reply. There is no support team behind this demonstration, so there is no waiting time to promise.
          </p>
          <Link to="/today" className={`${TEXT_LINK} underline`}>Go to the demo app</Link>
        </section>
      </div>
    </PublicPage>
  )
}
