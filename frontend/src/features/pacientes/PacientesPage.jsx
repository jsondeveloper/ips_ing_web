import { useState } from 'react';
import { pacientesApi } from '../../shared/api/resources';
import DataTable from '../../shared/components/DataTable';
import ErrorAlert from '../../shared/components/ErrorAlert';
import FormModal from '../../shared/components/FormModal';
import PageToolbar from '../../shared/components/PageToolbar';
import RowActions from '../../shared/components/RowActions';
import { useCrud } from '../../shared/hooks/useCrud';
import { filterRows } from '../../shared/utils/search';
import PacienteForm from './PacienteForm';

const searchableFields = (p) => [p.nombre_completo, p.numero_documento, p.empresa ?? '—', p.celular, p.eps];

export default function PacientesPage() {
  const crud = useCrud(pacientesApi);
  const [query, setQuery] = useState('');
  const rows = filterRows(crud.items, query, searchableFields);

  const columns = [
    { header: 'Nombre', label: 'Paciente', render: (p) => p.nombre_completo },
    { header: 'Documento', render: (p) => p.numero_documento },
    { header: 'Empresa', render: (p) => p.empresa ?? '—' },
    { header: 'Edad', render: (p) => p.edad },
    { header: 'Celular', render: (p) => p.celular },
    { header: 'EPS', render: (p) => p.eps },
    {
      header: 'Acciones',
      className: 'text-center',
      render: (p) => (
        <RowActions entity="paciente" onEdit={() => crud.openEdit(p)} onDelete={() => crud.remove(p.id, '¿Eliminar paciente?')} />
      ),
    },
  ];

  return (
    <section className="crud-page">
      <div className="card shadow p-3">
        <ErrorAlert id="apiError" error={crud.error} />
        <PageToolbar
          icon="bi-person-circle"
          title="Pacientes"
          query={query}
          onQueryChange={setQuery}
          placeholder="Buscar nombre, documento, celular, EPS o empresa..."
          createLabel="Nuevo Paciente"
          onCreate={crud.openCreate}
        />
        <DataTable id="tablaPacientes" columns={columns} rows={rows} loading={crud.loading} />
      </div>
      <FormModal id="modalPaciente" show={Boolean(crud.editing)} onClose={crud.closeForm}>
        {crud.editing && <PacienteForm paciente={crud.editing} onSave={crud.save} onCancel={crud.closeForm} />}
      </FormModal>
    </section>
  );
}
