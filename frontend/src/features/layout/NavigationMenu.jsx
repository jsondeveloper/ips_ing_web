import { Link, NavLink } from 'react-router';
import { useAuth } from '../auth/AuthContext';

const ITEMS = [
  { to: '/', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/empresas', icon: 'bi-building', label: 'Empresas' },
  { to: '/pacientes', icon: 'bi-person', label: 'Pacientes' },
  { to: '/citas', icon: 'bi-clock-history', label: 'Citas' },
  { to: '/calendario', icon: 'bi-calendar3', label: 'Calendario' },
];

/** Enlaces y usuario; se comparten entre la barra lateral y el menú móvil. */
export default function NavigationMenu({ onNavigate }) {
  const { user } = useAuth();

  return (
    <>
      <nav className="menu-links" aria-label="Módulos">
        {ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end onClick={onNavigate}>
            <i className={`bi ${item.icon}`} aria-hidden="true" /> {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="usuario-box">
        <div className="mb-2">
          <i className="bi bi-person-circle" aria-hidden="true" /> <b>{user.nombre}</b>
        </div>
        <Link to="/logout" className="logout-link">
          <i className="bi bi-box-arrow-right" aria-hidden="true" /> Cerrar sesión
        </Link>
      </div>
    </>
  );
}
