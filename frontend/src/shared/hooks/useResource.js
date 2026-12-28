import { useCallback, useEffect, useState } from 'react';

/**
 * Carga datos de la API y permite recargarlos.
 * `loader` debe ser estable (una función declarada fuera del componente).
 */
export function useResource(loader) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    let ignore = false;
    loader().then(
      (data) => !ignore && setState({ data, error: null, loading: false }),
      (error) => !ignore && setState((previous) => ({ ...previous, error, loading: false })),
    );
    return () => {
      ignore = true;
    };
  }, [loader, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { ...state, reload };
}
