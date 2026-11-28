import { useEffect, useMemo, useState } from 'react';
import api from '../api/axiosInstance';
import { timeAgo } from '../utils/format';

const ICONS = {
  project_created: '✨',
  project_updated: '🔄',
  project_deleted: '🗑',
  message: '💬',
  system: '⚙️',
};

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'projects', label: 'Projects' },
  { id: 'message', label: 'Chat' },
  { id: 'system', label: 'System' },
];

const matchesFilter = (activity, filter) => {
  if (filter === 'all') return true;
  if (filter === 'projects') return activity.type.startsWith('project_');
  return activity.type === filter;
};

export const ActivityFeed = ({ socket }) => {
  const [activities, setActivities] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/activities?limit=40')
      .then((res) => {
        if (active) setActivities(res.data.data || []);
      })
      .catch(() => {
        if (active) setError('Could not load the activity feed.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!socket) return undefined;

    const onActivity = (activity) => {
      setActivities((prev) => [activity, ...prev.filter((item) => item._id !== activity._id)].slice(0, 60));
    };

    socket.on('activity_created', onActivity);
    return () => socket.off('activity_created', onActivity);
  }, [socket]);

  const visible = useMemo(
    () => activities.filter((activity) => matchesFilter(activity, filter)).slice(0, 15),
    [activities, filter]
  );

  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>Activity stream</h2>
          <p className="muted">Persisted events, pushed live over Socket.IO</p>
        </div>
        <span className="live-chip"><span className="presence-dot" />live</span>
      </div>

      <div className="chip-row">
        {FILTERS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`chip ${filter === option.id ? 'chip--active' : ''}`}
            onClick={() => setFilter(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="skeleton-list">
          {[1, 2, 3].map((item) => <div key={item} className="skeleton-row skeleton-row--sm" />)}
        </div>
      ) : visible.length === 0 ? (
        <p className="muted empty-inline">No activity for this filter yet.</p>
      ) : (
        <ol className="activity-list">
          {visible.map((activity) => (
            <li key={activity._id} className="activity-item">
              <span className={`activity-icon activity-icon--${activity.type}`} aria-hidden="true">
                {ICONS[activity.type] || '•'}
              </span>
              <div className="activity-body">
                <div className="activity-top">
                  <strong>{activity.title}</strong>
                  <small>{timeAgo(activity.createdAt)}</small>
                </div>
                <p>{activity.message}</p>
                <small className="muted">by {activity.actor || 'System'}</small>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
