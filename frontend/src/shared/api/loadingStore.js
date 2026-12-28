// Cuenta las peticiones en curso para que la interfaz muestre "Cargando...".
let activeRequests = 0;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

export const loadingStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  isBusy: () => activeRequests > 0,
  begin() {
    activeRequests += 1;
    notify();
    return () => {
      activeRequests -= 1;
      notify();
    };
  },
};
