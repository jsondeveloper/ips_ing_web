import { useState } from 'react';
import { citasApi } from '../../shared/api/resources';
import DataTable from '../../shared/components/DataTable';
import ErrorAlert from '../../shared/components/ErrorAlert';
import FormModal from '../../shared/components/FormModal';
import PageToolbar from '../../shared/components/PageToolbar';
import RowActions from '../../shared/components/RowActions';
import { useCrud } from '../../shared/hooks/useCrud';
import { formatDate, formatHour, timePart } from '../../shared/utils/dates';
import { filterRows } from '../../shared/utils/search';
import CitaForm from './CitaForm';

const dateOf = (cita) => formatDate(cita.fecha_cita);
const hourOf = (cita) => formatHour(timePart(cita.fecha_cita), { pad: true });
const searchableFields = (c) => [c.nombre_completo, c.tipo_examen, c.empresa ?? '—', dateOf(c), hourOf(c)];

export default function CitasPage() {
  const crud = useCrud(citasApi);
  const [query, setQuery] = useState('');
  const rows = filterRows(crud.items, query, searchableFields);

  const columns = [
    { header: 'Paciente', render: (c) => c.nombre_completo },
    {
      header: 'Examen',
      render: (c) => (
        <span className={`badge badge-examen badge-${String(c.tipo_examen).replace(/\s/g, '')}`}>{c.tipo_examen}</span>
      ),
    },
    { header: 'Empresa', render: (c) => c.empresa ?? '—' },
    { header: 'Fecha', render: dateOf },
    { header: 'Hora', render: hourOf },
    {
      header: 'Acciones',
      className: 'text-center',
      render: (c) => (
        <RowActions entity="cita" onEdit={() => crud.openEdit(c)} onDelete={() => crud.remove(c.id, '¿Eliminar cita?')} />
      ),
    },
  ];

  return (
    <section className="crud-page">
      <div className="card shadow p-3">
        <ErrorAlert id="apiError" error={crud.error} />
        <PageToolbar
          icon="bi-calendar-event"
          title="Citas"
          query={query}
          onQueryChange={setQuery}
          placeholder="Buscar paciente, empresa, examen, fecha o hora..."
          createLabel="Nueva Cita"
          onCreate={crud.openCreate}
        />
        <DataTable id="tablaCitas" columns={columns} rows={rows} loading={crud.loading} />
      </div>
      <FormModal id="modalCita" show={Boolean(crud.editing)} onClose={crud.closeForm}>
        {crud.editing && <CitaForm cita={crud.editing} onSave={crud.save} onCancel={crud.closeForm} />}
      </FormModal>
    </section>
  );
}
