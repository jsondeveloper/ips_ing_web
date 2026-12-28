/** Filtra las filas cuyo texto contiene la búsqueda, sin distinguir mayúsculas. */
export function filterRows(rows, query, toTexts) {
  const needle = query.toLowerCase();
  if (!needle) return rows;
  return rows.filter((row) => toTexts(row).some((value) => String(value ?? '').toLowerCase().includes(needle)));
}
