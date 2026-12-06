import { CourseCard } from '@/components/course-card'
import type { CourseSummary } from '@/lib/data/courses'

type CourseGridProps = {
  courses: CourseSummary[]
  emptyMessage?: string
}

export function CourseGrid({ courses, emptyMessage = 'No courses match those filters yet.' }: CourseGridProps) {
  if (courses.length === 0) {
    return (
      <p className="mt-6 rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  )
}
