import { sql } from 'drizzle-orm'
import { boolean, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

const dateTime = (name: string) => timestamp(name, { withTimezone: true })

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: dateTime('createdAt').notNull().defaultNow(),
  updatedAt: dateTime('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: dateTime('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: dateTime('createdAt').notNull().defaultNow(),
  updatedAt: dateTime('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: dateTime('accessTokenExpiresAt'),
  refreshTokenExpiresAt: dateTime('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: dateTime('createdAt').notNull().defaultNow(),
  updatedAt: dateTime('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: dateTime('expiresAt').notNull(),
  createdAt: dateTime('createdAt').notNull().defaultNow(),
  updatedAt: dateTime('updatedAt').notNull().defaultNow(),
})

export const courses = pgTable('courses', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  description: text('description').notNull(),
  level: text('level').notNull(),
  instructor: text('instructor').notNull(),
  tags: text('tags')
    .array()
    .notNull()
    .default(sql`'{}'`),
  skills: text('skills')
    .array()
    .notNull()
    .default(sql`'{}'`),
  createdAt: dateTime('created_at').notNull().defaultNow(),
})

export const lessons = pgTable('lessons', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull(),
  title: text('title').notNull(),
  contentMd: text('content_md').notNull(),
  videoUrl: text('video_url'),
  position: integer('position').notNull(),
  durationSeconds: integer('duration_seconds').notNull().default(0),
})

export const enrollments = pgTable('enrollments', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  courseId: text('course_id').notNull(),
  status: text('status').notNull().default('ACTIVE'),
  startedAt: dateTime('started_at').notNull().defaultNow(),
  completedAt: dateTime('completed_at'),
})

export const lessonProgress = pgTable('lesson_progress', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  lessonId: text('lesson_id').notNull(),
  completed: boolean('completed').notNull().default(false),
  completedAt: dateTime('completed_at'),
})

export const wishlistItems = pgTable('wishlist_items', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  courseId: text('course_id').notNull(),
  createdAt: dateTime('created_at').notNull().defaultNow(),
})

export const ratings = pgTable('ratings', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  courseId: text('course_id').notNull(),
  stars: integer('stars').notNull(),
  comment: text('comment'),
  createdAt: dateTime('created_at').notNull().defaultNow(),
})

export type Course = typeof courses.$inferSelect
export type Lesson = typeof lessons.$inferSelect
export type Enrollment = typeof enrollments.$inferSelect
