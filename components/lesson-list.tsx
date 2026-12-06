import Link from 'next/link'
import { formatDuration } from '@/lib/course-meta'
import type { Lesson } from '@/lib/db/schema'

type LessonListProps = {
  lessons: Lesson[]
  completedLessonIds: Set<string>
  isEnrolled: boolean
}

export function LessonList({ lessons, completedLessonIds, isEnrolled }: LessonListProps) {
  return (
    <section aria-labelledby="curriculum-heading" className="flex flex-col gap-4">
      <h2 id="curriculum-heading" className="font-serif text-2xl">
        Curriculum
      </h2>
      <ol className="divide-y divide-border rounded-lg border border-border">
        {lessons.map((lesson) => {
          const isComplete = completedLessonIds.has(lesson.id)
          return (
            <li key={lesson.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-medium">{lesson.title}</span>
                <span className="text-sm text-muted-foreground">
                  {formatDuration(lesson.durationSeconds)}
                  {isComplete ? ' · Completed' : ''}
                </span>
              </div>
              {isEnrolled ? (
                <Link
                  href={`/learn/${lesson.id}`}
                  className="shrink-0 text-sm text-primary underline-offset-4 hover:underline"
                >
                  {isComplete ? 'Review' : 'Open'}
                  <span className="sr-only"> {lesson.title}</span>
                </Link>
              ) : (
                <span className="shrink-0 text-sm text-muted-foreground">Enroll to unlock</span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
