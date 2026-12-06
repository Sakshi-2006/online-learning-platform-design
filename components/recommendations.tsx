import { CourseCard } from '@/components/course-card'
import type { Recommendation } from '@/lib/data/courses'

type RecommendationsProps = {
  items: Recommendation[]
}

function reasonFor(sharedTopics: string[]) {
  if (sharedTopics.length === 0) return 'Popular with learners'
  return `Shares ${sharedTopics.slice(0, 2).join(' and ')}`
}

export function Recommendations({ items }: RecommendationsProps) {
  return (
    <section aria-labelledby="recommended-heading" className="mt-14">
      <h2 id="recommended-heading" className="font-serif text-2xl">
        Recommended for you
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Picked from the topics in the courses you have started.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ course, sharedTopics }) => (
          <CourseCard key={course.id} course={course} note={reasonFor(sharedTopics)} />
        ))}
      </div>
    </section>
  )
}
