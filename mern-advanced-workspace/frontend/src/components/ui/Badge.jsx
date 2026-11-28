const TONE_MAP = {
  active: 'green',
  completed: 'blue',
  planned: 'slate',
  'on-hold': 'amber',
  low: 'slate',
  medium: 'blue',
  high: 'amber',
  critical: 'red',
  overdue: 'red',
};

export const Badge = ({ children, tone, dot = false, className = '' }) => {
  const key = String(children).toLowerCase();
  const resolvedTone = tone || TONE_MAP[key] || 'slate';

  return (
    <span className={`badge badge--${resolvedTone} ${className}`.trim()}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
};
