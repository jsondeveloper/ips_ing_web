import { createValidator, required } from '../../shared/utils/validation';

const validateFields = createValidator({
  paciente_id: [required('Debe seleccionar un paciente.')],
  tipo_examen: [required('Debe seleccionar un tipo de examen.')],
  fecha_dia: [required('Debe seleccionar una fecha.')],
});

/** La hora además debe estar libre según las horas ocupadas consultadas. */
export function validateCita(values, availableHours) {
  const errors = validateFields(values);
  if (!availableHours.includes(values.hora)) errors.hora = 'Debe seleccionar una hora disponible.';
  return errors;
}
