import { useCountUp } from '../../shared/hooks/useCountUp';

export default function StatCard({ label, value, icon, variant, delay }) {
  const shown = useCountUp(value);

  return (
    <div className="col-6 col-lg-3">
      <div className={`card-counter delay-${delay}`}>
        <div className={`icon-box ${variant}`}>
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
        <div>
          {label}
          <div className="counter-number">{shown}</div>
        </div>
      </div>
    </div>
  );
}
