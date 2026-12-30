// Presents a labelled metric in the prototype card vocabulary.
export function MetricCard({ label, meta, value }) {
  return (
    <section className="card panel-surface" aria-label={label}>
      <p className="card-kicker">{label}</p>
      <div className="result-value">{value}</div>
      {meta ? <p className="card-meta">{meta}</p> : null}
    </section>
  )
}
