export default function PageToolbar({ icon, title, query, onQueryChange, placeholder, createLabel, onCreate }) {
  return (
    <div className="toolbar">
      <h3>
        <i className={`bi ${icon}`} aria-hidden="true" /> {title}
      </h3>
      <input
        type="search"
        id="buscador"
        className="form-control form-control-sm"
        placeholder={placeholder}
        aria-label={placeholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <button type="button" id="limpiarFiltros" className="btn btn-outline-secondary btn-sm" onClick={() => onQueryChange('')}>
        <i className="bi bi-x-circle" aria-hidden="true" /> Limpiar
      </button>
      <button type="button" id="btnCrear" className="btn btn-primary btn-sm" onClick={onCreate}>
        <i className="bi bi-plus-circle" aria-hidden="true" /> {createLabel}
      </button>
    </div>
  );
}
