// C.U.T.E AgentPanel Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { GlassCard } from '../ui';
import { StreamingText } from './StreamingText';
import type { Provider, SwarmPhase } from '../../types';

interface AgentPanelProps {
  agentId: string;
  agentName: string;
  provider: Provider;
  content: string;
  isComplete: boolean;
  isActive: boolean;
  phase?: SwarmPhase | null;
  isSelected?: boolean;
}

const providerConfig: Record<Provider, { icon: string; color: string; label: string }> = {
  groq: { icon: '⚡', color: 'text-orange-400', label: 'Groq' },
  google: { icon: '🔍', color: 'text-blue-400', label: 'Google' },
  openai: { icon: '🧠', color: 'text-green-400', label: 'OpenAI' },
  openrouter: { icon: '🌐', color: 'text-purple-400', label: 'OpenRouter' },
};

const agentEmojis: Record<string, string> = {
  'architect': '🏗️',
  'devils_advocate': '😈',
  'visionary': '🔮',
  'pragmatist': '⚖️',
  'moderator': '👑',
};

function getAgentEmoji(agentId: string): string {
  return agentEmojis[agentId] || '🤖';
}

function getPhaseAction(phase: SwarmPhase | null | undefined): string {
  if (!phase) return 'Thinking';
  const actions: Record<string, string> = {
    'PHASE_A_POLLINATION': 'Forming opinion',
    'PHASE_B_BUZZ': 'Critiquing',
    'PHASE_C_GROUNDING': 'Refining position',
    'PHASE_D_ROYAL_JELLY': 'Synthesizing',
  };
  return actions[phase] || 'Thinking';
}

export function AgentPanel({ agentId, agentName, provider, content, isComplete, isActive, phase, isSelected }: AgentPanelProps) {
  const config = providerConfig[provider] || providerConfig.groq;
  const emoji = getAgentEmoji(agentId);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <GlassCard
        variant={isActive ? 'glow' : 'default'}
        className={`transition-all duration-300 h-full ${isActive ? 'ring-2 ring-honey-400/50' : ''} ${isSelected ? 'ring-2 ring-blue-400/50 scale-[1.02]' : ''}`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-honey-400/20 to-honey-600/20 flex items-center justify-center text-2xl">
              {emoji}
            </div>
            <div>
              <h4 className="font-medium text-white">{agentName}</h4>
              <span className={`text-xs ${config.color}`}>{config.icon} {config.label}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isActive && !isComplete && (
              <motion.div
                className="flex items-center gap-1 text-honey-400 text-sm bg-honey-400/10 px-2 py-1 rounded-full"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <span>{getPhaseAction(phase)}</span>
                <motion.span
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  🐝
                </motion.span>
              </motion.div>
            )}
            {isComplete && (
              <span className="text-green-400 text-sm bg-green-400/10 px-2 py-1 rounded-full">✓ Done</span>
            )}
          </div>
        </div>

        <div className="min-h-[120px] max-h-[400px] overflow-y-auto">
          {content ? (
            <StreamingText content={content} isComplete={isComplete} />
          ) : isActive ? (
            <div className="flex flex-col items-center justify-center py-8">
              <motion.div
                className="text-3xl mb-2"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                🐝
              </motion.div>
              <p className="text-white/50 text-sm">{getPhaseAction(phase)}...</p>
            </div>
          ) : (
            <p className="text-white/30 text-sm italic">Waiting for turn...</p>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}

export function AgentPanelGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {children}
    </div>
  );
}
