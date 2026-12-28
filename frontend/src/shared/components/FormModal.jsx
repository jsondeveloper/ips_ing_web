import Modal from 'react-bootstrap/Modal';
import ErrorAlert from './ErrorAlert';

/** Ventana modal con el formulario de creación o edición. */
export default function FormModal({ id, show, onClose, children }) {
  return (
    <Modal id={id} show={show} onHide={onClose} size="xl" centered className="crud-modal" aria-labelledby={`${id}-titulo`}>
      <Modal.Body>{children}</Modal.Body>
    </Modal>
  );
}

export function FormCard({ id, formId, icon, title, form, submitLabel = 'Guardar', onCancel, loadError, children }) {
  return (
    <div className="card shadow">
      <div className="card-body">
        <h3 className="mb-4" id={`${id}-titulo`}>
          <i className={`bi ${icon}`} aria-hidden="true" /> {title}
        </h3>
        <ErrorAlert error={form.submitError || loadError} />
        <form id={formId} noValidate onSubmit={form.handleSubmit}>
          <div className="row">{children}</div>
          <div className="mt-3">
            <button type="submit" className="btn btn-guardar me-2" disabled={form.submitting}>
              <i className="bi bi-save" aria-hidden="true" /> {submitLabel}
            </button>
            <button type="button" className="btn btn-volver" onClick={onCancel}>
              <i className="bi bi-arrow-left" aria-hidden="true" /> Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
