import { useEffect, useRef, useState, useCallback } from 'react';
import { WS_URL, WS_INITIAL_DELAY, WS_MAX_DELAY, WS_BACKOFF_FACTOR } from '../utils/constants';
import { adaptSensingUpdate } from '../utils/adaptSensingUpdate';

/**
 * Custom hook that manages a WebSocket connection to the RuView sensing server.
 *
 * Features:
 *  - Exponential backoff reconnect (1s → 2s → 4s → … → max 30s)
 *  - Handles visibilitychange for sleep/wake cycles
 *  - Resilient JSON parsing — ignores malformed frames
 *
 * @returns {{ data: object|null, connectionState: string, reconnectAttempts: number, lastUpdate: Date|null }}
 */
export function useWebSocket() {
  const [data, setData] = useState(null);
  const [connectionState, setConnectionState] = useState('disconnected'); // connected | connecting | disconnected
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(null);

  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const delayRef = useRef(WS_INITIAL_DELAY);
  const mountedRef = useRef(true);
  const manualCloseRef = useRef(false);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    // Clean up any existing connection
    if (wsRef.current) {
      manualCloseRef.current = true;
      wsRef.current.close();
      wsRef.current = null;
    }

    setConnectionState('connecting');
    manualCloseRef.current = false;

    let ws;
    try {
      ws = new WebSocket(WS_URL);
    } catch {
      scheduleReconnect();
      return;
    }

    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      setConnectionState('connected');
      setReconnectAttempts(0);
      delayRef.current = WS_INITIAL_DELAY;
    };

    ws.onmessage = (event) => {
      if (!mountedRef.current) return;
      try {
        const parsed = JSON.parse(event.data);
        const adapted = adaptSensingUpdate(parsed);
        if (adapted) {
          setData(adapted);
          setLastUpdate(new Date());
        }
      } catch {
        // Ignore malformed frames
      }
    };

    ws.onerror = () => {
      // onclose will fire after this — reconnect is handled there
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      wsRef.current = null;
      if (!manualCloseRef.current) {
        setConnectionState('disconnected');
        scheduleReconnect();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scheduleReconnect = useCallback(() => {
    clearReconnectTimer();
    const delay = delayRef.current;
    reconnectTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setReconnectAttempts((prev) => prev + 1);
      delayRef.current = Math.min(delay * WS_BACKOFF_FACTOR, WS_MAX_DELAY);
      connect();
    }, delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearReconnectTimer]);

  // Handle visibility changes (sleep/wake)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        // Re-establish connection when waking up
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
          clearReconnectTimer();
          delayRef.current = WS_INITIAL_DELAY;
          connect();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [connect, clearReconnectTimer]);

  // Initial connection and cleanup
  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      clearReconnectTimer();
      if (wsRef.current) {
        manualCloseRef.current = true;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect, clearReconnectTimer]);

  return { data, connectionState, reconnectAttempts, lastUpdate };
}
