import { useState } from 'react';
import esLocale from '@fullcalendar/core/locales/es';
import dayGridPlugin from '@fullcalendar/daygrid';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import Modal from 'react-bootstrap/Modal';
import { citasApi } from '../../shared/api/resources';
import ErrorAlert from '../../shared/components/ErrorAlert';
import { useResource } from '../../shared/hooks/useResource';
import { filterEvents, toCalendarEvents, uniqueValues } from './calendarEvents';

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin];

function renderEvent({ event, view, backgroundColor }) {
  const hour = event.start.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true });
  return (
    <div
      className={`calendar-event${view.type === 'dayGridMonth' ? '' : ' compact'}`}
      style={{ background: backgroundColor || event.backgroundColor }}
    >
      <b>{hour} {event.title}</b>
      <br />
      <span>{event.extendedProps.tipo}</span>
    </div>
  );
}

function FilterSelect({ id, label, value, options, onChange }) {
  return (
    <select id={id} className="form-select form-select-sm" aria-label={`Filtrar por ${label.toLowerCase()}`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}

export default function CalendarioPage() {
  const { data, error } = useResource(citasApi.list);
  const [filters, setFilters] = useState({ tipo: '', empresa: '' });
  const [selected, setSelected] = useState(null);
  // En móvil la vista de lista es la única legible.
  const [isMobile] = useState(() => window.matchMedia('(max-width: 767.98px)').matches);

  const events = toCalendarEvents(data ?? []);
  const setFilter = (key) => (value) => setFilters((current) => ({ ...current, [key]: value }));

  return (
    <section className="calendar-page">
      <ErrorAlert id="apiLoadError" error={error} />
      <div className="calendar-filters">
        <FilterSelect id="filtroTipo" label="Examen" value={filters.tipo} options={uniqueValues(events, 'tipo')} onChange={setFilter('tipo')} />
        <FilterSelect id="filtroEmpresa" label="Empresa" value={filters.empresa} options={uniqueValues(events, 'empresa')} onChange={setFilter('empresa')} />
      </div>

      <div id="calendar">
        <FullCalendar
          plugins={PLUGINS}
          locale={esLocale}
          firstDay={1}
          initialView={isMobile ? 'listMonth' : 'dayGridMonth'}
          height="auto"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: isMobile ? 'listMonth' : 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={filterEvents(events, filters)}
          eventContent={renderEvent}
          eventClick={({ event }) => setSelected(event)}
        />
      </div>

      <Modal id="modalCita" show={Boolean(selected)} onHide={() => setSelected(null)} centered className="calendar-modal" aria-labelledby="detalle-cita-titulo">
        {selected && (
          <>
            <Modal.Header closeButton closeVariant="white" closeLabel="Cerrar">
              <Modal.Title as="h5" id="detalle-cita-titulo">
                <i className="bi bi-calendar-event" aria-hidden="true" /> Detalle de Cita
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p><b><i className="bi bi-person" aria-hidden="true" /> Paciente:</b> {selected.title}</p>
              <p><b><i className="bi bi-clipboard2-pulse" aria-hidden="true" /> Examen:</b> {selected.extendedProps.tipo}</p>
              <p><b><i className="bi bi-building" aria-hidden="true" /> Empresa:</b> {selected.extendedProps.empresa}</p>
              <p><b><i className="bi bi-clock" aria-hidden="true" /> Fecha:</b> {selected.start.toLocaleString('es-CO')}</p>
            </Modal.Body>
          </>
        )}
      </Modal>
    </section>
  );
}
