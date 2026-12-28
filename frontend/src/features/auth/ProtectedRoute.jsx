import { Navigate, Outlet } from 'react-router';
import ErrorAlert from '../../shared/components/ErrorAlert';
import { useAuth } from './AuthContext';

export default function ProtectedRoute() {
  const { status, error, retry } = useAuth();

  if (status === 'checking') return null;
  if (status === 'anonymous') return <Navigate to="/login" replace />;
  if (status === 'error') {
    return (
      <div className="container py-4">
        <ErrorAlert error={error} />
        <button type="button" className="btn btn-primary" onClick={retry}>
          Reintentar
        </button>
      </div>
    );
  }

  return <Outlet />;
}
