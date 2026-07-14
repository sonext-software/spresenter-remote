import { useEffect, useRef, useState } from 'react';
import { Connection, wsUrl } from './connection';
import type { WsMessage } from '../types';

export type WsStatus = 'connecting' | 'open' | 'closed' | 'revoked';

/**
 * Connects to the /api/v1/ws WebSocket and calls onMessage for each event.
 * Reconnects on its own (simple backoff), except on close 4401 (token revoked).
 */
export function useWs(conn: Connection | null, onMessage: (msg: WsMessage) => void) {
  const [status, setStatus] = useState<WsStatus>('closed');
  const cbRef = useRef(onMessage);
  cbRef.current = onMessage;

  useEffect(() => {
    if (!conn || !conn.token) {
      setStatus('closed');
      return;
    }
    let ws: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const connect = () => {
      setStatus('connecting');
      ws = new WebSocket(wsUrl(conn));
      ws.onopen = () => setStatus('open');
      ws.onmessage = (ev) => {
        try {
          cbRef.current(JSON.parse(ev.data));
        } catch {
          /* invalid frame */
        }
      };
      ws.onclose = (ev) => {
        if (stopped) return;
        if (ev.code === 4401) {
          setStatus('revoked'); // token revoked/disabled — do not reconnect
          return;
        }
        setStatus('closed');
        retry = setTimeout(connect, 2000);
      };
      ws.onerror = () => ws?.close();
    };

    connect();
    return () => {
      stopped = true;
      if (retry) clearTimeout(retry);
      ws?.close();
    };
  }, [conn?.host, conn?.port, conn?.token]);

  return status;
}
