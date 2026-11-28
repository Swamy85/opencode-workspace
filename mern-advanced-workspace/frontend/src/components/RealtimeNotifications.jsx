import { useEffect, useRef, useState } from 'react';
import { timeAgo } from '../utils/format';

const ICONS = {
  new_notification: '🔔',
  project_created: '✨',
  project_updated: '🔄',
  project_deleted: '🗑',
  message: '💬',
  system: '⚙️',
};

const normalize = (event, payload) => {
  if (event === 'new_notification') {
    return {
      id: `${Date.now()}-${Math.random()}`,
      kind: payload?.type || 'new_notification',
      message: payload?.message || 'New activity',
      timestamp: payload?.timestamp || new Date().toISOString(),
    };
  }

  if (event === 'activity_created') {
    // Chat messages already arrive through `new_notification`, so skip the
    // duplicate activity toast while still keeping the persisted feed entry.
    if (payload?.type === 'message') return null;

    return {
      id: payload?._id || `${Date.now()}-${Math.random()}`,
      kind: payload?.type || 'system',
      message: payload?.message || payload?.title || 'Workspace activity',
      timestamp: payload?.createdAt || new Date().toISOString(),
    };
  }

  return null;
};

export const RealtimeNotifications = ({ socket }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef([]);

  useEffect(() => {
    if (!socket) return undefined;

    const push = (event, payload) => {
      const toast = normalize(event, payload);
      if (!toast) return;

      setToasts((prev) => [toast, ...prev.filter((item) => item.id !== toast.id)].slice(0, 5));

      const timer = setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, 6000);
      timers.current.push(timer);
    };

    const onNotification = (payload) => push('new_notification', payload);
    const onActivity = (payload) => push('activity_created', payload);

    socket.on('new_notification', onNotification);
    socket.on('activity_created', onActivity);

    return () => {
      socket.off('new_notification', onNotification);
      socket.off('activity_created', onActivity);
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [socket]);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      <div className="toast-stack-head">
        <span>Live notifications</span>
        <button type="button" className="link-btn" onClick={() => setToasts([])}>Clear all</button>
      </div>

      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.kind}`}>
          <span className="toast-icon" aria-hidden="true">{ICONS[toast.kind] || '🔔'}</span>
          <div className="toast-body">
            <p>{toast.message}</p>
            <small>{timeAgo(toast.timestamp)}</small>
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};
