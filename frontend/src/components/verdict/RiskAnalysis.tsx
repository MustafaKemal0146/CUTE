// C.U.T.E RiskAnalysis Component - Mustafa Kemal Çıngıl
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui';

interface RiskItem {
  category?: string;
  description: string;
  likelihood?: string;
  impact?: string;
  mitigation?: string;
}

interface RiskAnalysisProps {
  analysis: {
    identified_risks: RiskItem[] | string[];
    mitigation_strategies?: string[];
    residual_risks?: string[];
    overall_risk_level?: string;
  };
}

type Tab = 'identified' | 'mitigation' | 'residual';

// Helper to normalize risk items to strings
function normalizeRisks(risks: RiskItem[] | string[]): string[] {
  return risks.map(risk => {
    if (typeof risk === 'string') return risk;
    return risk.description || 'Unknown risk';
  });
}

export function RiskAnalysis({ analysis }: RiskAnalysisProps) {
  const [activeTab, setActiveTab] = useState<Tab>('identified');

  const identifiedRisks = normalizeRisks(analysis.identified_risks);
  const mitigationStrategies = analysis.mitigation_strategies || [];
  const residualRisks = analysis.residual_risks || [];

  const tabs: { id: Tab; label: string; icon: string; count: number }[] = [
    { id: 'identified', label: 'Identified Risks', icon: '⚠️', count: identifiedRisks.length },
    { id: 'mitigation', label: 'Mitigation', icon: '🛡️', count: mitigationStrategies.length },
    { id: 'residual', label: 'Residual Risks', icon: '📋', count: residualRisks.length },
  ];

  const getContent = () => {
    switch (activeTab) {
      case 'identified':
        return identifiedRisks;
      case 'mitigation':
        return mitigationStrategies;
      case 'residual':
        return residualRisks;
    }
  };

  return (
    <GlassCard>
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span>📊</span>
        Risk Analysis
        {analysis.overall_risk_level && (
          <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
            analysis.overall_risk_level === 'critical' ? 'bg-red-500/20 text-red-400' :
            analysis.overall_risk_level === 'high' ? 'bg-orange-500/20 text-orange-400' :
            analysis.overall_risk_level === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
            'bg-green-500/20 text-green-400'
          }`}>
            {analysis.overall_risk_level.toUpperCase()}
          </span>
        )}
      </h3>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-honey-400/20 text-honey-400 border border-honey-400/30'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === tab.id ? 'bg-honey-400/30' : 'bg-white/10'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {getContent().length > 0 ? (
            <ul className="space-y-2">
              {getContent().map((item, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-3 p-3 bg-white/5 rounded-lg"
                >
                  <span className={`mt-0.5 ${
                    activeTab === 'identified' ? 'text-red-400' :
                    activeTab === 'mitigation' ? 'text-green-400' :
                    'text-yellow-400'
                  }`}>
                    {activeTab === 'identified' ? '•' :
                     activeTab === 'mitigation' ? '✓' : '○'}
                  </span>
                  <span className="text-white/80">{item}</span>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-white/50 text-center py-4">No items in this category</p>
          )}
        </motion.div>
      </AnimatePresence>
    </GlassCard>
  );
}
