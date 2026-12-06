import { CourseGrid } from '@/components/course-grid'
import { getWishlist } from '@/lib/data/courses'
import { requireUserOrRedirect } from '@/lib/session'

export default async function WishlistPage() {
  const user = await requireUserOrRedirect('/wishlist')
  const items = await getWishlist(user.id)

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl">Wishlist</h1>
        <p className="text-muted-foreground">Courses you saved for later.</p>
      </header>
      <CourseGrid courses={items} emptyMessage="Nothing saved yet. Save a course from its page to find it here." />
    </main>
  )
}
