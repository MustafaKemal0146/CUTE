// C.U.T.E API Client - Mustafa Kemal Çıngıl
import axios from 'axios';
import type { Session, CouncilTemplate, CreateSessionRequest, StreamEvent } from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cute_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Sessions API
export const sessionsApi = {
  create: async (data: CreateSessionRequest): Promise<Session> => {
    const response = await api.post<{ success: boolean; data: Session }>('/sessions', data);
    return response.data.data;
  },

  get: async (sessionId: string): Promise<Session> => {
    const response = await api.get<{ success: boolean; data: Session }>(`/sessions/${sessionId}`);
    return response.data.data;
  },

  list: async (params?: {
    template_id?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ sessions: Session[]; total: number }> => {
    const response = await api.get<{ success: boolean; data: Session[]; meta: { total: number } }>('/sessions', { params });
    return { sessions: response.data.data, total: response.data.meta?.total || 0 };
  },

  stream: (sessionId: string, onEvent: (event: StreamEvent) => void): EventSource => {
    const eventSource = new EventSource(`/api/sessions/${sessionId}/stream`);
    
    // Handle named events
    const eventTypes = ['connected', 'phase:start', 'phase:complete', 'agent:start', 'agent:stream', 'agent:complete', 'session:complete', 'session:error'];
    eventTypes.forEach(eventType => {
      eventSource.addEventListener(eventType, (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          onEvent({ type: eventType as StreamEvent['type'], ...data });
        } catch (err) {
          console.error('Failed to parse stream event:', err);
        }
      });
    });

    eventSource.onerror = () => {
      onEvent({ type: 'session:error', error: 'Stream connection lost' });
      eventSource.close();
    };

    return eventSource;
  },
};

// Templates API
export const templatesApi = {
  create: async (data: Omit<CouncilTemplate, 'template_id' | 'version' | 'created_at' | 'updated_at'>): Promise<CouncilTemplate> => {
    const response = await api.post<{ success: boolean; data: CouncilTemplate }>('/templates', data);
    return response.data.data;
  },

  get: async (templateId: string): Promise<CouncilTemplate> => {
    const response = await api.get<{ success: boolean; data: CouncilTemplate }>(`/templates/${templateId}`);
    return response.data.data;
  },

  update: async (templateId: string, data: Partial<CouncilTemplate>): Promise<CouncilTemplate> => {
    const response = await api.put<{ success: boolean; data: CouncilTemplate }>(`/templates/${templateId}`, data);
    return response.data.data;
  },

  delete: async (templateId: string): Promise<void> => {
    await api.delete(`/templates/${templateId}`);
  },

  list: async (params?: { limit?: number; offset?: number }): Promise<{ templates: CouncilTemplate[]; total: number }> => {
    const response = await api.get<{ success: boolean; data: CouncilTemplate[]; meta: { total: number } }>('/templates', { params });
    return { templates: response.data.data, total: response.data.meta?.total || 0 };
  },
};

// Health API
export const healthApi = {
  check: async (): Promise<{ status: string; providers: Record<string, boolean> }> => {
    const response = await api.get<{ success: boolean; data: { status: string; services: Record<string, string> } }>('/health');
    return { 
      status: response.data.data.status, 
      providers: {
        groq: response.data.data.services.groq === 'configured',
        google: response.data.data.services.google === 'configured',
        openai: response.data.data.services.openai === 'configured',
      }
    };
  },
};

// Export api instance as apiClient for convenience
export const apiClient = api;

export default api;
