export default function ErrorAlert({ error, id, className = '' }) {
  if (!error) return null;

  return (
    <div id={id} className={`alert alert-danger ${className}`} role="alert">
      {error.message}
    </div>
  );
}
