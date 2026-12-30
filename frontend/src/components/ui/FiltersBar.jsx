// Groups filtering controls using the prototype action layout.
function classNames(values) {
  return values.filter(Boolean).join(' ')
}

export function FiltersBar({ children, className = '', ...props }) {
  return (
    <div className={classNames(['topbar-actions', className])} {...props}>
      {children}
    </div>
  )
}
