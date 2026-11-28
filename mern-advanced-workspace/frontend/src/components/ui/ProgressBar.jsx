export const ProgressBar = ({ value = 0, tone, showValue = true, label }) => {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  const resolvedTone = tone || (clamped >= 100 ? 'green' : clamped >= 60 ? 'blue' : clamped >= 30 ? 'amber' : 'slate');

  return (
    <div className="progress">
      {(label || showValue) && (
        <div className="progress-meta">
          <span>{label}</span>
          {showValue && <span className="progress-value">{clamped}%</span>}
        </div>
      )}
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Project progress'}
      >
        <div className={`progress-fill progress-fill--${resolvedTone}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
};
