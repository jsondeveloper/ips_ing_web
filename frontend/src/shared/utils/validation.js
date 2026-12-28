const text = (value) => String(value ?? '').trim();

export const required = (message) => (value) => (text(value) ? null : message);

// Las reglas de formato ignoran el vacío: de eso se encarga `required`.
export const matches = (regex, message) => (value) => (!text(value) || regex.test(value) ? null : message);
export const minLength = (length, message) => (value) => (!value || value.length >= length ? null : message);
export const email = (message) => matches(/^[^\s@]+@[^\s@]+$/, message);

/** Crea un validador que devuelve el primer error de cada campo. */
export function createValidator(schema) {
  return (values) => {
    const errors = {};
    for (const [field, rules] of Object.entries(schema)) {
      const message = rules.map((rule) => rule(values[field], values)).find(Boolean);
      if (message) errors[field] = message;
    }
    return errors;
  };
}
