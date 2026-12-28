export default function RowActions({ entity, onEdit, onDelete }) {
  return (
    <div className="d-flex justify-content-center flex-wrap gap-1">
      <button type="button" className="btn btn-sm btn-editar" aria-label={`Editar ${entity}`} onClick={onEdit}>
        <i className="bi bi-pencil-square" aria-hidden="true" />
      </button>
      <button type="button" className="btn btn-sm btn-eliminar" aria-label={`Eliminar ${entity}`} onClick={onDelete}>
        <i className="bi bi-trash" aria-hidden="true" />
      </button>
    </div>
  );
}
