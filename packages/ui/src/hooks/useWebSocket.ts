import { useEffect, useRef, useCallback, useState } from 'react';

interface UseWebSocketOptions {
  url: string;
  topic: string;
  onMessage?: (event: string, payload: Record<string, unknown>) => void;
  onJoinReply?: (response: Record<string, unknown>) => void;
  token?: string;
}

/**
 * Hook for Phoenix channel WebSocket communication.
 *
 * Connects to a Phoenix WebSocket endpoint, joins a topic (channel),
 * and dispatches incoming messages via the onMessage callback.
 * Implements the Phoenix channel wire protocol (phx_join, heartbeat, etc.).
 */
export function useWebSocket({ url, topic, onMessage, onJoinReply, token }: UseWebSocketOptions) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const joinRef = useRef(0);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const send = useCallback((event: string, payload: Record<string, unknown>) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      joinRef.current += 1;
      socketRef.current.send(JSON.stringify({
        topic,
        event,
        payload,
        ref: String(joinRef.current),
      }));
    }
  }, [topic]);

  useEffect(() => {
    const wsUrl = token ? `${url}?token=${token}` : url;
    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onopen = () => {
      // Join the channel
      send('phx_join', {});
      setConnected(true);

      // Phoenix heartbeat every 30s
      heartbeatRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          joinRef.current += 1;
          ws.send(JSON.stringify({
            topic: 'phoenix',
            event: 'heartbeat',
            payload: {},
            ref: String(joinRef.current),
          }));
        }
      }, 30_000);
    };

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as {
          topic: string;
          event: string;
          payload: Record<string, unknown>;
          ref: string | null;
        };

        if (msg.topic === topic) {
          // Phoenix wraps join replies as phx_reply with {status, response}.
          // Extract the response and forward it via onJoinReply so consumers
          // can hydrate initial state (e.g. recent_bids) from the channel.
          if (msg.event === 'phx_reply' && msg.payload?.status === 'ok' && onJoinReply) {
            const response = msg.payload.response as Record<string, unknown> | undefined;
            if (response) {
              onJoinReply(response);
            }
          }

          if (onMessage) {
            onMessage(msg.event, msg.payload);
          }
        }
      } catch {
        // Ignore malformed messages
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    };

    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
      }
      ws.close();
    };
    // Intentionally only reconnect when url/topic change.
    // onMessage is consumed via ref-like behavior from the closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, topic, token]);

  return { connected, send };
}
