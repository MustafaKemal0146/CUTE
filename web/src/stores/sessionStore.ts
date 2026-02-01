// C.U.T.E Session Store - Mustafa Kemal Çıngıl
import { create } from 'zustand';
import type { Session, SwarmPhase, SessionArtifact, FinalVerdict, StreamEvent } from '../types';

interface AgentStream {
  agent_id: string;
  agent_name: string;
  content: string;
  isComplete: boolean;
}

interface SessionState {
  currentSession: Session | null;
  sessions: Session[];
  isLoading: boolean;
  error: string | null;
  activePhase: SwarmPhase | null;
  agentStreams: Map<string, AgentStream>;
  
  setCurrentSession: (session: Session | null) => void;
  setSessions: (sessions: Session[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setActivePhase: (phase: SwarmPhase | null) => void;
  
  handleStreamEvent: (event: StreamEvent) => void;
  updateAgentStream: (agentId: string, content: string, isComplete?: boolean) => void;
  clearAgentStreams: () => void;
  addArtifact: (artifact: SessionArtifact) => void;
  setFinalVerdict: (verdict: FinalVerdict) => void;
  reset: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  currentSession: null,
  sessions: [],
  isLoading: false,
  error: null,
  activePhase: null,
  agentStreams: new Map(),

  setCurrentSession: (session) => set({ currentSession: session }),
  setSessions: (sessions) => set({ sessions }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setActivePhase: (activePhase) => set({ activePhase }),

  handleStreamEvent: (event) => {
    const state = get();
    
    console.log('🐝 Stream Event:', event.type, event);
    
    switch (event.type) {
      case 'phase:start':
        console.log('🌸 Phase started:', event.phase);
        set({ activePhase: event.phase || null });
        get().clearAgentStreams();
        break;
        
      case 'phase:complete':
        console.log('✅ Phase complete:', event.phase);
        break;
        
      case 'agent:start':
        console.log('🤖 Agent started:', event.agent_id, event.agent_name);
        if (event.agent_id && event.agent_name) {
          const streams = new Map(state.agentStreams);
          streams.set(event.agent_id, {
            agent_id: event.agent_id,
            agent_name: event.agent_name,
            content: '',
            isComplete: false,
          });
          set({ agentStreams: streams });
        }
        break;
        
      case 'agent:stream':
        console.log('📝 Agent stream:', event.agent_id, event.content?.substring(0, 50));
        if (event.agent_id && event.content) {
          const streams = new Map(state.agentStreams);
          const existing = streams.get(event.agent_id);
          if (existing) {
            streams.set(event.agent_id, {
              ...existing,
              content: existing.content + event.content,
            });
          } else {
            // Create new stream if doesn't exist
            streams.set(event.agent_id, {
              agent_id: event.agent_id,
              agent_name: event.agent_id,
              content: event.content,
              isComplete: false,
            });
          }
          set({ agentStreams: streams });
        }
        break;
        
      case 'agent:complete':
        console.log('✅ Agent complete:', event.agent_id);
        if (event.agent_id) {
          const streams = new Map(state.agentStreams);
          const existing = streams.get(event.agent_id);
          
          // Get content from artifact if available
          let content = existing?.content || '';
          if (event.artifact) {
            // Backend sends artifact directly (InitialPosition, Critique, etc.)
            const artifact = event.artifact as Record<string, unknown>;
            if (artifact.content) {
              content = artifact.content as string;
            } else if (artifact.updated_content) {
              content = artifact.updated_content as string;
            }
          }
          
          streams.set(event.agent_id, {
            agent_id: event.agent_id,
            agent_name: existing?.agent_name || event.agent_id,
            content: content,
            isComplete: true,
          });
          set({ agentStreams: streams });
        }
        break;
        
      case 'session:complete':
        console.log('🎉 Session complete! Full event:', JSON.stringify(event, null, 2));
        console.log('📊 Event keys:', Object.keys(event));
        console.log('📊 Verdict received?', !!event.verdict);
        console.log('📊 Verdict value:', event.verdict);
        
        // Set verdict if present
        if (event.verdict) {
          console.log('✅ Setting verdict from event');
          get().setFinalVerdict(event.verdict);
        } else {
          console.error('⚠️ NO VERDICT IN EVENT!');
          console.error('⚠️ Event data:', event);
        }
        
        set({ 
          activePhase: null,
          currentSession: state.currentSession ? {
            ...state.currentSession,
            status: 'completed',
            // Ensure verdict is preserved if already set
            final_verdict: state.currentSession.final_verdict || event.verdict || null,
          } : null,
        });
        break;
        
      case 'session:error':
        console.error('❌ Session error:', event.error);
        set({ 
          error: event.error || 'Unknown error',
          currentSession: state.currentSession ? {
            ...state.currentSession,
            status: 'failed',
            error: event.error,
          } : null,
        });
        break;
    }
  },

  updateAgentStream: (agentId, content, isComplete = false) => {
    const streams = new Map(get().agentStreams);
    const existing = streams.get(agentId);
    if (existing) {
      streams.set(agentId, {
        ...existing,
        content: content || existing.content,
        isComplete,
      });
      set({ agentStreams: streams });
    }
  },

  clearAgentStreams: () => set({ agentStreams: new Map() }),

  addArtifact: (artifact) => {
    const session = get().currentSession;
    if (session) {
      set({
        currentSession: {
          ...session,
          artifacts: [...session.artifacts, artifact],
        },
      });
    }
  },

  setFinalVerdict: (verdict) => {
    const session = get().currentSession;
    if (session) {
      set({
        currentSession: {
          ...session,
          final_verdict: verdict,
        },
      });
    }
  },

  reset: () => set({
    currentSession: null,
    isLoading: false,
    error: null,
    activePhase: null,
    agentStreams: new Map(),
  }),
}));
