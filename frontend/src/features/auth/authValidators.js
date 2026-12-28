import { createValidator, email, minLength, required } from '../../shared/utils/validation';

const emailRules = [
  required('El email es obligatorio y debe ser válido.'),
  email('El email es obligatorio y debe ser válido.'),
];

export const validateLogin = createValidator({
  email: emailRules,
  password: [required('La contraseña es obligatoria.')],
});

const PASSWORD_MESSAGE = 'La contraseña es obligatoria (mínimo 6 caracteres).';

export const validateRegister = createValidator({
  nombre: [required('El nombre es obligatorio.')],
  email: emailRules,
  password: [required(PASSWORD_MESSAGE), minLength(6, PASSWORD_MESSAGE)],
});
