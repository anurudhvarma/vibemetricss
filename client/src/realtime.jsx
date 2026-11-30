import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api, getToken } from './api.js';
import { useAuth } from './auth.jsx';

const RealtimeContext = createContext({ counts: { requests: 0, unread: 0 }, refreshCounts: () => {}, subscribe: () => () => {} });

/** Keeps one socket per logged-in user and the unread/request badge counts. */
export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ requests: 0, unread: 0 });
  const listeners = useRef(new Map());

  const refreshCounts = useCallback(() => {
    if (!getToken()) return;
    api('/me/counts').then(setCounts).catch(() => {});
  }, []);

  const subscribe = useCallback((event, fn) => {
    if (!listeners.current.has(event)) listeners.current.set(event, new Set());
    listeners.current.get(event).add(fn);
    return () => listeners.current.get(event)?.delete(fn);
  }, []);

  useEffect(() => {
    if (!user) { setCounts({ requests: 0, unread: 0 }); return undefined; }
    refreshCounts();
    const socket = io({ auth: { token: getToken() } });
    const fire = (event) => (payload) => {
      listeners.current.get(event)?.forEach((fn) => fn(payload));
      refreshCounts();
    };
    socket.on('dm', fire('dm'));
    socket.on('connections', fire('connections'));
    socket.on('connect', refreshCounts);
    return () => { socket.disconnect(); };
  }, [user?.id, refreshCounts]); // eslint-disable-line react-hooks/exhaustive-deps

  return <RealtimeContext.Provider value={{ counts, refreshCounts, subscribe }}>{children}</RealtimeContext.Provider>;
}

export const useRealtime = () => useContext(RealtimeContext);

/** Run `fn` whenever the server pushes `event` ('dm' or 'connections'). */
export function useSocketEvent(event, fn) {
  const { subscribe } = useRealtime();
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => subscribe(event, (p) => ref.current(p)), [event, subscribe]);
}
