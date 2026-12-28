import { examColor } from '../../shared/utils/exams';

/** Convierte las citas de la API en eventos de FullCalendar. */
export function toCalendarEvents(citas) {
  return citas.map((cita) => ({
    id: cita.id,
    title: cita.nombre_completo ?? 'Sin paciente',
    start: cita.fecha_cita.replace(' ', 'T'),
    color: examColor(cita.tipo_examen),
    extendedProps: { tipo: cita.tipo_examen, empresa: cita.empresa || 'Sin empresa' },
  }));
}

export const filterEvents = (events, { tipo, empresa }) =>
  events.filter(
    ({ extendedProps }) => (!tipo || extendedProps.tipo === tipo) && (!empresa || extendedProps.empresa === empresa),
  );

export const uniqueValues = (events, key) => [...new Set(events.map((event) => event.extendedProps[key]))].sort();
