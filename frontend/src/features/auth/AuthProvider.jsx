import { useCallback, useEffect, useMemo, useState } from 'react';
import { onUnauthorized } from '../../shared/api/httpClient';
import { authApi } from '../../shared/api/resources';
import { tokenStorage } from '../../shared/api/tokenStorage';
import { AuthContext } from './AuthContext';

const ANONYMOUS = { status: 'anonymous', user: null };
const authenticated = (user) => ({ status: 'authenticated', user });

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() =>
    tokenStorage.get() ? { status: 'checking', user: null } : ANONYMOUS,
  );

  useEffect(() => onUnauthorized(() => setSession(ANONYMOUS)), []);

  // Al recargar la página se recupera el usuario dueño del token.
  useEffect(() => {
    if (session.status !== 'checking') return;
    authApi.currentUser().then(
      (user) => setSession(authenticated(user)),
      // Un 401 ya lo atiende onUnauthorized; otros fallos no cierran la sesión.
      (error) => error.status !== 401 && setSession({ status: 'error', user: null, error }),
    );
  }, [session.status]);

  const login = useCallback(async (credentials) => {
    const { token, data } = await authApi.login(credentials);
    tokenStorage.set(token);
    setSession(authenticated(data));
  }, []);

  const logout = useCallback(async () => {
    try {
      if (tokenStorage.get()) await authApi.logout();
    } catch (error) {
      console.error('No se pudo invalidar el token en la API:', error);
    } finally {
      tokenStorage.clear();
      setSession(ANONYMOUS);
    }
  }, []);

  const retry = useCallback(() => setSession({ status: 'checking', user: null }), []);

  const value = useMemo(() => ({ ...session, login, logout, retry }), [session, login, logout, retry]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
