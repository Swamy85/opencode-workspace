import { ProgressBar } from './ui/ProgressBar';
import { formatMoney, formatNumber } from '../utils/format';

const STATUS_TONE = {
  active: 'green',
  completed: 'blue',
  planned: 'slate',
  'on-hold': 'amber',
};

const PRIORITY_TONE = {
  low: 'slate',
  medium: 'blue',
  high: 'amber',
  critical: 'red',
};

const RowBar = ({ label, count, total, detail, tone = 'blue' }) => {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="breakdown-row">
      <div className="breakdown-top">
        <span>{label}</span>
        <span className="muted">{detail}</span>
      </div>
      <div className="breakdown-track">
        <div className={`breakdown-fill breakdown-fill--${tone}`} style={{ width: `${percent}%` }} />
      </div>
      <div className="breakdown-foot">
        <span>{formatNumber(count)} project{count === 1 ? '' : 's'}</span>
        <span>{percent}%</span>
      </div>
    </div>
  );
};

export const StatsPanel = ({ stats, loading }) => {
  if (loading && !stats) {
    return (
      <section className="card">
        <h2>Portfolio analytics</h2>
        <div className="skeleton-list">
          {[1, 2, 3, 4].map((item) => <div key={item} className="skeleton-row" />)}
        </div>
      </section>
    );
  }

  if (!stats) {
    return (
      <section className="card">
        <h2>Portfolio analytics</h2>
        <p className="muted">Analytics unavailable right now.</p>
      </section>
    );
  }

  const { summary, byCategory, byStatus, byPriority } = stats;
  const totalCategory = byCategory.reduce((sum, item) => sum + item.count, 0) || 1;

  const statusTotal = byStatus.reduce((sum, item) => sum + item.count, 0) || 1;
  const priorityTotal = byPriority.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <div className="analytics-stack">
      <section className="card">
        <div className="section-head">
          <div>
            <h2>Portfolio analytics</h2>
            <p className="muted">Aggregated with MongoDB pipelines · generated {new Date(stats.generatedAt).toLocaleTimeString()}</p>
          </div>
          <span className="live-chip"><span className="presence-dot" />auto refresh</span>
        </div>

        <div className="analytics-summary">
          <div>
            <span className="muted">Average progress</span>
            <strong>{summary.avgProgress}%</strong>
            <ProgressBar value={summary.avgProgress} showValue={false} />
          </div>
          <div>
            <span className="muted">Budget coverage</span>
            <strong>{formatMoney(summary.totalBudget)}</strong>
            <small>Avg {formatMoney(summary.avgBudget)} · {formatNumber(summary.totalTeam)} team seats</small>
          </div>
          <div>
            <span className="muted">Delivery risk</span>
            <strong className={summary.overdueProjects > 0 ? 'text-danger' : ''}>{summary.overdueProjects} overdue</strong>
            <small>{summary.activeProjects} active · {summary.completedProjects} completed</small>
          </div>
        </div>

        <h3 className="subsection-title">Projects by category</h3>
        <div className="breakdown-grid">
          {byCategory.map((item) => (
            <RowBar
              key={item.label}
              label={item.label}
              count={item.count}
              total={totalCategory}
              detail={`${formatMoney(item.budget)} · ${Math.round(item.avgProgress)}% avg`}
              tone={item.label === 'AI/ML' ? 'violet' : item.label === 'DevOps' ? 'green' : 'blue'}
            />
          ))}
        </div>
      </section>

      <div className="analytics-columns">
        <section className="card">
          <h3>Status distribution</h3>
          <div className="distribution-list">
            {byStatus.map((item) => (
              <div key={item.label} className="distribution-row">
                <span className={`dot dot--${STATUS_TONE[item.label] || 'slate'}`} />
                <span className="distribution-label">{item.label}</span>
                <span className="muted">{formatNumber(item.count)}</span>
                <strong>{Math.round((item.count / statusTotal) * 100)}%</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h3>Priority mix</h3>
          <div className="distribution-list">
            {byPriority.map((item) => (
              <div key={item.label} className="distribution-row">
                <span className={`dot dot--${PRIORITY_TONE[item.label] || 'slate'}`} />
                <span className="distribution-label">{item.label}</span>
                <span className="muted">{formatNumber(item.count)}</span>
                <strong>{Math.round((item.count / priorityTotal) * 100)}%</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
