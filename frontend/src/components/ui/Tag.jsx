// Renders compact prototype status tags.
function classNames(values) {
  return values.filter(Boolean).join(' ')
}

export function Tag({ children, className = '', tone = 'info', ...props }) {
  const toneClass = tone === 'neutral' ? 'tag-neutral' : ''

  return (
    <span className={classNames(['tag', toneClass, className])} {...props}>
      {children}
    </span>
  )
}
