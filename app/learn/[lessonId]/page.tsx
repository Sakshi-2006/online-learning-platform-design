import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { CompleteLessonForm } from '@/components/complete-lesson-form'
import { LessonContent } from '@/components/lesson-content'
import { LessonSidebar } from '@/components/lesson-sidebar'
import { getLearningView } from '@/lib/data/courses'
import { requireUserOrRedirect } from '@/lib/session'

type LearnPageProps = {
  params: Promise<{ lessonId: string }>
}

export default async function LearnPage({ params }: LearnPageProps) {
  const { lessonId } = await params
  const user = await requireUserOrRedirect(`/learn/${lessonId}`)

  const view = await getLearningView(user.id, lessonId)
  if (!view) notFound()
  if (!view.isEnrolled) redirect(`/courses/${view.course.slug}`)

  const { course, lesson, lessons, completedLessonIds } = view
  const lessonIndex = lessons.findIndex((item) => item.id === lesson.id)
  const previousLesson = lessons[lessonIndex - 1]
  const nextLesson = lessons[lessonIndex + 1]

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_300px]">
      <article className="flex min-w-0 flex-col gap-8">
        <header className="flex flex-col gap-3">
          <Link href={`/courses/${course.slug}`} className="text-sm text-muted-foreground hover:text-foreground">
            {course.title}
          </Link>
          <h1 className="font-serif text-4xl leading-tight text-balance">{lesson.title}</h1>
        </header>

        <LessonContent markdown={lesson.contentMd} title={lesson.title} />

        <div className="flex flex-col gap-6 border-t border-border pt-6">
          <CompleteLessonForm lessonId={lesson.id} isComplete={completedLessonIds.has(lesson.id)} />

          <nav aria-label="Lesson pagination" className="flex flex-col gap-3 text-sm sm:flex-row sm:justify-between">
            {previousLesson ? (
              <Link href={`/learn/${previousLesson.id}`} className="text-muted-foreground hover:text-foreground">
                Previous: {previousLesson.title}
              </Link>
            ) : (
              <span />
            )}
            {nextLesson ? (
              <Link href={`/learn/${nextLesson.id}`} className="text-primary underline-offset-4 hover:underline">
                Next: {nextLesson.title}
              </Link>
            ) : null}
          </nav>
        </div>
      </article>

      <LessonSidebar
        courseTitle={course.title}
        courseSlug={course.slug}
        lessons={lessons}
        currentLessonId={lesson.id}
        completedLessonIds={completedLessonIds}
      />
    </main>
  )
}
