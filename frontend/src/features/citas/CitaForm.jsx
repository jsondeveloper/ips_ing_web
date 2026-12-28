import { pacientesApi } from '../../shared/api/resources';
import FormField from '../../shared/components/FormField';
import { FormCard } from '../../shared/components/FormModal';
import { useForm } from '../../shared/hooks/useForm';
import { useResource } from '../../shared/hooks/useResource';
import { datePart, formatHour, timePart } from '../../shared/utils/dates';
import { BUSINESS_HOURS, EXAM_TYPES } from '../../shared/utils/exams';
import { validateCita } from './citaValidator';
import { useBusyHours } from './useBusyHours';

/** Horas ocupadas para la fecha y el examen que se van eligiendo. */
const useCitaBusyHours = ({ id, fecha_dia, tipo_examen }) =>
  useBusyHours({ fecha: fecha_dia, tipoExamen: tipo_examen, excluir: id });

const freeHours = ({ hours }) => (hours ? BUSINESS_HOURS.filter((hour) => !hours.includes(hour)) : []);

export default function CitaForm({ cita, onSave, onCancel }) {
  const pacientes = useResource(pacientesApi.list);
  const isEditing = Boolean(cita.id);
  const form = useForm({
    initialValues: {
      id: cita.id,
      paciente_id: cita.paciente_id ?? '',
      tipo_examen: cita.tipo_examen ?? '',
      fecha_dia: datePart(cita.fecha_cita),
      hora: timePart(cita.fecha_cita),
    },
    useValidationData: useCitaBusyHours,
    validate: (values, busy) => validateCita(values, freeHours(busy)),
    onSubmit: ({ paciente_id, tipo_examen, fecha_dia, hora }) =>
      onSave(cita.id, { paciente_id, tipo_examen, fecha_cita: `${fecha_dia} ${hora}` }),
    serverFields: { fecha_cita: 'hora' },
  });

  const busy = form.data;
  const availableHours = freeHours(busy);
  const paciente = pacientes.data?.find((item) => item.id === form.values.paciente_id);

  return (
    <FormCard
      id="modalCita"
      formId="formCita"
      icon={isEditing ? 'bi-pencil-square' : 'bi-calendar-event'}
      title={isEditing ? 'Editar Cita' : 'Registrar Cita'}
      submitLabel={isEditing ? 'Actualizar' : 'Guardar'}
      form={form}
      loadError={pacientes.error || busy.error}
      onCancel={onCancel}
    >
      <FormField form={form} name="paciente_id" label="Paciente" as="select">
        <option value="">-- Seleccione un paciente --</option>
        {(pacientes.data ?? []).map((item) => (
          <option key={item.id} value={item.id}>{item.nombre_completo}</option>
        ))}
      </FormField>
      <div className="col-md-6 mb-3">
        <label className="form-label" htmlFor="campo-empresa">Empresa</label>
        <input id="campo-empresa" name="empresa" className="form-control" value={paciente?.empresa ?? cita.empresa ?? ''} readOnly />
      </div>
      <FormField form={form} name="tipo_examen" label="Tipo de examen" as="select">
        <option value="">-- Seleccione un examen --</option>
        {EXAM_TYPES.map((type) => (
          <option key={type} value={type}>{type}</option>
        ))}
      </FormField>
      <FormField form={form} name="fecha_dia" label="Fecha" type="date" />
      <FormField form={form} name="hora" label="Hora" as="select" value={availableHours.includes(form.values.hora) ? form.values.hora : ''}>
        <option value="">-- Seleccione una hora --</option>
        {busy.hours &&
          BUSINESS_HOURS.map((hour) => {
            const taken = busy.hours.includes(hour);
            return (
              <option key={hour} value={hour} disabled={taken} className={taken ? 'hora-ocupada' : 'hora-disponible'}>
                {formatHour(hour)} {taken ? '(Ocupada)' : '(Disponible)'}
              </option>
            );
          })}
      </FormField>
    </FormCard>
  );
}
