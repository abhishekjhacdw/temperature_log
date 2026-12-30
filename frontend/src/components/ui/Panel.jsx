// Provides the prototype card surface for grouped content.
function classNames(values) {
  return values.filter(Boolean).join(' ')
}

export function Panel({ children, className = '', surface = false, ...props }) {
  return (
    <section className={classNames(['card', surface ? 'panel-surface' : '', className])} {...props}>
      {children}
    </section>
  )
}
