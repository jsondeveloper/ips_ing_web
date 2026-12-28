/**
 * Campo de formulario con etiqueta y mensaje de validación.
 * `as` puede ser "input" o "select"; el resto de propiedades van al control.
 */
export default function FormField({ form, name, label, as: Control = 'input', ...props }) {
  const id = `campo-${name}`;
  const error = form.errors[name];

  return (
    <div className="col-md-6 mb-3">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <Control
        id={id}
        name={name}
        className={`form-control ${form.fieldState(name)}`}
        value={form.values[name] ?? ''}
        onChange={form.handleChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <div className="invalid-feedback d-block" id={`${id}-error`}>
          {error}
        </div>
      )}
    </div>
  );
}
