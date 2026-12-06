import Link from 'next/link'
import type { CourseSummary } from '@/lib/data/courses'
import { formatLevel } from '@/lib/course-meta'

type CourseCardProps = {
  course: CourseSummary
  note?: string
}

export function CourseCard({ course, note }: CourseCardProps) {
  return (
    <article className="relative flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/60">
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-wider text-muted-foreground">
        <span>{formatLevel(course.level)}</span>
        <span>{course.learners} enrolled</span>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-serif text-xl leading-snug text-balance">
          <Link
            href={`/courses/${course.slug}`}
            className="after:absolute after:inset-0 hover:text-primary focus-visible:outline-none"
          >
            {course.title}
          </Link>
        </h3>
        {course.subtitle ? <p className="text-sm text-pretty text-muted-foreground">{course.subtitle}</p> : null}
      </div>

      {note ? <p className="text-sm text-primary">{note}</p> : null}

      <ul aria-label="Skills" className="mt-auto flex flex-wrap gap-2">
        {course.skills.slice(0, 3).map((skill) => (
          <li key={skill} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
            {skill}
          </li>
        ))}
      </ul>

      <p className="text-sm text-muted-foreground">
        {course.instructor}
        {course.ratingCount > 0 && course.averageStars !== null
          ? ` · ${course.averageStars.toFixed(1)} from ${course.ratingCount}`
          : ''}
      </p>
    </article>
  )
}
