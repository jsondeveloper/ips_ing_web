import { useState } from 'react';
import { useResource } from './useResource';

/** Estado común de los módulos con listado, modal de edición y eliminación. */
export function useCrud(api) {
  const { data, error, loading, reload } = useResource(api.list);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState(null);

  async function save(id, values) {
    await (id ? api.update(id, values) : api.create(values));
    setEditing(null);
    setActionError(null);
    reload();
  }

  async function remove(id, confirmMessage) {
    if (!window.confirm(confirmMessage)) return;
    try {
      await api.remove(id);
      setActionError(null);
      reload();
    } catch (failure) {
      setActionError(failure);
    }
  }

  return {
    items: data ?? [],
    loading,
    error: actionError || error,
    editing,
    openCreate: () => setEditing({}),
    openEdit: setEditing,
    closeForm: () => setEditing(null),
    save,
    remove,
  };
}
