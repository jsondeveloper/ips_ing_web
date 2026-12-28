import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import LoadingOverlay from './shared/components/LoadingOverlay';
import ProtectedRoute from './features/auth/ProtectedRoute';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import LogoutPage from './features/auth/LogoutPage';
import AppLayout from './features/layout/AppLayout';
import EmpresasPage from './features/empresas/EmpresasPage';
import PacientesPage from './features/pacientes/PacientesPage';
import CitasPage from './features/citas/CitasPage';

// Las gráficas y el calendario se descargan solo cuando se visitan.
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage'));
const CalendarioPage = lazy(() => import('./features/calendario/CalendarioPage'));

export default function App() {
  return (
    <>
      <LoadingOverlay />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/logout" element={<LogoutPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="empresas" element={<EmpresasPage />} />
              <Route path="pacientes" element={<PacientesPage />} />
              <Route path="citas" element={<CitasPage />} />
              <Route path="calendario" element={<CalendarioPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
