import Link from 'next/link'
import type { Lesson } from '@/lib/db/schema'

type LessonSidebarProps = {
  courseTitle: string
  courseSlug: string
  lessons: Lesson[]
  currentLessonId: string
  completedLessonIds: Set<string>
}

export function LessonSidebar({
  courseTitle,
  courseSlug,
  lessons,
  currentLessonId,
  completedLessonIds,
}: LessonSidebarProps) {
  return (
    <aside aria-label="Course lessons" className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
      <Link href={`/courses/${courseSlug}`} className="font-serif text-xl text-balance hover:text-primary">
        {courseTitle}
      </Link>
      <p className="text-sm text-muted-foreground">
        {completedLessonIds.size} of {lessons.length} lessons complete
      </p>
      <ol className="flex flex-col gap-1">
        {lessons.map((lesson) => {
          const isCurrent = lesson.id === currentLessonId
          const isComplete = completedLessonIds.has(lesson.id)
          return (
            <li key={lesson.id}>
              <Link
                href={`/learn/${lesson.id}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                  isCurrent ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>
                  {lesson.position}. {lesson.title}
                </span>
                {isComplete ? <span className="shrink-0 text-xs text-primary">Done</span> : null}
              </Link>
            </li>
          )
        })}
      </ol>
    </aside>
  )
}
