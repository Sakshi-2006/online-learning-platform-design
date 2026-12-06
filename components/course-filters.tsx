import { primaryButtonClass, inputClass } from '@/lib/button-styles'
import { LEVELS, formatLevel, type Level } from '@/lib/course-meta'

type CourseFiltersProps = {
  query: string
  level?: Level
}

export function CourseFilters({ query, level }: CourseFiltersProps) {
  return (
    <form action="/" className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
      <div className="flex flex-col gap-1 sm:w-72">
        <label htmlFor="course-search" className="sr-only">
          Search courses
        </label>
        <input
          id="course-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search topics, skills, instructors"
          className={inputClass}
        />
      </div>
      <div className="flex gap-3">
        <label htmlFor="course-level" className="sr-only">
          Level
        </label>
        <select
          id="course-level"
          name="level"
          defaultValue={level ?? ''}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:w-44"
        >
          <option value="">All levels</option>
          {LEVELS.map((option) => (
            <option key={option} value={option}>
              {formatLevel(option)}
            </option>
          ))}
        </select>
        <button type="submit" className={primaryButtonClass}>
          Apply
        </button>
      </div>
    </form>
  )
}
