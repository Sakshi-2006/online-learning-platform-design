import { and, asc, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm'
import type { Level } from '@/lib/course-meta'
import { db } from '@/lib/db'
import { courses, enrollments, lessonProgress, lessons, ratings, wishlistItems } from '@/lib/db/schema'

const learnerCounts = db
  .select({
    courseId: enrollments.courseId,
    learners: sql<number>`count(*)::int`.as('learners'),
  })
  .from(enrollments)
  .groupBy(enrollments.courseId)
  .as('learner_counts')

const ratingSummaries = db
  .select({
    courseId: ratings.courseId,
    averageStars: sql<number | null>`avg(${ratings.stars})::float`.as('average_stars'),
    ratingCount: sql<number>`count(*)::int`.as('rating_count'),
  })
  .from(ratings)
  .groupBy(ratings.courseId)
  .as('rating_summaries')

function courseSummaries() {
  return db
    .select({
      id: courses.id,
      slug: courses.slug,
      title: courses.title,
      subtitle: courses.subtitle,
      level: courses.level,
      instructor: courses.instructor,
      tags: courses.tags,
      skills: courses.skills,
      learners: sql<number>`coalesce(${learnerCounts.learners}, 0)`,
      averageStars: ratingSummaries.averageStars,
      ratingCount: sql<number>`coalesce(${ratingSummaries.ratingCount}, 0)`,
    })
    .from(courses)
    .leftJoin(learnerCounts, eq(learnerCounts.courseId, courses.id))
    .leftJoin(ratingSummaries, eq(ratingSummaries.courseId, courses.id))
}

export type CourseSummary = Awaited<ReturnType<typeof listCourses>>[number]

export type Recommendation = {
  course: CourseSummary
  sharedTopics: string[]
}

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, '\\$&')
}

function topicsOf(course: { tags: string[]; skills: string[] }) {
  return [...course.tags, ...course.skills]
}

export async function listCourses({ query, level }: { query?: string; level?: Level }) {
  const term = query?.trim().slice(0, 100)
  const conditions: (SQL | undefined)[] = []

  if (term) {
    const pattern = `%${escapeLike(term)}%`
    conditions.push(
      or(
        ilike(courses.title, pattern),
        ilike(courses.subtitle, pattern),
        ilike(courses.description, pattern),
        sql`array_to_string(${courses.tags}, ' ') ilike ${pattern}`,
        sql`array_to_string(${courses.skills}, ' ') ilike ${pattern}`,
      ),
    )
  }
  if (level) conditions.push(eq(courses.level, level))

  return courseSummaries().where(and(...conditions)).orderBy(asc(courses.title))
}

export async function getRecommendations(userId: string, limit = 4): Promise<Recommendation[]> {
  const [catalog, enrolled] = await Promise.all([
    courseSummaries(),
    db.select({ courseId: enrollments.courseId }).from(enrollments).where(eq(enrollments.userId, userId)),
  ])

  const enrolledIds = new Set(enrolled.map((row) => row.courseId))
  const interests = new Set(
    catalog
      .filter((course) => enrolledIds.has(course.id))
      .flatMap(topicsOf)
      .map((topic) => topic.toLowerCase()),
  )

  return catalog
    .filter((course) => !enrolledIds.has(course.id))
    .map((course) => ({
      course,
      sharedTopics: [...new Set(topicsOf(course).filter((topic) => interests.has(topic.toLowerCase())))],
    }))
    .sort((a, b) => b.sharedTopics.length - a.sharedTopics.length || b.course.learners - a.course.learners)
    .slice(0, limit)
}

export async function getCourseBySlug(slug: string) {
  const [course] = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1)
  return course ?? null
}

export function getCourseLessons(courseId: string) {
  return db.select().from(lessons).where(eq(lessons.courseId, courseId)).orderBy(asc(lessons.position))
}

export async function getEnrollment(userId: string, courseId: string) {
  const [row] = await db
    .select()
    .from(enrollments)
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
    .limit(1)
  return row ?? null
}

export async function getCompletedLessonIds(userId: string, courseId: string) {
  const rows = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessons.courseId, courseId),
        eq(lessonProgress.completed, true),
      ),
    )
  return new Set(rows.map((row) => row.lessonId))
}

export async function isWishlisted(userId: string, courseId: string) {
  const [row] = await db
    .select({ id: wishlistItems.id })
    .from(wishlistItems)
    .where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.courseId, courseId)))
    .limit(1)
  return row !== undefined
}

export async function getRatingSummary(courseId: string) {
  const [row] = await db
    .select({
      averageStars: sql<number | null>`avg(${ratings.stars})::float`,
      ratingCount: sql<number>`count(*)::int`,
    })
    .from(ratings)
    .where(eq(ratings.courseId, courseId))
  return row ?? { averageStars: null, ratingCount: 0 }
}

export async function getUserRating(userId: string, courseId: string) {
  const [row] = await db
    .select({ stars: ratings.stars, comment: ratings.comment })
    .from(ratings)
    .where(and(eq(ratings.userId, userId), eq(ratings.courseId, courseId)))
    .limit(1)
  return row ?? null
}

export function getWishlist(userId: string) {
  return courseSummaries()
    .innerJoin(wishlistItems, eq(wishlistItems.courseId, courses.id))
    .where(eq(wishlistItems.userId, userId))
    .orderBy(desc(wishlistItems.createdAt))
}

export async function getLearningView(userId: string, lessonId: string) {
  const [row] = await db
    .select({ lesson: lessons, course: courses })
    .from(lessons)
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(eq(lessons.id, lessonId))
    .limit(1)
  if (!row) return null

  const [enrollment, courseLessons, completedLessonIds] = await Promise.all([
    getEnrollment(userId, row.course.id),
    getCourseLessons(row.course.id),
    getCompletedLessonIds(userId, row.course.id),
  ])

  return {
    course: row.course,
    lesson: row.lesson,
    lessons: courseLessons,
    completedLessonIds,
    isEnrolled: enrollment !== null,
  }
}
