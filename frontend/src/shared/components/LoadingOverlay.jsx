import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { loadingStore } from '../api/loadingStore';

const SHOW_DELAY = 100;
const MINIMUM_VISIBLE = 180;

export default function LoadingOverlay() {
  const busy = useSyncExternalStore(loadingStore.subscribe, loadingStore.isBusy);
  const [visible, setVisible] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    // La espera evita parpadeos en respuestas rápidas.
    const wait = busy ? SHOW_DELAY : Math.max(0, MINIMUM_VISIBLE - (Date.now() - shownAt.current));
    const timer = window.setTimeout(() => {
      if (busy) shownAt.current = Date.now();
      setVisible(busy);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [busy]);

  return (
    <div id="ipsLoadingOverlay" className={`ips-loading-overlay${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <div className="ips-loading-card" role="status" aria-live="polite">
        <span className="ips-loading-spinner" aria-hidden="true" />
        <span>Cargando...</span>
      </div>
    </div>
  );
}
