// Shows prototype alert messaging for recoverable errors.
export function Error({ children, title = 'Connection error.' }) {
  return (
    <div className="alert" role="alert">
      <div>
        <strong>{title}</strong> {children}
      </div>
    </div>
  )
}
