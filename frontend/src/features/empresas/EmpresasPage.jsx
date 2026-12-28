import { useState } from 'react';
import { empresasApi } from '../../shared/api/resources';
import DataTable from '../../shared/components/DataTable';
import ErrorAlert from '../../shared/components/ErrorAlert';
import FormModal from '../../shared/components/FormModal';
import PageToolbar from '../../shared/components/PageToolbar';
import RowActions from '../../shared/components/RowActions';
import { useCrud } from '../../shared/hooks/useCrud';
import { filterRows } from '../../shared/utils/search';
import EmpresaForm from './EmpresaForm';

export default function EmpresasPage() {
  const crud = useCrud(empresasApi);
  const [query, setQuery] = useState('');
  const rows = filterRows(crud.items, query, (empresa) => [empresa.nombre, empresa.nit]);

  const columns = [
    { header: 'Nombre', label: 'Empresa', render: (e) => e.nombre },
    { header: 'NIT', render: (e) => e.nit },
    { header: 'Dirección', render: (e) => e.direccion },
    { header: 'Teléfono', render: (e) => e.telefono },
    { header: 'Pacientes', className: 'text-center', render: (e) => e.cantidad_empleados },
    {
      header: 'Acciones',
      className: 'text-center',
      render: (e) => (
        <RowActions entity="empresa" onEdit={() => crud.openEdit(e)} onDelete={() => crud.remove(e.id, '¿Eliminar empresa?')} />
      ),
    },
  ];

  return (
    <section className="crud-page">
      <div className="card shadow p-3">
        <ErrorAlert id="apiError" error={crud.error} />
        <PageToolbar
          icon="bi-building"
          title="Empresas"
          query={query}
          onQueryChange={setQuery}
          placeholder="Buscar empresa o NIT..."
          createLabel="Nueva Empresa"
          onCreate={crud.openCreate}
        />
        <DataTable id="tablaEmpresas" columns={columns} rows={rows} loading={crud.loading} />
      </div>
      <FormModal id="modalEmpresa" show={Boolean(crud.editing)} onClose={crud.closeForm}>
        {crud.editing && <EmpresaForm empresa={crud.editing} onSave={crud.save} onCancel={crud.closeForm} />}
      </FormModal>
    </section>
  );
}
