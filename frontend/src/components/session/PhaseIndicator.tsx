// C.U.T.E PhaseIndicator Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import type { SwarmPhase } from '../../types';

interface PhaseIndicatorProps {
  currentPhase: SwarmPhase | null;
  completedPhases: SwarmPhase[];
}

const phases: { id: SwarmPhase; backendId: SwarmPhase; name: string; icon: string; description: string }[] = [
  { id: 'pollination', backendId: 'PHASE_A_POLLINATION', name: 'Pollination', icon: '🌸', description: 'Initial positions' },
  { id: 'buzz', backendId: 'PHASE_B_BUZZ', name: 'Buzz', icon: '🐝', description: 'Cross-critique' },
  { id: 'grounding', backendId: 'PHASE_C_GROUNDING', name: 'Grounding', icon: '🌍', description: 'Fact verification' },
  { id: 'royal_jelly', backendId: 'PHASE_D_ROYAL_JELLY', name: 'Royal Jelly', icon: '👑', description: 'Final synthesis' },
];

export function PhaseIndicator({ currentPhase, completedPhases }: PhaseIndicatorProps) {
  const getPhaseStatus = (phase: typeof phases[0]) => {
    // Check both frontend and backend phase IDs
    if (completedPhases.includes(phase.id) || completedPhases.includes(phase.backendId)) return 'completed';
    if (currentPhase === phase.id || currentPhase === phase.backendId) return 'active';
    return 'pending';
  };

  return (
    <div className="flex items-center justify-between w-full max-w-3xl mx-auto">
      {phases.map((phase, index) => {
        const status = getPhaseStatus(phase);
        
        return (
          <div key={phase.id} className="flex items-center">
            <motion.div
              className="flex flex-col items-center"
              animate={{
                scale: status === 'active' ? 1.1 : 1,
              }}
            >
              <motion.div
                className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${
                  status === 'completed'
                    ? 'bg-green-500/20 border-2 border-green-500'
                    : status === 'active'
                    ? 'bg-honey-400/20 border-2 border-honey-400 animate-pulse-glow'
                    : 'bg-white/5 border-2 border-white/20'
                }`}
                animate={status === 'active' ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {status === 'completed' ? '✓' : phase.icon}
              </motion.div>
              
              <span className={`mt-2 text-sm font-medium ${
                status === 'active' ? 'text-honey-400' : 
                status === 'completed' ? 'text-green-400' : 'text-white/50'
              }`}>
                {phase.name}
              </span>
              
              <span className="text-xs text-white/30">{phase.description}</span>
            </motion.div>

            {index < phases.length - 1 && (
              <div className="flex-1 mx-4">
                <motion.div
                  className={`h-0.5 ${
                    completedPhases.includes(phase.id) || completedPhases.includes(phase.backendId) ? 'bg-green-500' : 'bg-white/10'
                  }`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: completedPhases.includes(phase.id) || completedPhases.includes(phase.backendId) ? 1 : 0 }}
                  transition={{ duration: 0.5 }}
                  style={{ transformOrigin: 'left' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
