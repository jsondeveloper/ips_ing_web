import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { calculateAge } from '../../shared/utils/dates';
import { fakeApi } from '../../test/fakeApi';
import PacienteForm from './PacienteForm';

describe('formulario de paciente', () => {
  it('valida los formatos y calcula la edad', async () => {
    fakeApi({ 'GET empresas': { data: [] } });
    const onSave = vi.fn();
    const user = userEvent.setup();
    render(<PacienteForm paciente={{}} onSave={onSave} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText('Número de documento'), 'abc');
    await user.type(screen.getByLabelText('Celular'), '123');
    await user.type(screen.getByLabelText('Fecha de nacimiento'), '1990-05-10');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(screen.getByText('Debe ser un número válido.')).toBeInTheDocument();
    expect(screen.getByText('10 dígitos.')).toBeInTheDocument();
    expect(screen.getByLabelText('Edad')).toHaveValue(calculateAge('1990-05-10'));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('muestra junto al campo el error que devuelve la API', async () => {
    fakeApi({ 'GET empresas': { data: [{ id: 'e1', nombre: 'Acme' }] } });
    const error = Object.assign(new Error('Los datos enviados no son válidos.'), {
      details: { numero_documento: ['El documento ya existe.'] },
    });
    const paciente = {
      id: 'p1', nombre_completo: 'Ana', tipo_documento: 'CC', numero_documento: '123', empresa_id: 'e1',
      direccion: 'Calle 1', telefono: '6015550100', celular: '3105550100', fecha_nacimiento: '1990-05-10',
      eps: 'Sura', contacto_emergencia: '3005550100', parentesco: 'Hermana',
    };
    render(<PacienteForm paciente={paciente} onSave={vi.fn().mockRejectedValue(error)} onCancel={vi.fn()} />);
    await screen.findByRole('option', { name: 'Acme' });

    await userEvent.click(screen.getByRole('button', { name: /actualizar/i }));

    expect(await screen.findByText('El documento ya existe.')).toBeInTheDocument();
  });
});
