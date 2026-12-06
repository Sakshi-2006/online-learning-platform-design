import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CourseOverview } from '@/components/course-overview'
import { EnrollmentPanel } from '@/components/enrollment-panel'
import { LessonList } from '@/components/lesson-list'
import { RatingPanel } from '@/components/rating-panel'
import {
  getCompletedLessonIds,
  getCourseBySlug,
  getCourseLessons,
  getEnrollment,
  getRatingSummary,
  getUserRating,
  isWishlisted,
} from '@/lib/data/courses'
import { getCurrentUser } from '@/lib/session'

type CoursePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params
  const course = await getCourseBySlug(slug)
  if (!course) return { title: 'Course not found | Coursework' }
  return {
    title: `${course.title} | Coursework`,
    description: course.description,
  }
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params
  const course = await getCourseBySlug(slug)
  if (!course) notFound()

  const user = await getCurrentUser()
  const [lessons, ratingSummary, enrollment, userRating, wishlisted, completedLessonIds] = await Promise.all([
    getCourseLessons(course.id),
    getRatingSummary(course.id),
    user ? getEnrollment(user.id, course.id) : Promise.resolve(null),
    user ? getUserRating(user.id, course.id) : Promise.resolve(null),
    user ? isWishlisted(user.id, course.id) : Promise.resolve(false),
    user ? getCompletedLessonIds(user.id, course.id) : Promise.resolve(new Set<string>()),
  ])

  const isEnrolled = enrollment !== null
  const resumeLessonId = lessons.find((lesson) => !completedLessonIds.has(lesson.id))?.id ?? lessons[0]?.id

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-12">
          <CourseOverview course={course} />
          <LessonList lessons={lessons} completedLessonIds={completedLessonIds} isEnrolled={isEnrolled} />
          <RatingPanel
            courseId={course.id}
            summary={ratingSummary}
            userRating={userRating}
            canRate={isEnrolled}
          />
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <EnrollmentPanel
            course={course}
            signedIn={user !== null}
            enrollment={enrollment}
            wishlisted={wishlisted}
            completedCount={completedLessonIds.size}
            lessonCount={lessons.length}
            resumeLessonId={resumeLessonId}
          />
        </aside>
      </div>
    </main>
  )
}
