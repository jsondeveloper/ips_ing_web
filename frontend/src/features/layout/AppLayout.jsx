import { Suspense, useState } from 'react';
import Offcanvas from 'react-bootstrap/Offcanvas';
import { Outlet } from 'react-router';
import { useDocumentTitle } from '../../shared/hooks/useDocumentTitle';
import NavigationMenu from './NavigationMenu';

/** Estructura de la aplicación: barra lateral en escritorio y menú desplegable en móvil. */
export default function AppLayout() {
  useDocumentTitle('Sistema IPS Alma Vida');
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="navbar1">
        <button
          type="button"
          className="btn btn-light d-md-none"
          aria-label="Abrir menú de navegación"
          aria-controls="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <i className="bi bi-list" aria-hidden="true" />
        </button>
        <span className="mobile-brand d-md-none">
          <img src="/img/logo2.png" alt="IPS Alma Vida" />
        </span>
      </header>

      <Offcanvas id="menu" show={menuOpen} onHide={() => setMenuOpen(false)} className="app-menu" aria-label="Menú principal">
        <Offcanvas.Header closeButton closeLabel="Cerrar menú">
          <img className="logo" src="/img/logo1.png" alt="IPS Alma Vida" />
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column p-0">
          <NavigationMenu onNavigate={() => setMenuOpen(false)} />
        </Offcanvas.Body>
      </Offcanvas>

      <div className="app-body">
        <aside className="sidebar d-none d-md-flex">
          <img className="logo" src="/img/logo1.png" alt="IPS Alma Vida" />
          <NavigationMenu />
        </aside>
        <main className="app-content">
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <footer className="app-footer" />
    </div>
  );
}
