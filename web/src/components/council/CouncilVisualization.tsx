// C.U.T.E Council Visualization - Animated Agent Network
// Created by: Mustafa Kemal Çıngıl
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { SwarmPhase } from '../../types';

export interface CouncilAgent {
  id: string;
  name: string;
  status: 'idle' | 'thinking' | 'speaking' | 'complete';
  content?: string;
}

interface CouncilVisualizationProps {
  agents: CouncilAgent[];
  activePhase: SwarmPhase | null;
  activeAgentId?: string;
  communications: Array<{ from: string; to: string; type: 'critique' | 'support' | 'question' }>;
  onAgentClick?: (agentId: string) => void;
}

const AGENT_CONFIGS: Record<string, { emoji: string; color: string; gradient: string }> = {
  architect: { emoji: '🏗️', color: '#f59e0b', gradient: 'from-amber-500 to-orange-600' },
  devils_advocate: { emoji: '😈', color: '#ef4444', gradient: 'from-red-500 to-rose-600' },
  visionary: { emoji: '🔮', color: '#8b5cf6', gradient: 'from-violet-500 to-purple-600' },
  pragmatist: { emoji: '⚖️', color: '#10b981', gradient: 'from-emerald-500 to-teal-600' },
  moderator: { emoji: '👑', color: '#eab308', gradient: 'from-yellow-500 to-amber-600' },
};

// Calculate positions in a circle
function getAgentPosition(index: number, total: number, radius: number = 140) {
  const angle = (index * 2 * Math.PI) / total - Math.PI / 2;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

export function CouncilVisualization({
  agents,
  activePhase,
  activeAgentId,
  communications,
  onAgentClick,
}: CouncilVisualizationProps) {
  const [pulseAgent, setPulseAgent] = useState<string | null>(null);
  const [activeLine, setActiveLine] = useState<{ from: string; to: string } | null>(null);

  // Animate communication lines
  useEffect(() => {
    if (communications.length > 0) {
      let index = 0;
      const interval = setInterval(() => {
        if (index < communications.length) {
          setActiveLine(communications[index]);
          index++;
        } else {
          index = 0;
        }
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [communications]);

  // Pulse active agent
  useEffect(() => {
    if (activeAgentId) {
      setPulseAgent(activeAgentId);
    }
  }, [activeAgentId]);

  const centerX = 180;
  const centerY = 180;

  return (
    <div className="relative w-full aspect-square max-w-[400px] mx-auto">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-radial from-honey-400/10 via-transparent to-transparent rounded-full" />
      
      {/* SVG for connection lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 360 360">
        <defs>
          {/* Gradient for lines */}
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.3" />
          </linearGradient>
          
          {/* Animated dash */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Connection lines between all agents */}
        {agents.map((agent, i) => {
          const pos1 = getAgentPosition(i, agents.length);
          return agents.slice(i + 1).map((otherAgent, j) => {
            const pos2 = getAgentPosition(i + j + 1, agents.length);
            const isActive = activeLine?.from === agent.id && activeLine?.to === otherAgent.id ||
                           activeLine?.from === otherAgent.id && activeLine?.to === agent.id;
            
            return (
              <motion.line
                key={`${agent.id}-${otherAgent.id}`}
                x1={centerX + pos1.x}
                y1={centerY + pos1.y}
                x2={centerX + pos2.x}
                y2={centerY + pos2.y}
                stroke={isActive ? '#f59e0b' : 'rgba(255,255,255,0.1)'}
                strokeWidth={isActive ? 3 : 1}
                strokeDasharray={isActive ? '8 4' : '4 4'}
                filter={isActive ? 'url(#glow)' : undefined}
                initial={{ pathLength: 0 }}
                animate={{ 
                  pathLength: 1,
                  strokeDashoffset: isActive ? [0, -24] : 0,
                }}
                transition={{ 
                  pathLength: { duration: 1 },
                  strokeDashoffset: { duration: 1, repeat: Infinity, ease: 'linear' }
                }}
              />
            );
          });
        })}

        {/* Active communication arrow */}
        <AnimatePresence>
          {activeLine && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {(() => {
                const fromIndex = agents.findIndex(a => a.id === activeLine.from);
                const toIndex = agents.findIndex(a => a.id === activeLine.to);
                if (fromIndex === -1 || toIndex === -1) return null;
                
                const from = getAgentPosition(fromIndex, agents.length);
                const to = getAgentPosition(toIndex, agents.length);
                
                return (
                  <motion.circle
                    r="6"
                    fill="#f59e0b"
                    filter="url(#glow)"
                    initial={{ cx: centerX + from.x, cy: centerY + from.y }}
                    animate={{ cx: centerX + to.x, cy: centerY + to.y }}
                    transition={{ duration: 1.5, ease: 'easeInOut' }}
                  />
                );
              })()}
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      {/* Center phase indicator */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full bg-gradient-to-br from-honey-400/20 to-honey-600/20 border border-honey-400/30 flex items-center justify-center"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="text-center">
          <div className="text-3xl">
            {activePhase?.includes('POLLINATION') && '🌸'}
            {activePhase?.includes('BUZZ') && '🐝'}
            {activePhase?.includes('GROUNDING') && '🌍'}
            {activePhase?.includes('ROYAL') && '👑'}
            {!activePhase && '🐝'}
          </div>
          <div className="text-[10px] text-honey-400 font-bold mt-1">
            {activePhase?.includes('POLLINATION') && 'Thinking'}
            {activePhase?.includes('BUZZ') && 'Debating'}
            {activePhase?.includes('GROUNDING') && 'Refining'}
            {activePhase?.includes('ROYAL') && 'Deciding'}
            {!activePhase && 'Ready'}
          </div>
          {/* C.U.T.E Engine text */}
          <div className="mt-1">
            <span className="text-[8px] text-white/50 font-medium tracking-wider">C.U.T.E</span>
            <span className="text-[7px] text-white/30 block -mt-0.5">Engine</span>
          </div>
        </div>
      </motion.div>

      {/* Agent nodes */}
      {agents.map((agent, index) => {
        const pos = getAgentPosition(index, agents.length);
        const config = AGENT_CONFIGS[agent.id] || AGENT_CONFIGS.architect;
        const isActive = agent.id === activeAgentId;
        const isPulsing = agent.id === pulseAgent;

        return (
          <motion.div
            key={agent.id}
            className="absolute cursor-pointer"
            style={{
              left: `calc(50% + ${pos.x}px - 32px)`,
              top: `calc(50% + ${pos.y}px - 32px)`,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.1, type: 'spring' }}
            onClick={() => onAgentClick?.(agent.id)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Pulse ring */}
            <AnimatePresence>
              {(isActive || isPulsing) && (
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: config.color }}
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </AnimatePresence>

            {/* Agent circle */}
            <motion.div
              className={`w-16 h-16 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg border-2`}
              style={{ borderColor: isActive ? config.color : 'rgba(255,255,255,0.2)' }}
              animate={isActive ? { 
                boxShadow: [`0 0 20px ${config.color}40`, `0 0 40px ${config.color}60`, `0 0 20px ${config.color}40`]
              } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <span className="text-2xl">{config.emoji}</span>
            </motion.div>

            {/* Agent name */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-xs text-white/70 font-medium">{agent.name}</span>
            </div>

            {/* Status indicator */}
            <motion.div
              className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-gray-900 ${
                agent.status === 'thinking' ? 'bg-yellow-400' :
                agent.status === 'speaking' ? 'bg-green-400' :
                agent.status === 'complete' ? 'bg-blue-400' :
                'bg-gray-500'
              }`}
              animate={agent.status === 'thinking' ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}