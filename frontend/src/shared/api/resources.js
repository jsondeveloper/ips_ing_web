import { request } from './httpClient';

const data = (payload) => payload?.data;
const itemPath = (name, id) => `${name}/${encodeURIComponent(id)}`;

function crudResource(name) {
  return {
    list: () => request(name).then(data),
    create: (values) => request(name, { method: 'POST', body: values }).then(data),
    update: (id, values) => request(itemPath(name, id), { method: 'PATCH', body: values }).then(data),
    remove: (id) => request(itemPath(name, id), { method: 'DELETE' }),
  };
}

export const empresasApi = crudResource('empresas');
export const pacientesApi = crudResource('pacientes');

export const citasApi = {
  ...crudResource('citas'),
  /** Horas (HH:00) ya reservadas; `excluir` ignora la cita que se está editando. */
  busyHours({ fecha, tipoExamen, excluir }, { signal } = {}) {
    const params = new URLSearchParams({ fecha, tipo_examen: tipoExamen });
    if (excluir) params.set('excluir', excluir);
    return request(`citas/horas-ocupadas?${params}`, { signal }).then(data);
  },
};

export const authApi = {
  login: (credentials) => request('login', { method: 'POST', body: credentials }),
  register: (account) => request('register', { method: 'POST', body: account }).then(data),
  currentUser: () => request('user').then(data),
  logout: () => request('logout', { method: 'POST' }),
};
