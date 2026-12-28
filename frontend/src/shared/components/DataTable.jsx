/**
 * Tabla que en pantallas estrechas se convierte en tarjetas (ver crud.css).
 * Columna: { header, render(row), label?: texto en la tarjeta, className? }
 */
export default function DataTable({ id, columns, rows, loading }) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle" id={id}>
        <thead className="table-primary">
          <tr>
            {columns.map((column) => (
              <th key={column.header} scope="col" className={column.className}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => (
                <td key={column.header} data-label={column.label || column.header} className={column.className}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
          {!loading && rows.length === 0 && (
            <tr className="table-empty">
              <td colSpan={columns.length} className="text-center text-muted">
                No hay registros para mostrar.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
