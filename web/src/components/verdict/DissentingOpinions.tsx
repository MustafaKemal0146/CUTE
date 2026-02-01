// C.U.T.E DissentingOpinions Component - Mustafa Kemal Çıngıl
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui';

interface DissentingOpinion {
  agent_id: string;
  agent_name?: string;
  position: string;
  supporting_arguments?: string[];
}

interface DissentingOpinionsProps {
  opinions: DissentingOpinion[];
}

export function DissentingOpinions({ opinions }: DissentingOpinionsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <GlassCard>
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span>🗣️</span>
        Dissenting Opinions
        <span className="text-sm font-normal text-white/50">({opinions.length})</span>
      </h3>

      <div className="space-y-3">
        {opinions.map((opinion) => {
          const isExpanded = expandedId === opinion.agent_id;
          const agentName = opinion.agent_name || opinion.agent_id;
          const supportingArgs = opinion.supporting_arguments || [];
          
          return (
            <motion.div
              key={opinion.agent_id}
              layout
              className="bg-white/5 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : opinion.agent_id)}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                    ⚡
                  </div>
                  <div>
                    <h4 className="font-medium text-white">{agentName}</h4>
                    <p className="text-sm text-white/50 line-clamp-1">{opinion.position}</p>
                  </div>
                </div>
                
                <motion.span
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  className="text-white/50"
                >
                  ▼
                </motion.span>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-4 pb-4 border-t border-white/10 pt-4">
                      <p className="text-white/80 mb-4">{opinion.position}</p>
                      
                      {supportingArgs.length > 0 && (
                        <div>
                          <h5 className="text-sm font-medium text-white/50 mb-2">
                            Supporting Arguments
                          </h5>
                          <ul className="space-y-2">
                            {supportingArgs.map((arg, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-2 text-sm text-white/70"
                              >
                                <span className="text-red-400 mt-1">→</span>
                                <span>{arg}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
