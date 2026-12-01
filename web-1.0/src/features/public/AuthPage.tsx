import { useId, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { OUTLINE, PRIMARY, TEXT_LINK } from '../../ui/buttons'
import { Card } from '../../ui/Card'
import { signIn } from './auth'
import { emailError, Field, problems } from './form'
import { PlainHeader } from './PlainHeader'
import { PublicPage } from './PublicPage'
import { INLINE_LINK } from './styles'

const COPY = {
  signin: {
    tab: 'Sign in', heading: 'Sign in', submit: 'Sign in',
    other: { question: 'New here?', to: '/signup', link: 'Create a demo account' },
  },
  signup: {
    tab: 'Create account', heading: 'Create a demo account', submit: 'Create account',
    other: { question: 'Already tried it?', to: '/signin', link: 'Sign in' },
  },
}

const passwordError = (value: string) => (value.length >= 8 ? undefined : 'Use at least 8 characters. Make one up.')

/**
 * The demonstration's sign-in and sign-up. The fields are checked where they are and then
 * cleared: nothing typed is put in state, stored, logged or sent.
 */
export function AuthPage({ mode }: { mode: keyof typeof COPY }) {
  const { tab, heading, submit, other } = COPY[mode]
  const navigate = useNavigate()
  const email = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const googleNote = useId()

  const enter = () => {
    signIn()
    navigate('/today')
  }

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = { email: emailError(email.current!.value), password: passwordError(password.current!.value) }
    setErrors(next)
    if (next.email) return email.current!.focus()
    if (next.password) return password.current!.focus()
    // Emptied first, so the browser has nothing to offer to remember.
    event.currentTarget.reset()
    enter()
  }

  return (
    <PublicPage title={`${tab} · AI Lift Coach`} header={<PlainHeader />}>
      <div className="mx-auto w-full max-w-md px-4 pt-2 pb-16 md:pt-8">
        <Card className="md:p-7">
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-balance">{heading}</h1>
          <p role="note" className="mt-3 rounded-xl bg-tint-warn p-3 text-sm leading-relaxed">
            <strong className="font-semibold">This is a demonstration.</strong> Do not enter a real password. Nothing you type is saved or sent, and any made-up pair will do.
          </p>

          <form noValidate onSubmit={send} className="mt-5 space-y-4">
            <Field ref={email} label="Email" type="email" inputMode="email" autoComplete="email" hint="For example sam@example.com" error={errors.email} />
            {/* No name, no autofill and no password manager: a real password should never get in here. */}
            <Field ref={password} label="Made-up password" type="password" autoComplete="off" data-1p-ignore data-lpignore="true" hint="At least 8 characters" error={errors.password} />
            <div>
              <p role="status" className="mb-2 text-sm text-bad empty:mb-0">{problems(Object.values(errors).filter(Boolean).length)}</p>
              <button type="submit" className={`w-full ${PRIMARY}`}>{submit}</button>
            </div>
          </form>

          <div className="mt-5 border-t border-line pt-5">
            <button type="button" aria-describedby={googleNote} onClick={enter} className={`w-full ${OUTLINE}`}>
              Continue with Google (demo)
            </button>
            <p id={googleNote} className="mt-2 text-center text-xs text-muted">A stand-in button: it contacts nobody and collects nothing.</p>
          </div>
        </Card>

        <div className="mt-5 text-center text-sm text-muted">
          <p>
            {other.question} <Link to={other.to} className={`inline-flex min-h-11 items-center ${INLINE_LINK}`}>{other.link}</Link>
          </p>
          <Link to="/today" className={`${TEXT_LINK} underline`}>Look around without signing in</Link>
          <p className="mt-2 leading-relaxed">
            Read the <Link to="/terms" className={INLINE_LINK}>sample terms</Link> and <Link to="/privacy" className={INLINE_LINK}>privacy notice</Link>.
          </p>
        </div>
      </div>
    </PublicPage>
  )
}
