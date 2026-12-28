import { useEffect, useRef } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from './AuthContext';

export default function LogoutPage() {
  const { status, logout } = useAuth();
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    logout();
  }, [logout]);

  return status === 'anonymous' ? <Navigate to="/login" replace /> : null;
}
