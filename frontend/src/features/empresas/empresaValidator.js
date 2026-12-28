import { createValidator, required } from '../../shared/utils/validation';

export const validateEmpresa = createValidator({
  nombre: [required('El nombre de la empresa es obligatorio.')],
  nit: [required('El NIT es obligatorio.')],
  direccion: [required('La dirección es obligatoria.')],
  telefono: [required('El teléfono es obligatorio.')],
});
