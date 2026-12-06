import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { safeNextPath } from '@/lib/safe-next-path'
import { getCurrentUser } from '@/lib/session'

type SignUpPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { next } = await searchParams
  const nextPath = safeNextPath(next)

  if (await getCurrentUser()) redirect(nextPath)

  return (
    <main className="mx-auto flex max-w-6xl px-4 py-16">
      <AuthForm mode="sign-up" nextPath={nextPath} />
    </main>
  )
}
