import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { fakeApi } from '../../test/fakeApi';
import { AuthProvider } from './AuthProvider';
import LoginPage from './LoginPage';

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Panel principal</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function fillAndSubmit(user, password) {
  await user.type(screen.getByLabelText('Correo electrónico'), 'ana@example.test');
  await user.type(screen.getByLabelText('Contraseña'), password);
  await user.click(screen.getByRole('button', { name: /ingresar/i }));
}

describe('inicio de sesión', () => {
  it('valida los campos vacíos sin llamar a la API', async () => {
    const fetchMock = fakeApi({});
    renderLogin();

    await userEvent.click(screen.getByRole('button', { name: /ingresar/i }));

    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('muestra el error de la API', async () => {
    fakeApi({ 'POST login': { status: 401, body: { error: { message: 'Las credenciales no son válidas.' } } } });
    renderLogin();

    await fillAndSubmit(userEvent.setup(), 'incorrecta');

    expect(await screen.findByRole('alert')).toHaveTextContent('Las credenciales no son válidas.');
  });

  it('guarda el token y entra a la aplicación', async () => {
    fakeApi({ 'POST login': { token: 'abc', data: { nombre: 'Ana' } } });
    renderLogin();

    await fillAndSubmit(userEvent.setup(), 'secreta123');

    expect(await screen.findByText('Panel principal')).toBeInTheDocument();
    expect(window.sessionStorage.getItem('apiToken')).toBe('abc');
  });
});
