import { empresasApi } from '../../shared/api/resources';
import FormField from '../../shared/components/FormField';
import { FormCard } from '../../shared/components/FormModal';
import { useForm } from '../../shared/hooks/useForm';
import { useResource } from '../../shared/hooks/useResource';
import { calculateAge, todayInBogota } from '../../shared/utils/dates';
import { DOCUMENT_TYPES, validatePaciente } from './pacienteValidator';

const FIELDS = [
  'nombre_completo', 'tipo_documento', 'numero_documento', 'empresa_id', 'direccion', 'telefono',
  'celular', 'fecha_nacimiento', 'eps', 'contacto_emergencia', 'parentesco',
];

export default function PacienteForm({ paciente, onSave, onCancel }) {
  const empresas = useResource(empresasApi.list);
  const isEditing = Boolean(paciente.id);
  const ageFor = (birthDate) => (birthDate ? calculateAge(birthDate) : (paciente.edad ?? null));

  const form = useForm({
    initialValues: Object.fromEntries(FIELDS.map((field) => [field, paciente[field] ?? ''])),
    validate: validatePaciente,
    onSubmit: (values) => onSave(paciente.id, { ...values, edad: ageFor(values.fecha_nacimiento) }),
  });

  return (
    <FormCard
      id="modalPaciente"
      formId="formPaciente"
      icon={isEditing ? 'bi-pencil-square' : 'bi-person-plus'}
      title={isEditing ? 'Editar Paciente' : 'Registrar Paciente'}
      submitLabel={isEditing ? 'Actualizar' : 'Guardar'}
      form={form}
      loadError={empresas.error}
      onCancel={onCancel}
    >
      <FormField form={form} name="nombre_completo" label="Nombre completo" />
      <FormField form={form} name="tipo_documento" label="Tipo de documento" as="select">
        <option value="">-- Seleccione --</option>
        {DOCUMENT_TYPES.map((type) => (
          <option key={type} value={type}>{type}</option>
        ))}
      </FormField>
      <FormField form={form} name="numero_documento" label="Número de documento" inputMode="numeric" />
      <FormField form={form} name="empresa_id" label="Empresa" as="select">
        <option value="">{isEditing ? '-- Sin empresa --' : '-- Seleccione --'}</option>
        {(empresas.data ?? []).map((empresa) => (
          <option key={empresa.id} value={empresa.id}>{empresa.nombre}</option>
        ))}
      </FormField>
      <FormField form={form} name="direccion" label="Dirección" />
      <FormField form={form} name="telefono" label="Teléfono" type="tel" />
      <FormField form={form} name="celular" label="Celular" type="tel" />
      <FormField form={form} name="fecha_nacimiento" label="Fecha de nacimiento" type="date" max={todayInBogota()} />
      <div className="col-md-6 mb-3">
        <label className="form-label" htmlFor="campo-edad">Edad</label>
        <input id="campo-edad" name="edad" type="number" className="form-control" value={ageFor(form.values.fecha_nacimiento) ?? ''} readOnly />
      </div>
      <FormField form={form} name="eps" label="EPS" />
      <FormField form={form} name="contacto_emergencia" label="Contacto de emergencia" placeholder="Número celular contacto emergencia" />
      <FormField form={form} name="parentesco" label="Parentesco" />
    </FormCard>
  );
}
