import Link from 'next/link'
import { SignOutButton } from '@/components/sign-out-button'
import { primaryButtonClass } from '@/lib/button-styles'
import { getCurrentUser } from '@/lib/session'

export async function SiteHeader() {
  const user = await getCurrentUser()

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="font-serif text-2xl tracking-tight">
          Coursework
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-5 text-sm">
          {user ? (
            <>
              <Link href="/wishlist" className="text-muted-foreground transition-colors hover:text-foreground">
                Wishlist
              </Link>
              <span className="hidden text-muted-foreground sm:inline">{user.name}</span>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/sign-in" className="text-muted-foreground transition-colors hover:text-foreground">
                Sign in
              </Link>
              <Link href="/sign-up" className={primaryButtonClass}>
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
