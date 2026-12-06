import { CourseFilters } from '@/components/course-filters'
import { CourseGrid } from '@/components/course-grid'
import { Recommendations } from '@/components/recommendations'
import { LEVELS, type Level } from '@/lib/course-meta'
import { getRecommendations, listCourses, type Recommendation } from '@/lib/data/courses'
import { getCurrentUser } from '@/lib/session'

type HomePageProps = {
  searchParams: Promise<{ q?: string; level?: string }>
}

function parseLevel(value: string | undefined): Level | undefined {
  return LEVELS.find((level) => level === value)
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q, level: rawLevel } = await searchParams
  const level = parseLevel(rawLevel)
  const user = await getCurrentUser()

  const [catalog, recommendations] = await Promise.all([
    listCourses({ query: q, level }),
    user ? getRecommendations(user.id) : Promise.resolve<Recommendation[]>([]),
  ])

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <section className="flex max-w-2xl flex-col gap-4">
        <p className="text-sm uppercase tracking-widest text-primary">Online learning</p>
        <h1 className="font-serif text-4xl leading-tight text-balance sm:text-5xl">
          Courses that build on what you already know
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          Work through short lessons, check your progress, and find the next course from the topics you are
          studying.
        </p>
      </section>

      {recommendations.length > 0 ? <Recommendations items={recommendations} /> : null}

      <section aria-labelledby="catalog-heading" className="mt-14">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="catalog-heading" className="font-serif text-2xl">
            Catalog
          </h2>
          <CourseFilters query={q ?? ''} level={level} />
        </div>
        <CourseGrid courses={catalog} />
      </section>
    </main>
  )
}
