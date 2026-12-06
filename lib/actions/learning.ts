'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getCompletedLessonIds, getCourseLessons, getEnrollment } from '@/lib/data/courses'
import { db } from '@/lib/db'
import { courses, enrollments, lessonProgress, lessons, ratings, wishlistItems } from '@/lib/db/schema'
import { requireUserId } from '@/lib/session'

const MAX_ID_LENGTH = 100
const MAX_COMMENT_LENGTH = 500

function readId(formData: FormData, field: string) {
  const value = formData.get(field)
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_ID_LENGTH) {
    throw new Error(`Invalid ${field}`)
  }
  return value
}

async function findCourse(courseId: string) {
  const [course] = await db
    .select({ id: courses.id, slug: courses.slug })
    .from(courses)
    .where(eq(courses.id, courseId))
    .limit(1)
  if (!course) throw new Error('Course not found')
  return course
}

export async function enrollInCourse(formData: FormData) {
  const userId = await requireUserId()
  const course = await findCourse(readId(formData, 'courseId'))

  await db
    .insert(enrollments)
    .values({ id: crypto.randomUUID(), userId, courseId: course.id })
    .onConflictDoNothing()

  revalidatePath(`/courses/${course.slug}`)
  revalidatePath('/')
}

export async function toggleWishlist(formData: FormData) {
  const userId = await requireUserId()
  const course = await findCourse(readId(formData, 'courseId'))

  const removed = await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.courseId, course.id)))
    .returning({ id: wishlistItems.id })

  if (removed.length === 0) {
    await db
      .insert(wishlistItems)
      .values({ id: crypto.randomUUID(), userId, courseId: course.id })
      .onConflictDoNothing()
  }

  revalidatePath(`/courses/${course.slug}`)
  revalidatePath('/wishlist')
}

export async function completeLesson(formData: FormData) {
  const userId = await requireUserId()
  const lessonId = readId(formData, 'lessonId')

  const [lesson] = await db
    .select({ id: lessons.id, courseId: lessons.courseId })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1)
  if (!lesson) throw new Error('Lesson not found')

  const enrollment = await getEnrollment(userId, lesson.courseId)
  if (!enrollment) throw new Error('Not enrolled in this course')

  const completedAt = new Date()
  await db
    .insert(lessonProgress)
    .values({ id: crypto.randomUUID(), userId, lessonId, completed: true, completedAt })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.lessonId],
      set: { completed: true, completedAt },
    })

  const [courseLessons, completedLessonIds] = await Promise.all([
    getCourseLessons(lesson.courseId),
    getCompletedLessonIds(userId, lesson.courseId),
  ])
  const everyLessonDone = courseLessons.every((item) => completedLessonIds.has(item.id))
  if (everyLessonDone && enrollment.status !== 'COMPLETED') {
    await db
      .update(enrollments)
      .set({ status: 'COMPLETED', completedAt })
      .where(eq(enrollments.id, enrollment.id))
  }

  const course = await findCourse(lesson.courseId)
  revalidatePath(`/learn/${lessonId}`)
  revalidatePath(`/courses/${course.slug}`)
  revalidatePath('/')
}

export async function submitRating(formData: FormData) {
  const userId = await requireUserId()
  const course = await findCourse(readId(formData, 'courseId'))

  if (!(await getEnrollment(userId, course.id))) throw new Error('Not enrolled in this course')

  const stars = Number(formData.get('stars'))
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error('Invalid rating')

  const rawComment = formData.get('comment')
  const comment =
    typeof rawComment === 'string' ? rawComment.trim().slice(0, MAX_COMMENT_LENGTH) || null : null

  await db
    .insert(ratings)
    .values({ id: crypto.randomUUID(), userId, courseId: course.id, stars, comment })
    .onConflictDoUpdate({
      target: [ratings.userId, ratings.courseId],
      set: { stars, comment },
    })

  revalidatePath(`/courses/${course.slug}`)
  revalidatePath('/')
}
