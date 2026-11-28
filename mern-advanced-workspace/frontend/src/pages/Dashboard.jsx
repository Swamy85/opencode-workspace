import { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { socket } from '../lib/socket';
import { useLiveClock, useServerMetrics, useSocketStatus } from '../hooks/useRealtime';
import { useAuth } from '../context/AuthContext';
import { ProjectList } from '../components/ProjectList';
import { RealtimeNotifications } from '../components/RealtimeNotifications';
import { ActivityFeed } from '../components/ActivityFeed';
import { StatsPanel } from '../components/StatsPanel';
import { SystemPulse } from '../components/SystemPulse';
import { StatCard } from '../components/ui/StatCard';
import { Button } from '../components/ui/Button';
import { formatMoney, formatNumber, getInitials } from '../utils/format';

const ChatRoom = lazy(() => import('../components/ChatRoom').then((module) => ({ default: module.ChatRoom })));

const STATUS_LABEL = {
  connected: 'Connected',
  connecting: 'Connecting…',
  disconnected: 'Disconnected',
  error: 'Connection error',
};

const randomUser = () => `Developer_${Math.floor(Math.random() * 900 + 100)}`;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedProject, setSelectedProject] = useState(null);
  const [username, setUsername] = useState(() => user?.name || localStorage.getItem('workspace-username') || randomUser());
  const [tab, setTab] = useState('workspace');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const clock = useLiveClock();
  const metrics = useServerMetrics(socket);
  const connectionStatus = useSocketStatus(socket);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/projects/stats/summary');
      setStats(res.data.data);
    } catch {
      // Keep the previous snapshot if a refresh fails.
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.name) {
      setUsername(user.name);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('workspace-username', username);
  }, [username]);

  useEffect(() => {
    let cancelled = false;

    const loadInitialStats = async () => {
      try {
        const res = await api.get('/projects/stats/summary');
        if (!cancelled) setStats(res.data.data);
      } catch {
        // The analytics panel will show its empty state.
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    };

    loadInitialStats();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const refresh = () => fetchStats();
    socket.on('project_created', refresh);
    socket.on('project_updated', refresh);
    socket.on('project_deleted', refresh);

    return () => {
      socket.off('project_created', refresh);
      socket.off('project_updated', refresh);
      socket.off('project_deleted', refresh);
    };
  }, [fetchStats]);

  useEffect(() => {
    const onCreated = () => fetchStats();
    const onUpdated = (project) => {
      setSelectedProject((prev) => (prev && prev._id === project._id ? { ...prev, ...project } : prev));
      fetchStats();
    };
    const onDeleted = (project) => {
      setSelectedProject((prev) => (prev && prev._id === project._id ? null : prev));
      fetchStats();
    };

    socket.on('project_created', onCreated);
    socket.on('project_updated', onUpdated);
    socket.on('project_deleted', onDeleted);

    return () => {
      socket.off('project_created', onCreated);
      socket.off('project_updated', onUpdated);
      socket.off('project_deleted', onDeleted);
    };
  }, [fetchStats]);

  const summary = stats?.summary;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="brand">
          <div className="brand-mark">MW</div>
          <div>
            <span className="eyebrow">MERN · Socket.IO · MongoDB</span>
            <h1>Real-Time Project Command Center</h1>
            <p className="subtitle">
              Create projects, watch analytics update live, and collaborate in a shared workspace.
            </p>
          </div>
        </div>

        <div className="header-panel">
          <span className={`connection-chip connection-chip--${connectionStatus}`}>
            <span className="presence-dot" />
            {STATUS_LABEL[connectionStatus] || connectionStatus}
          </span>

          <div className="live-clock">
            <strong>{clock.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</strong>
            <small>{clock.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</small>
          </div>

          <div className="user-menu">
            <button className="user-menu-btn" onClick={() => navigate('/profile')}>
              <span className="identity-avatar">
                {user?.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%' }} /> : getInitials(user?.name || username)}
              </span>
              <span className="identity-body">
                <small>Logged in as</small>
                <span style={{ fontWeight: 600 }}>{user?.name || username}</span>
              </span>
            </button>
            <Button size="sm" variant="secondary" onClick={async () => { await logout(); navigate('/login'); }}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <RealtimeNotifications socket={socket} />

      <div className="stats-strip">
        <StatCard
          label="Total projects"
          value={summary ? formatNumber(summary.totalProjects) : '—'}
          hint={summary ? `${summary.activeProjects} active · ${summary.completedProjects} done` : 'Loading portfolio…'}
          tone="blue"
          icon="📁"
        />
        <StatCard
          label="Portfolio budget"
          value={summary ? formatMoney(summary.totalBudget) : '—'}
          hint={summary ? `Average ${formatMoney(summary.avgBudget)} per project` : '—'}
          tone="green"
          icon="💰"
        />
        <StatCard
          label="Average progress"
          value={summary ? `${summary.avgProgress}%` : '—'}
          hint="Across every project in MongoDB"
          tone="violet"
          icon="📈"
        />
        <StatCard
          label="Delivery risk"
          value={summary ? summary.overdueProjects : '—'}
          hint="Overdue and not yet completed"
          tone={summary?.overdueProjects > 0 ? 'red' : 'slate'}
          icon="⏰"
        />
        <StatCard
          label="Live sockets"
          value={metrics?.onlineSockets ?? '—'}
          hint={metrics ? `${metrics.rooms} active room${metrics.rooms === 1 ? '' : 's'}` : 'Connecting to telemetry…'}
          tone="amber"
          icon="⚡"
        />
      </div>

      <div className="tab-bar" role="tablist" aria-label="Dashboard views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'workspace'}
          className={`tab ${tab === 'workspace' ? 'tab--active' : ''}`}
          onClick={() => setTab('workspace')}
        >
          Workspace
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'analytics'}
          className={`tab ${tab === 'analytics' ? 'tab--active' : ''}`}
          onClick={() => setTab('analytics')}
        >
          Analytics
        </button>
        <span className="tab-hint">
          {connectionStatus === 'connected'
            ? 'Every change is broadcast to all open tabs in real time.'
            : 'Waiting for the realtime connection…'}
        </span>
      </div>

      {tab === 'workspace' ? (
        <div className="dashboard-grid">
          <div className="stack">
            <ProjectList
              socket={socket}
              selectedId={selectedProject?._id}
              onSelectProject={setSelectedProject}
            />
            <ActivityFeed socket={socket} />
          </div>

          <div className="stack">
            {selectedProject ? (
              <Suspense fallback={<div className="card">Loading live workspace chat…</div>}>
                <ChatRoom key={selectedProject._id} socket={socket} project={selectedProject} username={username} />
              </Suspense>
            ) : (
              <section className="card empty-workspace">
                <div className="empty-icon">🚀</div>
                <h2>Launch a workspace</h2>
                <p className="muted">
                  Pick a project from the directory to open its live chat, presence list and typing indicators.
                </p>
                <Button size="sm" onClick={() => setTab('analytics')}>View portfolio analytics</Button>
              </section>
            )}

            <SystemPulse metrics={metrics} connected={connectionStatus === 'connected'} />
          </div>
        </div>
      ) : (
        <div className="analytics-layout">
          <StatsPanel stats={stats} loading={statsLoading} />
          <div className="stack">
            <SystemPulse metrics={metrics} connected={connectionStatus === 'connected'} />
            <ActivityFeed socket={socket} />
          </div>
        </div>
      )}
    </div>
  );
}
