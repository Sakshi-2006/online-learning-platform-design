import { completeLesson } from '@/lib/actions/learning'
import { primaryButtonClass } from '@/lib/button-styles'

type CompleteLessonFormProps = {
  lessonId: string
  isComplete: boolean
}

export function CompleteLessonForm({ lessonId, isComplete }: CompleteLessonFormProps) {
  if (isComplete) {
    return <p className="text-sm font-medium text-primary">Lesson complete</p>
  }

  return (
    <form action={completeLesson}>
      <input type="hidden" name="lessonId" value={lessonId} />
      <button type="submit" className={primaryButtonClass}>
        Mark lesson complete
      </button>
    </form>
  )
}
