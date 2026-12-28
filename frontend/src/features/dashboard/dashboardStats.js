import { datePart, timePart } from '../../shared/utils/dates';
import { BUSINESS_HOURS } from '../../shared/utils/exams';

export const CHART_COLORS = ['#1E6FB8', '#2FBF71', '#1FA89A', '#0F4C81', '#7ED957'];

const AGE_RANGES = [
  { label: '0-17', max: 17 },
  { label: '18-30', max: 30 },
  { label: '31-40', max: 40 },
  { label: '41-50', max: 50 },
  { label: '50+', max: Infinity },
];

function countBy(items, keyOf) {
  const counts = new Map();
  for (const item of items) {
    const key = keyOf(item);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

const series = (counts) => ({ labels: [...counts.keys()], values: [...counts.values()] });

/** Indicadores y series de las gráficas a partir de las respuestas de la API. */
export function buildDashboardStats({ empresas, pacientes, citas }, today) {
  const examOf = (cita) => cita.tipo_examen || 'No definido';
  const byExam = countBy(citas, examOf);
  const byAge = new Map(AGE_RANGES.map((range) => [range.label, 0]));
  for (const paciente of pacientes) {
    const { label } = AGE_RANGES.find((range) => (paciente.edad ?? 0) <= range.max);
    byAge.set(label, byAge.get(label) + 1);
  }

  return {
    totals: {
      pacientes: pacientes.length,
      citas: citas.length,
      empresas: empresas.length,
      citasHoy: citas.filter((cita) => datePart(cita.fecha_cita) === today).length,
    },
    byExam: series(byExam),
    byEps: series(countBy(pacientes, (paciente) => paciente.eps || 'Sin EPS')),
    byAge: series(byAge),
    byHour: {
      labels: BUSINESS_HOURS,
      datasets: [...byExam.keys()].map((exam) => ({
        label: exam,
        values: BUSINESS_HOURS.map(
          (hour) =>
            citas.filter((cita) => examOf(cita) === exam && timePart(cita.fecha_cita).slice(0, 2) === hour.slice(0, 2))
              .length,
        ),
      })),
    },
  };
}
