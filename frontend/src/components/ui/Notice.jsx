// Shows a non-blocking message in the prototype card style.
export function Notice({ children, title }) {
  return (
    <aside className="card panel-surface" role="status">
      {title ? <p className="card-kicker">{title}</p> : null}
      <p className="card-body">{children}</p>
    </aside>
  )
}
