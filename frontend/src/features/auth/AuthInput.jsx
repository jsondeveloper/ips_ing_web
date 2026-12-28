/** Campo con icono para los formularios de acceso. */
export default function AuthInput({ form, name, icon, placeholder, ...props }) {
  const error = form.errors[name];

  return (
    <>
      <div className="input-group">
        <span className="input-group-text">
          <i className={`bi ${icon}`} aria-hidden="true" />
        </span>
        <input
          name={name}
          className={`form-control ${form.fieldState(name)}`}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-invalid={Boolean(error)}
          value={form.values[name]}
          onChange={form.handleChange}
          {...props}
        />
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </>
  );
}
