import { useEffect, useState } from 'react';
import { citasApi } from '../../shared/api/resources';

/** Consulta las horas ocupadas para la fecha y el examen elegidos. */
export function useBusyHours({ fecha, tipoExamen, excluir }) {
  const key = fecha && tipoExamen ? `${fecha}|${tipoExamen}` : null;
  const [result, setResult] = useState({ key: null, hours: null, error: null });

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    citasApi.busyHours({ fecha, tipoExamen, excluir }, { signal: controller.signal }).then(
      (hours) => setResult({ key, hours, error: null }),
      (error) => error.name !== 'AbortError' && setResult({ key, hours: null, error }),
    );
    return () => controller.abort();
  }, [key, fecha, tipoExamen, excluir]);

  // Una respuesta de otra combinación no sirve: hours queda en null.
  return result.key === key ? result : { key, hours: null, error: null };
}
