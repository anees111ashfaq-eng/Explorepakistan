import './LoadingSpinner.css';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-state__spinner" />
      <p className="loading-state__label">{label}</p>
    </div>
  );
}
