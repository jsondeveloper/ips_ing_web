import FormField from '../../shared/components/FormField';
import { FormCard } from '../../shared/components/FormModal';
import { useForm } from '../../shared/hooks/useForm';
import { validateEmpresa } from './empresaValidator';

export default function EmpresaForm({ empresa, onSave, onCancel }) {
  const form = useForm({
    initialValues: {
      nombre: empresa.nombre ?? '',
      nit: empresa.nit ?? '',
      direccion: empresa.direccion ?? '',
      telefono: empresa.telefono ?? '',
    },
    validate: validateEmpresa,
    onSubmit: (values) => onSave(empresa.id, values),
  });

  return (
    <FormCard
      id="modalEmpresa"
      formId="formEmpresa"
      icon={empresa.id ? 'bi-pencil-square' : 'bi-building'}
      title={empresa.id ? 'Editar Empresa' : 'Crear Empresa'}
      submitLabel={empresa.id ? 'Actualizar' : 'Guardar'}
      form={form}
      onCancel={onCancel}
    >
      <FormField form={form} name="nombre" label="Nombre" />
      <FormField form={form} name="nit" label="NIT" />
      <FormField form={form} name="direccion" label="Dirección" />
      <FormField form={form} name="telefono" label="Teléfono" type="tel" />
    </FormCard>
  );
}
