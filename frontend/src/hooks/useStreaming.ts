// C.U.T.E useStreaming Hook - Mustafa Kemal Çıngıl
import { useEffect, useRef, useState, useCallback } from 'react';
import type { StreamEvent } from '../types';

interface UseStreamingOptions {
  onEvent?: (event: StreamEvent) => void;
  autoReconnect?: boolean;
  reconnectDelay?: number;
}

// All event types that backend sends
const EVENT_TYPES = [
  'connected',
  'phase:start',
  'phase:complete', 
  'agent:start',
  'agent:stream',
  'agent:complete',
  'session:complete',
  'session:error'
] as const;

export function useStreaming(sessionId: string | null, options: UseStreamingOptions = {}) {
  const { autoReconnect = true, reconnectDelay = 3000 } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use refs to avoid dependency issues
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isConnectingRef = useRef(false);
  const reconnectCountRef = useRef(0);
  const onEventRef = useRef(options.onEvent);
  const sessionIdRef = useRef(sessionId);
  const autoReconnectRef = useRef(autoReconnect);
  const reconnectDelayRef = useRef(reconnectDelay);
  
  const maxReconnects = 10;

  // Keep refs updated
  useEffect(() => {
    onEventRef.current = options.onEvent;
  }, [options.onEvent]);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    autoReconnectRef.current = autoReconnect;
    reconnectDelayRef.current = reconnectDelay;
  }, [autoReconnect, reconnectDelay]);

  const disconnect = useCallback(() => {
    console.log('🔌 Disconnecting SSE');
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    
    isConnectingRef.current = false;
    setIsConnected(false);
  }, []);

  const connect = useCallback(() => {
    const currentSessionId = sessionIdRef.current;
    if (!currentSessionId) return;
    if (isConnectingRef.current) return;
    if (eventSourceRef.current?.readyState === EventSource.OPEN) return;

    isConnectingRef.current = true;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    console.log('🔌 Connecting to SSE stream for session:', currentSessionId);
    const eventSource = new EventSource(`/api/sessions/${currentSessionId}/stream`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('✅ SSE Connected!');
      setIsConnected(true);
      setError(null);
      isConnectingRef.current = false;
      reconnectCountRef.current = 0;
    };

    // Listen to ALL named events from backend
    EVENT_TYPES.forEach(eventType => {
      eventSource.addEventListener(eventType, (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          const event: StreamEvent = { type: eventType as StreamEvent['type'], ...data };
          console.log('🔔 SSE Event:', eventType, data);
          onEventRef.current?.(event);
          
          // Close connection on terminal events
          if (eventType === 'session:complete' || eventType === 'session:error') {
            console.log('🏁 Session ended, closing SSE');
            eventSource.close();
            setIsConnected(false);
            isConnectingRef.current = false;
          }
        } catch (err) {
          console.error('Failed to parse stream event:', err, e.data);
        }
      });
    });

    // Also listen to generic messages (fallback)
    eventSource.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as StreamEvent;
        console.log('🔔 SSE Generic Event:', event);
        onEventRef.current?.(event);
      } catch (err) {
        console.error('Failed to parse generic event:', err, e.data);
      }
    };

    eventSource.onerror = (e) => {
      console.error('❌ SSE Error:', e);
      setIsConnected(false);
      isConnectingRef.current = false;
      eventSource.close();

      if (autoReconnectRef.current && reconnectCountRef.current < maxReconnects) {
        reconnectCountRef.current++;
        console.log(`🔄 Reconnecting in ${reconnectDelayRef.current}ms (attempt ${reconnectCountRef.current}/${maxReconnects})`);
        setError(`Connection lost. Reconnecting... (${reconnectCountRef.current}/${maxReconnects})`);
        
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectDelayRef.current);
      } else if (reconnectCountRef.current >= maxReconnects) {
        setError('Connection failed after multiple attempts. Please refresh the page.');
      }
    };
  }, []);

  useEffect(() => {
    if (sessionId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [sessionId, connect, disconnect]);

  return {
    isConnected,
    error,
    connect,
    disconnect,
  };
}
