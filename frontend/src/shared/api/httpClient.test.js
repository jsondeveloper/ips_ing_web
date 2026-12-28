import { describe, expect, it, vi } from 'vitest';
import { fakeApi } from '../../test/fakeApi';
import { ApiError, onUnauthorized, request } from './httpClient';
import { tokenStorage } from './tokenStorage';

describe('cliente de la API', () => {
  it('envía el token Bearer', async () => {
    const fetchMock = fakeApi({ 'GET empresas': { data: [] } });
    tokenStorage.set('abc');

    await request('empresas');

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
  });

  it('entrega el mensaje y el detalle de los errores de validación', async () => {
    fakeApi({
      'POST empresas': {
        status: 400,
        body: { error: { message: 'Los datos enviados no son válidos.', details: { nombre: ['Obligatorio.'] } } },
      },
    });

    await expect(request('empresas', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 400,
      details: { nombre: ['Obligatorio.'] },
    });
  });

  it('borra el token y avisa cuando la API lo rechaza', async () => {
    fakeApi({ 'GET user': { status: 401, body: { error: { message: 'Debe iniciar sesión.' } } } });
    tokenStorage.set('vencido');
    const listener = vi.fn();
    const unsubscribe = onUnauthorized(listener);

    await expect(request('user')).rejects.toBeInstanceOf(ApiError);

    expect(tokenStorage.get()).toBeNull();
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });
});
