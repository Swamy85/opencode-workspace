import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const formatUptime = (seconds) => {
  if (typeof seconds !== 'number') return '—';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
};

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const { logout } = useAuth();

  useEffect(() => {
    api.get('/user/admin-stats')
      .then((res) => setStats(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Admin Control Panel</h1>
          <p className="page-subtitle">Restricted area — admin access only.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={logout}>Sign out</button>
      </div>

      {stats ? (
        <>
          <div className="card admin-notice">
            <span className="status-dot" aria-hidden="true" />
            <p>{stats.message}</p>
          </div>

          <div className="stat-grid">
            <div className="card stat-card">
              <span className="stat-label">Server status</span>
              <strong className="stat-value">{stats.serverStats?.status ?? '—'}</strong>
            </div>
            <div className="card stat-card">
              <span className="stat-label">Uptime</span>
              <strong className="stat-value">{formatUptime(stats.serverStats?.uptime)}</strong>
            </div>
          </div>
        </>
      ) : (
        <div className="card empty-state">
          <span className="spinner" aria-hidden="true" />
          <p>Loading admin data...</p>
        </div>
      )}
    </div>
  );
}
