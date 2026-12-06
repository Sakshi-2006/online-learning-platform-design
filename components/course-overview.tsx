import type { Course } from '@/lib/db/schema'
import { formatLevel } from '@/lib/course-meta'

type CourseOverviewProps = {
  course: Course
}

export function CourseOverview({ course }: CourseOverviewProps) {
  return (
    <section aria-labelledby="course-title" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span className="rounded-full border border-border px-3 py-1">{formatLevel(course.level)}</span>
        <span>Taught by {course.instructor}</span>
      </div>

      <h1 id="course-title" className="font-serif text-4xl leading-tight text-balance sm:text-5xl">
        {course.title}
      </h1>

      {course.subtitle ? <p className="text-lg text-pretty text-muted-foreground">{course.subtitle}</p> : null}

      <p className="max-w-2xl leading-relaxed text-pretty">{course.description}</p>

      <ul aria-label="Skills you will build" className="flex flex-wrap gap-2">
        {course.skills.map((skill) => (
          <li key={skill} className="rounded-full bg-secondary px-3 py-1 text-sm">
            {skill}
          </li>
        ))}
      </ul>
    </section>
  )
}
