import Link from 'next/link'
import { enrollInCourse, toggleWishlist } from '@/lib/actions/learning'
import { primaryButtonClass, secondaryButtonClass } from '@/lib/button-styles'
import type { Course, Enrollment } from '@/lib/db/schema'

type EnrollmentPanelProps = {
  course: Course
  signedIn: boolean
  enrollment: Enrollment | null
  wishlisted: boolean
  completedCount: number
  lessonCount: number
  resumeLessonId: string | undefined
}

export function EnrollmentPanel({
  course,
  signedIn,
  enrollment,
  wishlisted,
  completedCount,
  lessonCount,
  resumeLessonId,
}: EnrollmentPanelProps) {
  const percent = lessonCount === 0 ? 0 : Math.round((completedCount / lessonCount) * 100)

  return (
    <div className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6">
      {!signedIn ? (
        <>
          <p className="text-sm text-muted-foreground">Create an account to enroll and keep your progress.</p>
          <Link href={`/sign-in?next=${encodeURIComponent(`/courses/${course.slug}`)}`} className={primaryButtonClass}>
            Sign in to enroll
          </Link>
        </>
      ) : enrollment ? (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                {enrollment.status === 'COMPLETED' ? 'Completed' : 'In progress'}
              </span>
              <span className="font-medium">
                {completedCount} of {lessonCount} lessons
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Course progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
            </div>
          </div>
          {resumeLessonId ? (
            <Link href={`/learn/${resumeLessonId}`} className={primaryButtonClass}>
              {completedCount === 0 ? 'Start course' : 'Continue learning'}
            </Link>
          ) : null}
        </>
      ) : (
        <form action={enrollInCourse}>
          <input type="hidden" name="courseId" value={course.id} />
          <button type="submit" className={`${primaryButtonClass} w-full`}>
            Enroll for free
          </button>
        </form>
      )}

      {signedIn ? (
        <form action={toggleWishlist}>
          <input type="hidden" name="courseId" value={course.id} />
          <button type="submit" className={`${secondaryButtonClass} w-full`}>
            {wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          </button>
        </form>
      ) : null}
    </div>
  )
}
