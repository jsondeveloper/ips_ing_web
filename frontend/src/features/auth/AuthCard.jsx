/** Fondo y tarjeta comunes de las pantallas de acceso. */
export default function AuthCard({ children }) {
  return (
    <main className="auth-page">
      <div className="auth-column">
        <div className="card">
          <div className="card-body">
            <img className="logo" src="/img/logo2.png" alt="IPS Alma Vida" />
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
