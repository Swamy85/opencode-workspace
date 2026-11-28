import { useEffect, useState } from 'react';

export const useSocketStatus = (socket) => {
  const [status, setStatus] = useState(socket?.connected ? 'connected' : 'connecting');

  useEffect(() => {
    if (!socket) return undefined;

    const onConnect = () => setStatus('connected');
    const onDisconnect = () => setStatus('disconnected');
    const onConnecting = () => setStatus('connecting');
    const onError = () => setStatus('error');

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onError);
    socket.io.on('reconnect_attempt', onConnecting);

    // In case the connection completed before this component mounted.
    queueMicrotask(() => setStatus(socket.connected ? 'connected' : 'connecting'));

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onError);
      socket.io.off('reconnect_attempt', onConnecting);
    };
  }, [socket]);

  return status;
};

export const useServerMetrics = (socket) => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (!socket) return undefined;
    const handler = (payload) => setMetrics(payload);
    socket.on('server_metrics', handler);
    return () => socket.off('server_metrics', handler);
  }, [socket]);

  return metrics;
};

export const useLiveClock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return now;
};
