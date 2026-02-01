// C.U.T.E useSession Hook - Mustafa Kemal Çıngıl
import { useCallback, useRef } from 'react';
import { useSessionStore } from '../stores/sessionStore';
import { sessionsApi } from '../api/client';
import type { CreateSessionRequest } from '../types';

export function useSession() {
  const eventSourceRef = useRef<EventSource | null>(null);
  const {
    currentSession,
    sessions,
    isLoading,
    error,
    activePhase,
    agentStreams,
    setCurrentSession,
    setSessions,
    setLoading,
    setError,
    handleStreamEvent,
    reset,
  } = useSessionStore();

  const createSession = useCallback(async (data: CreateSessionRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const session = await sessionsApi.create(data);
      setCurrentSession(session);
      return session;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create session';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setCurrentSession, setLoading, setError]);

  const loadSession = useCallback(async (sessionId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const session = await sessionsApi.get(sessionId);
      setCurrentSession(session);
      return session;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load session';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setCurrentSession, setLoading, setError]);

  const loadSessions = useCallback(async (params?: {
    template_id?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) => {
    setLoading(true);
    setError(null);
    
    try {
      const { sessions } = await sessionsApi.list(params);
      setSessions(sessions);
      return sessions;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load sessions';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setSessions, setLoading, setError]);

  const startStreaming = useCallback((sessionId: string) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    eventSourceRef.current = sessionsApi.stream(sessionId, handleStreamEvent);
    
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [handleStreamEvent]);

  const stopStreaming = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  return {
    currentSession,
    sessions,
    isLoading,
    error,
    activePhase,
    agentStreams,
    createSession,
    loadSession,
    loadSessions,
    startStreaming,
    stopStreaming,
    reset,
  };
}
