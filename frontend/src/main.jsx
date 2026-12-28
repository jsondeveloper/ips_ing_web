import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/auth.css';
import './styles/crud.css';
import './styles/dashboard.css';
import './styles/calendar.css';
import App from './App';
import { AuthProvider } from './features/auth/AuthProvider';

// Se conserva el comportamiento de la interfaz anterior: sin menú contextual.
document.addEventListener('contextmenu', (event) => event.preventDefault());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
