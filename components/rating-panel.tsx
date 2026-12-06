import { submitRating } from '@/lib/actions/learning'
import { inputClass, primaryButtonClass } from '@/lib/button-styles'

type RatingPanelProps = {
  courseId: string
  summary: { averageStars: number | null; ratingCount: number }
  userRating: { stars: number; comment: string | null } | null
  canRate: boolean
}

function summaryText(averageStars: number | null, ratingCount: number) {
  if (ratingCount === 0 || averageStars === null) return 'No ratings yet'
  const noun = ratingCount === 1 ? 'rating' : 'ratings'
  return `${averageStars.toFixed(1)} average from ${ratingCount} ${noun}`
}

export function RatingPanel({ courseId, summary, userRating, canRate }: RatingPanelProps) {
  return (
    <section aria-labelledby="ratings-heading" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="ratings-heading" className="font-serif text-2xl">
          Ratings
        </h2>
        <p className="text-sm text-muted-foreground">{summaryText(summary.averageStars, summary.ratingCount)}</p>
      </div>

      {canRate ? (
        <form action={submitRating} className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5">
          <input type="hidden" name="courseId" value={courseId} />

          <div className="flex flex-col gap-2 sm:max-w-xs">
            <label htmlFor="stars" className="text-sm font-medium">
              Your rating
            </label>
            <select
              id="stars"
              name="stars"
              defaultValue={userRating?.stars ?? 5}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? 'star' : 'stars'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="comment" className="text-sm font-medium">
              Comment (optional)
            </label>
            <textarea
              id="comment"
              name="comment"
              rows={3}
              maxLength={500}
              defaultValue={userRating?.comment ?? ''}
              className={`${inputClass} h-auto py-2`}
            />
          </div>

          <button type="submit" className={`${primaryButtonClass} self-start`}>
            {userRating ? 'Update rating' : 'Submit rating'}
          </button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">Enroll in this course to leave a rating.</p>
      )}
    </section>
  )
}
