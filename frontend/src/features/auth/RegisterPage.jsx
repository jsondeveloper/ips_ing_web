import { Link, useNavigate } from 'react-router';
import { authApi } from '../../shared/api/resources';
import { useDocumentTitle } from '../../shared/hooks/useDocumentTitle';
import { useForm } from '../../shared/hooks/useForm';
import AuthCard from './AuthCard';
import AuthInput from './AuthInput';
import { validateRegister } from './authValidators';

export default function RegisterPage() {
  useDocumentTitle('Registro - IPS Alma Vida');
  const navigate = useNavigate();
  const form = useForm({
    initialValues: { nombre: '', email: '', password: '' },
    validate: validateRegister,
    onSubmit: async (account) => {
      await authApi.register(account);
      navigate('/login');
    },
  });

  // Une los mensajes de la API, p. ej. "El correo ya está registrado."
  const details = Object.values(form.submitError?.details || {}).flat().join(' ');

  return (
    <AuthCard>
      <form id="formRegister" noValidate onSubmit={form.handleSubmit}>
        <AuthInput form={form} name="nombre" icon="bi-person" placeholder="Nombre completo" autoComplete="name" />
        <AuthInput form={form} name="email" type="email" icon="bi-envelope" placeholder="Correo electrónico" autoComplete="email" />
        <AuthInput form={form} name="password" type="password" icon="bi-lock" placeholder="Contraseña (mínimo 6 caracteres)" autoComplete="new-password" />
        <button type="submit" className="btn btn-register text-white w-100 mt-2" disabled={form.submitting}>
          <i className="bi bi-person-check" aria-hidden="true" /> Registrar
        </button>
      </form>
      {form.submitError && (
        <div id="apiRegisterError" className="alert alert-danger mt-3" role="alert">
          {details || form.submitError.message}
        </div>
      )}
      <Link to="/login" className="btn btn-login text-white w-100 mt-3">
        <i className="bi bi-arrow-left" aria-hidden="true" /> Volver al login
      </Link>
    </AuthCard>
  );
}
