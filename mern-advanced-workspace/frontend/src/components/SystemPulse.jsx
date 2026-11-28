import { formatBytes, formatUptime } from '../utils/format';

export const SystemPulse = ({ metrics, connected }) => {
  const heapPercent = metrics
    ? Math.min(100, Math.round((metrics.memory.heapUsed / metrics.memory.heapTotal) * 100))
    : 0;

  return (
    <section className="card pulse-card">
      <div className="section-head">
        <div>
          <h2>System pulse</h2>
          <p className="muted">Server telemetry streamed every 4s</p>
        </div>
        <span className={`live-chip ${connected ? '' : 'live-chip--off'}`}>
          <span className="presence-dot" />
          {connected ? 'live' : 'offline'}
        </span>
      </div>

      <div className="pulse-grid">
        <div className="pulse-metric">
          <span className="muted">Uptime</span>
          <strong>{metrics ? formatUptime(metrics.uptime) : '—'}</strong>
        </div>
        <div className="pulse-metric">
          <span className="muted">Online sockets</span>
          <strong>{metrics?.onlineSockets ?? '—'}</strong>
        </div>
        <div className="pulse-metric">
          <span className="muted">Active rooms</span>
          <strong>{metrics?.rooms ?? '—'}</strong>
        </div>
        <div className="pulse-metric">
          <span className="muted">RSS memory</span>
          <strong>{metrics ? formatBytes(metrics.memory.rss) : '—'}</strong>
        </div>
      </div>

      <div className="heap-meter">
        <div className="breakdown-top">
          <span>Heap usage</span>
          <span className="muted">
            {metrics ? `${formatBytes(metrics.memory.heapUsed)} / ${formatBytes(metrics.memory.heapTotal)}` : 'waiting…'}
          </span>
        </div>
        <div className="breakdown-track">
          <div
            className={`breakdown-fill breakdown-fill--${heapPercent > 80 ? 'red' : heapPercent > 55 ? 'amber' : 'green'}`}
            style={{ width: `${heapPercent}%` }}
          />
        </div>
      </div>

      <p className="pulse-foot">
        Node {metrics?.node || '—'} · updated {metrics ? new Date(metrics.timestamp).toLocaleTimeString() : '—'}
      </p>
    </section>
  );
};
