import { useState } from 'react';

/**
 * Formulario controlado con validación en el cliente.
 * Los errores aparecen al enviar y se actualizan mientras se corrige;
 * los que devuelve la API se muestran junto al campo correspondiente.
 *
 * Si la validación depende de datos que cambian con los valores (p. ej. las
 * horas libres), `useValidationData(values)` es un hook que los obtiene antes
 * de validar; se reciben como segundo argumento de `validate` y en `data`.
 */
const useNoData = () => undefined;

export function useForm({
  initialValues,
  validate,
  onSubmit,
  serverFields = {},
  useValidationData = useNoData,
}) {
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const data = useValidationData(values);
  const errors = submitted ? { ...serverErrors, ...validate(values, data) } : {};

  function handleChange({ target: { name, value } }) {
    setValues((current) => ({ ...current, [name]: value }));
    setServerErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setSubmitError(null);
    setServerErrors({});
    if (Object.keys(validate(values, data)).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      const fieldErrors = Object.entries(error.details || {}).map(([field, messages]) => [
        serverFields[field] || field,
        [messages].flat()[0],
      ]);
      setServerErrors(Object.fromEntries(fieldErrors));
      setSubmitError(error);
    } finally {
      setSubmitting(false);
    }
  }

  /** Clase de validación de Bootstrap para un campo. */
  const fieldState = (name) => {
    if (!submitted) return '';
    return errors[name] ? 'is-invalid' : 'is-valid';
  };

  return { values, errors, data, submitting, submitError, handleChange, handleSubmit, fieldState };
}
