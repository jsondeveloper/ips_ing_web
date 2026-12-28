import { vi } from 'vitest';

/**
 * Sustituye fetch. `routes` usa claves "MÉTODO ruta" y valores
 * { status, body } o el cuerpo directamente (status 200).
 */
export function fakeApi(routes) {
  const fetchMock = vi.fn(async (url, { method = 'GET' } = {}) => {
    const route = routes[`${method} ${url.replace(/^\/api\//, '')}`];
    if (!route) throw new Error(`Petición no esperada: ${method} ${url}`);
    const { status = 200, body = route } = route;
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
