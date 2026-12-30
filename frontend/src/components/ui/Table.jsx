// Wraps tabular content with prototype table styling.
export function Table({ caption, columns = [], rows = [], children, describedBy }) {
  return (
    <div className="table-wrap">
      <table aria-describedby={describedBy}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children ||
            rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell) => (
                  <td key={cell.key || cell.label}>{cell.content}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
