export const StatCard = ({ label, value, hint, tone = 'blue', icon }) => (
  <div className={`stat-card stat-card--${tone}`}>
    <div className="stat-card-head">
      <span className="stat-label">{label}</span>
      {icon && <span className="stat-icon" aria-hidden="true">{icon}</span>}
    </div>
    <div className="stat-value">{value}</div>
    {hint && <div className="stat-hint">{hint}</div>}
  </div>
);
