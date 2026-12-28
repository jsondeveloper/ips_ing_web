import { Link, Navigate } from 'react-router';
import ErrorAlert from '../../shared/components/ErrorAlert';
import { useDocumentTitle } from '../../shared/hooks/useDocumentTitle';
import { useForm } from '../../shared/hooks/useForm';
import AuthCard from './AuthCard';
import { useAuth } from './AuthContext';
import AuthInput from './AuthInput';
import { validateLogin } from './authValidators';

export default function LoginPage() {
  useDocumentTitle('Login - IPS Alma Vida');
  const { status, login } = useAuth();
  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: login,
  });

  if (status === 'authenticated') return <Navigate to="/" replace />;

  return (
    <AuthCard>
      <ErrorAlert id="apiLoginError" error={form.submitError} />
      <form id="formLogin" noValidate onSubmit={form.handleSubmit}>
        <AuthInput form={form} name="email" type="email" icon="bi-envelope" placeholder="Correo electrónico" autoComplete="email" />
        <AuthInput form={form} name="password" type="password" icon="bi-lock" placeholder="Contraseña" autoComplete="current-password" />
        <button type="submit" className="btn btn-login text-white w-100 mt-2" disabled={form.submitting}>
          <i className="bi bi-box-arrow-in-right" aria-hidden="true" /> Ingresar
        </button>
      </form>
      <hr />
      <Link to="/register" className="btn btn-register text-white w-100">
        <i className="bi bi-person-plus" aria-hidden="true" /> Crear cuenta
      </Link>
    </AuthCard>
  );
}
