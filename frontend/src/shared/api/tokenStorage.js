// El token vive en sessionStorage: se borra al cerrar la pestaña.
const KEY = 'apiToken';

export const tokenStorage = {
  get: () => window.sessionStorage.getItem(KEY),
  set: (token) => window.sessionStorage.setItem(KEY, token),
  clear: () => window.sessionStorage.removeItem(KEY),
};
