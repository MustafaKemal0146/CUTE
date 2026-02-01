// C.U.T.E SessionView Component - Mustafa Kemal Çıngıl
import { useEffect, useState, useCallback, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard, BeeLoader } from '../ui';
import { PhaseIndicator } from './PhaseIndicator';
import { AgentPanel, AgentPanelGrid } from './AgentPanel';
import { VerdictDisplay } from '../verdict/VerdictDisplay';
import { CouncilVisualization, type CouncilAgent } from '../council/CouncilVisualization';
import { useSession } from '../../hooks/useSession';
import { useStreaming } from '../../hooks/useStreaming';
import { useSessionStore } from '../../stores/sessionStore';
import type { SwarmPhase } from '../../types';

// Lazy load 3D visualization for better performance
const Council3DVisualization = lazy(() => import('../council/Council3DVisualization'));

interface SessionViewProps {
  sessionId: string;
}

// Map backend phase names to display names
function getPhaseDisplayName(phase: SwarmPhase | null): string {
  if (!phase) return '';
  const mapping: Record<string, string> = {
    'PHASE_A_POLLINATION': 'Pollination - Initial Positions',
    'PHASE_B_BUZZ': 'Buzz - Cross-Critique',
    'PHASE_C_GROUNDING': 'Grounding - Refinement',
    'PHASE_D_ROYAL_JELLY': 'Royal Jelly - Final Synthesis',
  };
  return mapping[phase] || phase;
}

function getPhaseEmoji(phase: SwarmPhase | null): string {
  if (!phase) return '';
  const mapping: Record<string, string> = {
    'PHASE_A_POLLINATION': '🌸',
    'PHASE_B_BUZZ': '🐝',
    'PHASE_C_GROUNDING': '🌍',
    'PHASE_D_ROYAL_JELLY': '👑',
  };
  return mapping[phase] || '';
}

function getPhaseDescription(phase: SwarmPhase | null): string {
  if (!phase) return '';
  const mapping: Record<string, string> = {
    'PHASE_A_POLLINATION': 'Each agent forms their independent opinion on the problem',
    'PHASE_B_BUZZ': 'Agents challenge and critique each other\'s positions',
    'PHASE_C_GROUNDING': 'Agents refine their positions based on critiques received',
    'PHASE_D_ROYAL_JELLY': 'Moderator synthesizes all positions into final verdict',
  };
  return mapping[phase] || '';
}

// Agent history for each phase
interface PhaseAgentData {
  agent_id: string;
  agent_name: string;
  content: string;
}

export function SessionView({ sessionId }: SessionViewProps) {
  const [completedPhases, setCompletedPhases] = useState<SwarmPhase[]>([]);
  const [phaseHistory, setPhaseHistory] = useState<Map<SwarmPhase, Map<string, PhaseAgentData>>>(new Map());
  const [councilAgents, setCouncilAgents] = useState<CouncilAgent[]>([]);
  const [communications, setCommunications] = useState<Array<{ from: string; to: string; type: 'critique' | 'support' | 'question' }>>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isWaitingForNextPhase, setIsWaitingForNextPhase] = useState(false);
  const [use3DVisualization, setUse3DVisualization] = useState(true); // Default to 3D
  
  const {
    currentSession,
    activePhase,
    agentStreams,
    loadSession,
    isLoading,
    error,
  } = useSession();

  const { handleStreamEvent } = useSessionStore();

  // Initialize council agents when session loads
  useEffect(() => {
    if (currentSession) {
      const defaultAgents: CouncilAgent[] = [
        { id: 'architect', name: 'The Architect', status: 'idle' },
        { id: 'devils_advocate', name: "Devil's Advocate", status: 'idle' },
        { id: 'visionary', name: 'The Visionary', status: 'idle' },
        { id: 'pragmatist', name: 'The Pragmatist', status: 'idle' },
      ];
      setCouncilAgents(defaultAgents);
    }
  }, [currentSession]);

  // Update council agents based on streaming data
  useEffect(() => {
    if (agentStreams.size > 0) {
      setCouncilAgents(prev => {
        const updated = [...prev];
        agentStreams.forEach((stream, id) => {
          const idx = updated.findIndex(a => a.id === id);
          if (idx >= 0) {
            updated[idx] = {
              ...updated[idx],
              status: stream.isComplete ? 'complete' : 'thinking',
              content: stream.content,
            };
          }
        });
        return updated;
      });
    }
  }, [agentStreams]);

  // Generate communications for Phase B (critique phase)
  useEffect(() => {
    if (activePhase === 'PHASE_B_BUZZ') {
      // Circular critique pattern
      const critiquePairs: Array<{ from: string; to: string; type: 'critique' }> = [
        { from: 'architect', to: 'devils_advocate', type: 'critique' },
        { from: 'devils_advocate', to: 'visionary', type: 'critique' },
        { from: 'visionary', to: 'pragmatist', type: 'critique' },
        { from: 'pragmatist', to: 'architect', type: 'critique' },
      ];
      setCommunications(critiquePairs);
    } else {
      setCommunications([]);
    }
  }, [activePhase]);

  const handleAgentClick = useCallback((agentId: string) => {
    setSelectedAgentId(prev => prev === agentId ? null : agentId);
  }, []);

  const { isConnected } = useStreaming(sessionId, {
    onEvent: (event) => {
      handleStreamEvent(event);
      
      // Update council agent status on agent events
      if (event.type === 'agent:start' && event.agent_id) {
        setCouncilAgents(prev => prev.map(a => 
          a.id === event.agent_id ? { ...a, status: 'thinking' as const } : a
        ));
      }
      
      if (event.type === 'agent:complete' && event.agent_id) {
        setCouncilAgents(prev => prev.map(a => 
          a.id === event.agent_id ? { ...a, status: 'complete' as const } : a
        ));
      }
      
      // Handle phase delay countdown
      if (event.type === 'phase:delay' && event.delay_ms) {
        setIsWaitingForNextPhase(true);
        const totalSeconds = Math.ceil(event.delay_ms / 1000);
        setCountdown(totalSeconds);
        
        // Start countdown timer
        const interval = setInterval(() => {
          setCountdown(prev => {
            if (prev === null || prev <= 1) {
              clearInterval(interval);
              setIsWaitingForNextPhase(false);
              return null;
            }
            return prev - 1;
          });
        }, 1000);
      }
      
      // Track phase completion and save agent outputs
      if (event.type === 'phase:complete' && event.phase) {
        setCompletedPhases((prev) => {
          if (!prev.includes(event.phase!)) {
            return [...prev, event.phase!];
          }
          return prev;
        });
        
        // Save current agent streams to history before clearing
        const currentStreams = useSessionStore.getState().agentStreams;
        if (currentStreams.size > 0 && event.phase) {
          setPhaseHistory(prev => {
            const newHistory = new Map(prev);
            const phaseAgents = new Map<string, PhaseAgentData>();
            currentStreams.forEach((stream, id) => {
              phaseAgents.set(id, {
                agent_id: stream.agent_id,
                agent_name: stream.agent_name,
                content: stream.content,
              });
            });
            newHistory.set(event.phase!, phaseAgents);
            return newHistory;
          });
        }
        
        // Reset agent statuses for next phase
        setCouncilAgents(prev => prev.map(a => ({ ...a, status: 'idle' as const })));
      }
      
      // Reset on new phase
      if (event.type === 'phase:start') {
        setCountdown(null);
        setIsWaitingForNextPhase(false);
        setCouncilAgents(prev => prev.map(a => ({ ...a, status: 'idle' as const })));
      }
    },
  });

  useEffect(() => {
    loadSession(sessionId);
  }, [sessionId, loadSession]);

  if (isLoading && !currentSession) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <BeeLoader label="Loading session..." />
      </div>
    );
  }

  if (error) {
    return (
      <GlassCard className="text-center">
        <div className="text-red-400 text-lg mb-2">⚠️ Error</div>
        <p className="text-white/70">{error}</p>
      </GlassCard>
    );
  }

  if (!currentSession) {
    return (
      <GlassCard className="text-center">
        <p className="text-white/70">Session not found</p>
      </GlassCard>
    );
  }

  const isComplete = currentSession.status === 'completed';
  const isFailed = currentSession.status === 'failed';
  const activeAgentId = Array.from(agentStreams.entries()).find(([_, s]) => !s.isComplete)?.[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {currentSession.template_name}
            </h2>
            <p className="text-sm text-white/50">Session: {sessionId.slice(0, 8)}...</p>
          </div>
          
          <div className="flex items-center gap-2">
            {isConnected && !isComplete && (
              <span className="flex items-center gap-1 text-green-400 text-sm">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Live
              </span>
            )}
            <span className={`px-3 py-1 rounded-full text-sm ${
              isComplete ? 'bg-green-500/20 text-green-400' :
              isFailed ? 'bg-red-500/20 text-red-400' :
              'bg-honey-400/20 text-honey-400'
            }`}>
              {currentSession.status}
            </span>
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-xl">
          <p className="text-sm text-white/70">
            {currentSession.problem_statement}
          </p>
        </div>
      </GlassCard>

      {/* Phase Progress */}
      <PhaseIndicator
        currentPhase={activePhase}
        completedPhases={completedPhases}
      />

      {/* Council Visualization - Show during active session */}
      {!isComplete && !isFailed && currentSession.status === 'running' && (
        <GlassCard className="overflow-hidden">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🐝</span>
            <h3 className="text-lg font-semibold text-white">AI Council</h3>
            
            {/* 3D/2D Toggle */}
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => setUse3DVisualization(false)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  !use3DVisualization 
                    ? 'bg-honey-400 text-black' 
                    : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                2D
              </button>
              <button
                onClick={() => setUse3DVisualization(true)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  use3DVisualization 
                    ? 'bg-honey-400 text-black' 
                    : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                3D ✨
              </button>
            </div>
            
            {activePhase && (
              <span className="ml-auto text-sm text-honey-400 bg-honey-400/10 px-3 py-1 rounded-full">
                {getPhaseEmoji(activePhase)} {getPhaseDisplayName(activePhase)}
              </span>
            )}
          </div>
          
          {use3DVisualization ? (
            <Suspense fallback={
              <div className="h-[500px] flex items-center justify-center">
                <BeeLoader label="3D sahne yükleniyor..." />
              </div>
            }>
              <Council3DVisualization
                agents={councilAgents}
                activePhase={activePhase}
                activeAgentId={activeAgentId}
                communications={communications}
                onAgentClick={handleAgentClick}
              />
            </Suspense>
          ) : (
            <CouncilVisualization
              agents={councilAgents}
              activePhase={activePhase}
              activeAgentId={activeAgentId}
              communications={communications}
              onAgentClick={handleAgentClick}
            />
          )}
        </GlassCard>
      )}

      {/* Active Phase Content */}
      <AnimatePresence mode="wait">
        {activePhase && !isComplete && (
          <motion.div
            key={activePhase}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <GlassCard className="mb-4 border-honey-400/30">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{getPhaseEmoji(activePhase)}</span>
                <div>
                  <h3 className="text-lg font-semibold text-honey-400">
                    {getPhaseDisplayName(activePhase)}
                  </h3>
                  <p className="text-sm text-white/50">{getPhaseDescription(activePhase)}</p>
                </div>
              </div>
            </GlassCard>

            {agentStreams.size > 0 ? (
              <AgentPanelGrid>
                {Array.from(agentStreams.values()).map((stream) => (
                  <AgentPanel
                    key={stream.agent_id}
                    agentId={stream.agent_id}
                    agentName={stream.agent_name}
                    provider="groq"
                    content={stream.content}
                    isComplete={stream.isComplete}
                    isActive={!stream.isComplete}
                    phase={activePhase}
                    isSelected={selectedAgentId === stream.agent_id}
                  />
                ))}
              </AgentPanelGrid>
            ) : (
              <GlassCard className="text-center py-8">
                <motion.div
                  className="text-4xl mb-4"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  🐝
                </motion.div>
                <p className="text-white/70">Agents are thinking...</p>
                <p className="text-white/50 text-sm mt-2">Waiting for responses from AI council</p>
              </GlassCard>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Countdown Timer - Shows between phases */}
      {isWaitingForNextPhase && countdown !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-8 right-8 z-50"
        >
          <GlassCard className="border-honey-400/50 bg-black/80">
            <div className="flex items-center gap-4 px-4 py-3">
              <motion.div
                className="text-3xl"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                ⏳
              </motion.div>
              <div>
                <p className="text-sm text-white/70">Sonraki faz için bekleniyor</p>
                <p className="text-2xl font-bold text-honey-400">{countdown}s</p>
              </div>
              <div className="w-16 h-16 relative">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="4"
                  />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={176}
                    animate={{ strokeDashoffset: 176 - (176 * (countdown / 30)) }}
                    transition={{ duration: 1, ease: 'linear' }}
                  />
                </svg>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Completed Phases History */}
      {completedPhases.length > 0 && !isComplete && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-white/70">Completed Phases</h3>
          {completedPhases.map((phase) => {
            const phaseAgents = phaseHistory.get(phase);
            if (!phaseAgents || phaseAgents.size === 0) return null;
            
            return (
              <motion.div
                key={phase}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="opacity-70"
              >
                <GlassCard className="border-green-500/20">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{getPhaseEmoji(phase)}</span>
                    <span className="text-white/70 font-medium">{getPhaseDisplayName(phase)}</span>
                    <span className="text-green-400 text-sm">✓ Complete</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Array.from(phaseAgents.values()).map((agent) => (
                      <div key={agent.agent_id} className="p-3 bg-white/5 rounded-lg">
                        <div className="text-sm font-medium text-honey-400 mb-1">{agent.agent_name}</div>
                        <p className="text-xs text-white/60 line-clamp-3">{agent.content.substring(0, 200)}...</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Show running state when no active phase yet */}
      {!activePhase && !isComplete && !isFailed && currentSession.status === 'running' && (
        <GlassCard className="text-center py-8">
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            🐝
          </motion.div>
          <p className="text-white/70">Council session starting...</p>
          <p className="text-white/50 text-sm mt-2">Initializing AI agents</p>
        </GlassCard>
      )}

      {/* Report Generation Screen - Shows when all phases complete but verdict not yet ready */}
      {completedPhases.length === 4 && !isComplete && !isFailed && !currentSession.final_verdict && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard className="border-honey-400/30 overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-br from-honey-400/5 via-purple-500/5 to-blue-500/5" />
            
            <div className="relative text-center py-12">
              {/* Animated icons */}
              <div className="flex justify-center items-center gap-4 mb-8">
                <motion.span
                  className="text-4xl"
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 10, 0]
                  }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                >
                  📊
                </motion.span>
                <motion.span
                  className="text-5xl"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  🐝
                </motion.span>
                <motion.span
                  className="text-4xl"
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, -10, 0]
                  }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                >
                  📝
                </motion.span>
              </div>

              {/* Main title */}
              <motion.h3
                className="text-2xl font-bold text-honey-400 mb-2"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                🎯 Nihai Rapor Oluşturuluyor
              </motion.h3>

              {/* Subtitle */}
              <p className="text-white/70 mb-6">
                Tüm fazlar başarıyla tamamlandı!
              </p>

              {/* Progress steps */}
              <div className="max-w-md mx-auto space-y-3 text-left mb-8">
                <motion.div
                  className="flex items-center gap-3 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    ⚙️
                  </motion.span>
                  <span className="text-white/60">Agent görüşleri analiz ediliyor...</span>
                </motion.div>
                
                <motion.div
                  className="flex items-center gap-3 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    🔍
                  </motion.span>
                  <span className="text-white/60">Kritik noktalar değerlendiriliyor...</span>
                </motion.div>
                
                <motion.div
                  className="flex items-center gap-3 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <motion.span
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    📈
                  </motion.span>
                  <span className="text-white/60">Risk analizi yapılıyor...</span>
                </motion.div>
                
                <motion.div
                  className="flex items-center gap-3 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <motion.span
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    ✨
                  </motion.span>
                  <span className="text-white/60">Nihai karar sentezleniyor...</span>
                </motion.div>
              </div>

              {/* Loading bar */}
              <div className="max-w-xs mx-auto">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-honey-400 via-purple-500 to-honey-400"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    style={{ width: '50%' }}
                  />
                </div>
              </div>

              {/* Fun message */}
              <motion.p
                className="text-xs text-white/40 mt-6 italic"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                "Arılar bal yaparken sabırlı olmalı..." 🍯
              </motion.p>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Final Verdict */}
      {isComplete && currentSession.final_verdict && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <VerdictDisplay verdict={currentSession.final_verdict} phaseHistory={phaseHistory} />
        </motion.div>
      )}

      {/* Error State */}
      {isFailed && (
        <GlassCard className="border-red-500/30">
          <div className="flex items-center gap-3 text-red-400">
            <span className="text-2xl">⚠️</span>
            <div>
              <h4 className="font-medium">Session Failed</h4>
              <p className="text-sm text-red-400/70">{currentSession.error}</p>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
