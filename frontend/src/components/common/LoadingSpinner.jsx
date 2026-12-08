export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3"
      style={{ padding: '2.5rem 1rem' }}
      role="status"
      aria-live="polite"
    >
      <div className="spinner" />
      {label && <p className="text-sm font-semibold text-slate">{label}</p>}
    </div>
  );
}
