// Renders prototype button variants from one shared primitive.
const variantClasses = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  icon: 'btn-icon',
}

function classNames(values) {
  return values.filter(Boolean).join(' ')
}

export function Button({
  block = false,
  children,
  className = '',
  type = 'button',
  variant = 'secondary',
  ...props
}) {
  const variantClass = variantClasses[variant] || variantClasses.secondary

  return (
    <button
      className={classNames([variantClass, block ? 'btn-block' : '', className])}
      type={type}
      {...props}
    >
      {children}
    </button>
  )
}
