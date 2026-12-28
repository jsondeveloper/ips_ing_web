import { describe, expect, it } from 'vitest';
import { buildDashboardStats } from './dashboardStats';

describe('buildDashboardStats', () => {
  const stats = buildDashboardStats(
    {
      empresas: [{ id: 'e1' }],
      pacientes: [{ edad: 17, eps: 'Sura' }, { edad: 45, eps: null }, { edad: 70, eps: 'Sura' }],
      citas: [
        { tipo_examen: 'Sangre', fecha_cita: '2027-03-10 09:00:00' },
        { tipo_examen: 'Orina', fecha_cita: '2027-03-11 09:00:00' },
      ],
    },
    '2027-03-10',
  );

  it('cuenta los totales y las citas de hoy', () => {
    expect(stats.totals).toEqual({ pacientes: 3, citas: 2, empresas: 1, citasHoy: 1 });
  });

  it('agrupa por EPS, edad y hora', () => {
    expect(stats.byEps).toEqual({ labels: ['Sura', 'Sin EPS'], values: [2, 1] });
    expect(stats.byAge.values).toEqual([1, 0, 0, 1, 1]);
    expect(stats.byHour.datasets[0].values[stats.byHour.labels.indexOf('09:00')]).toBe(1);
  });
});
