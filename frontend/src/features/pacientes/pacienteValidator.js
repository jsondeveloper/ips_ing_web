import { todayInBogota } from '../../shared/utils/dates';
import { createValidator, matches, required } from '../../shared/utils/validation';

export const DOCUMENT_TYPES = ['CC', 'TI', 'CE'];

const notInTheFuture = (value) => (value && value > todayInBogota() ? 'La fecha no puede ser futura.' : null);

export const validatePaciente = createValidator({
  nombre_completo: [required('El nombre es obligatorio.')],
  tipo_documento: [required('Seleccione un tipo válido.')],
  numero_documento: [required('Debe ser un número válido.'), matches(/^\d+$/, 'Debe ser un número válido.')],
  empresa_id: [required('La Empresa es obligatoria.')],
  direccion: [required('La dirección es obligatoria.')],
  telefono: [required('7 a 10 dígitos.'), matches(/^\d{7,10}$/, '7 a 10 dígitos.')],
  celular: [required('10 dígitos.'), matches(/^\d{10}$/, '10 dígitos.')],
  fecha_nacimiento: [required('La fecha es obligatoria.'), notInTheFuture],
  eps: [required('La EPS es obligatoria.')],
  contacto_emergencia: [required('Obligatorio.')],
  parentesco: [required('Obligatorio.')],
});
