import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fakeApi } from '../../test/fakeApi';
import CitaForm from './CitaForm';

const pacientes = { data: [{ id: 'p1', nombre_completo: 'Ana Pérez', empresa: 'Acme' }] };

describe('formulario de cita', () => {
  it('bloquea las horas ocupadas y envía la hora elegida', async () => {
    fakeApi({
      'GET pacientes': pacientes,
      'GET citas/horas-ocupadas?fecha=2027-03-10&tipo_examen=Sangre': { data: ['09:00'] },
    });
    const onSave = vi.fn();
    const user = userEvent.setup();
    render(<CitaForm cita={{}} onSave={onSave} onCancel={vi.fn()} />);
    await screen.findByRole('option', { name: 'Ana Pérez' });

    await user.selectOptions(screen.getByLabelText('Paciente'), 'p1');
    await user.selectOptions(screen.getByLabelText('Tipo de examen'), 'Sangre');
    await user.type(screen.getByLabelText('Fecha'), '2027-03-10');

    expect(await screen.findByRole('option', { name: '9:00 AM (Ocupada)' })).toBeDisabled();
    expect(screen.getByLabelText('Empresa')).toHaveValue('Acme');

    await user.selectOptions(screen.getByLabelText('Hora'), '10:00');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(onSave).toHaveBeenCalledWith(undefined, {
      paciente_id: 'p1',
      tipo_examen: 'Sangre',
      fecha_cita: '2027-03-10 10:00',
    });
  });

  it('al editar conserva la hora actual excluyendo la propia cita', async () => {
    fakeApi({
      'GET pacientes': pacientes,
      'GET citas/horas-ocupadas?fecha=2027-03-10&tipo_examen=Sangre&excluir=c1': { data: [] },
    });
    const cita = { id: 'c1', paciente_id: 'p1', tipo_examen: 'Sangre', fecha_cita: '2027-03-10 14:00:00' };
    render(<CitaForm cita={cita} onSave={vi.fn()} onCancel={vi.fn()} />);

    await screen.findByRole('option', { name: '2:00 PM (Disponible)' });

    expect(screen.getByLabelText('Hora')).toHaveValue('14:00');
  });

  it('no marca como inválida una hora libre cuando falla otro campo', async () => {
    fakeApi({
      'GET pacientes': pacientes,
      'GET citas/horas-ocupadas?fecha=2027-03-10&tipo_examen=Sangre&excluir=c1': { data: [] },
    });
    const cita = { id: 'c1', paciente_id: '', tipo_examen: 'Sangre', fecha_cita: '2027-03-10 14:00:00' };
    const onSave = vi.fn();
    render(<CitaForm cita={cita} onSave={onSave} onCancel={vi.fn()} />);
    await screen.findByRole('option', { name: '2:00 PM (Disponible)' });

    await userEvent.click(screen.getByRole('button', { name: /actualizar/i }));

    expect(screen.getByText('Debe seleccionar un paciente.')).toBeInTheDocument();
    expect(screen.queryByText('Debe seleccionar una hora disponible.')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Hora')).toHaveClass('is-valid');
    expect(onSave).not.toHaveBeenCalled();
  });
});
