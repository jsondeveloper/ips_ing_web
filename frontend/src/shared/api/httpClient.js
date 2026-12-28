import { loadingStore } from './loadingStore';
import { tokenStorage } from './tokenStorage';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const unauthorizedListeners = new Set();

export class ApiError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/** Avisa cuando la API rechaza el token guardado (vencido o revocado). */
export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

/** Petición JSON a la API. Devuelve el cuerpo completo o lanza ApiError. */
export async function request(path, { method = 'GET', body, signal } = {}) {
  const token = tokenStorage.get();
  const finishLoading = loadingStore.begin();

  try {
    const response = await fetch(`${BASE_URL}/${path}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    }).catch((error) => {
      if (error.name === 'AbortError') throw error;
      throw new ApiError('No fue posible conectar con el servidor. Intente de nuevo.', 0);
    });

    const payload = response.status === 204 ? null : await response.json().catch(() => null);

    if (!response.ok) {
      // Solo si el token rechazado sigue siendo el vigente.
      if (response.status === 401 && token && tokenStorage.get() === token) {
        tokenStorage.clear();
        unauthorizedListeners.forEach((listener) => listener());
      }
      throw new ApiError(
        payload?.error?.message || `Error HTTP ${response.status}`,
        response.status,
        payload?.error?.details,
      );
    }

    return payload;
  } finally {
    finishLoading();
  }
}
