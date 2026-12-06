type LessonContentProps = {
  markdown: string
  title: string
}

export function LessonContent({ markdown, title }: LessonContentProps) {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  const leadingHeading = blocks[0]?.startsWith('## ') ? blocks[0].slice(3).trim() : null
  const body = leadingHeading === title ? blocks.slice(1) : blocks

  return (
    <div className="flex max-w-2xl flex-col gap-5 text-lg leading-relaxed">
      {body.map((block, index) =>
        block.startsWith('## ') ? (
          <h2 key={index} className="pt-2 font-serif text-2xl">
            {block.slice(3)}
          </h2>
        ) : (
          <p key={index} className="text-pretty">
            {block}
          </p>
        ),
      )}
    </div>
  )
}
