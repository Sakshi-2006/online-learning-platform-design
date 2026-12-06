'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'
import { inputClass, primaryButtonClass } from '@/lib/button-styles'

type AuthFormProps = {
  mode: 'sign-in' | 'sign-up'
  nextPath: string
}

const GENERIC_ERROR = 'We could not complete that request. Check your details and try again.'

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '')

    setError(null)
    setIsPending(true)
    try {
      const result = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        setError(GENERIC_ERROR)
        return
      }
      router.push(nextPath)
      router.refresh()
    } catch {
      setError(GENERIC_ERROR)
    } finally {
      setIsPending(false)
    }
  }

  const switchHref = `${isSignUp ? '/sign-in' : '/sign-up'}?next=${encodeURIComponent(nextPath)}`

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 rounded-lg border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl">{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
        <p className="text-sm text-muted-foreground">
          {isSignUp ? 'Enroll in courses and track your progress.' : 'Sign in to continue learning.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate={false}>
        {isSignUp ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <input id="name" name="name" type="text" autoComplete="name" required className={inputClass} />
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
            minLength={8}
            className={inputClass}
          />
          {isSignUp ? <p className="text-xs text-muted-foreground">At least 8 characters.</p> : null}
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          {isPending ? 'Please wait' : isSignUp ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="text-sm text-muted-foreground">
        {isSignUp ? 'Already have an account? ' : 'New here? '}
        <Link href={switchHref} className="text-primary underline-offset-4 hover:underline">
          {isSignUp ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </div>
  )
}
