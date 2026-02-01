// C.U.T.E VerdictDisplay Component - Mustafa Kemal Çıngıl
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard, CircularConfidence } from '../ui';
import { DissentingOpinions } from './DissentingOpinions';
import type { FinalVerdict, SwarmPhase } from '../../types';

interface PhaseAgentData {
  agent_id: string;
  agent_name: string;
  content: string;
}

interface VerdictDisplayProps {
  verdict: FinalVerdict;
  phaseHistory?: Map<SwarmPhase, Map<string, PhaseAgentData>>;
}

type TabId = 'summary' | 'opinions' | 'consensus' | 'risks' | 'actions';

const TABS: { id: TabId; label: string; emoji: string }[] = [
  { id: 'summary', label: 'Executive Summary', emoji: '📋' },
  { id: 'opinions', label: 'Individual Opinions', emoji: '💭' },
  { id: 'consensus', label: 'Consensus Points', emoji: '🤝' },
  { id: 'risks', label: 'Risk Analysis', emoji: '⚠️' },
  { id: 'actions', label: 'Action Plan', emoji: '🎯' },
];

const AGENT_EMOJIS: Record<string, string> = {
  architect: '🏗️',
  devils_advocate: '😈',
  visionary: '🔮',
  pragmatist: '⚖️',
  moderator: '👑',
};

export function VerdictDisplay({ verdict, phaseHistory }: VerdictDisplayProps) {
  const [activeTab, setActiveTab] = useState<TabId>('summary');

  // Extract individual opinions from phase history
  const getIndividualOpinions = () => {
    const opinions: Array<{ agent_id: string; agent_name: string; initial: string; refined: string }> = [];
    
    const initialPhase = phaseHistory?.get('PHASE_A_POLLINATION');
    const refinedPhase = phaseHistory?.get('PHASE_C_GROUNDING');
    
    if (initialPhase) {
      initialPhase.forEach((data, agentId) => {
        const refined = refinedPhase?.get(agentId);
        opinions.push({
          agent_id: agentId,
          agent_name: data.agent_name,
          initial: data.content,
          refined: refined?.content || '',
        });
      });
    }
    
    return opinions;
  };

  // Extract consensus points from verdict
  const getConsensusPoints = () => {
    // Parse from synthesis_reasoning or decision
    const text = verdict.synthesis_reasoning || verdict.decision;
    const points: string[] = [];
    
    // Look for numbered points or bullet points
    const lines = text.split('\n');
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.match(/^[\d\-\*•]\s*/) || trimmed.toLowerCase().includes('consensus') || trimmed.toLowerCase().includes('agree')) {
        points.push(trimmed.replace(/^[\d\-\*•\.]\s*/, ''));
      }
    });
    
    // If no specific points found, extract key sentences
    if (points.length === 0) {
      const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
      return sentences.slice(0, 5).map(s => s.trim());
    }
    
    return points.slice(0, 8);
  };

  const opinions = getIndividualOpinions();
  const consensusPoints = getConsensusPoints();

  return (
    <div className="space-y-6">
      {/* Main Verdict Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <GlassCard className="relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-honey-400/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl">👑</span>
              <h2 className="text-2xl font-bold text-white">Council Verdict</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Decision */}
              <div className="lg:col-span-2">
                <label className="text-sm text-white/50 mb-2 block">Decision</label>
                <p className="text-lg text-white leading-relaxed">{verdict.decision}</p>
              </div>

              {/* Confidence */}
              <div className="flex flex-col items-center justify-center">
                <CircularConfidence score={verdict.confidence_score} size={120} />
                <span className="mt-2 text-sm text-white/50">
                  {verdict.confidence_level.replace('_', ' ')} confidence
                </span>
                {verdict.requires_human_review && (
                  <motion.span
                    className="mt-2 px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    ⚠️ Human Review Recommended
                  </motion.span>
                )}
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Tabbed Detail View */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard>
          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-white/10 pb-4">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-honey-400/20 text-honey-400 border border-honey-400/30'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="mr-2">{tab.emoji}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'summary' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <span>📋</span> Executive Summary
                  </h3>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-white/80 leading-relaxed whitespace-pre-wrap">
                      {verdict.synthesis_reasoning || verdict.decision}
                    </p>
                  </div>
                  
                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    <div className="p-4 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-honey-400">{verdict.confidence_score}%</div>
                      <div className="text-xs text-white/50">Confidence Score</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-blue-400">{opinions.length}</div>
                      <div className="text-xs text-white/50">Agents</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-green-400">{consensusPoints.length}</div>
                      <div className="text-xs text-white/50">Consensus Points</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-orange-400">{verdict.action_items.length}</div>
                      <div className="text-xs text-white/50">Action Items</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'opinions' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <span>💭</span> Individual Agent Opinions
                  </h3>
                  
                  {opinions.length > 0 ? (
                    <div className="space-y-4">
                      {opinions.map((opinion) => (
                        <div key={opinion.agent_id} className="p-4 bg-white/5 rounded-xl">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">{AGENT_EMOJIS[opinion.agent_id] || '🤖'}</span>
                            <div>
                              <h4 className="font-medium text-white">{opinion.agent_name}</h4>
                              <span className="text-xs text-white/50">Council Member</span>
                            </div>
                          </div>
                          
                          {/* Initial Position */}
                          <div className="mb-3">
                            <div className="text-xs text-honey-400 mb-1">🌸 Initial Position</div>
                            <p className="text-sm text-white/70 line-clamp-4">{opinion.initial.substring(0, 500)}...</p>
                          </div>
                          
                          {/* Refined Position */}
                          {opinion.refined && (
                            <div>
                              <div className="text-xs text-green-400 mb-1">🌍 Refined Position</div>
                              <p className="text-sm text-white/70 line-clamp-4">{opinion.refined.substring(0, 500)}...</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/50 text-center py-8">No individual opinions recorded</p>
                  )}
                </div>
              )}

              {activeTab === 'consensus' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <span>🤝</span> Consensus Points
                  </h3>
                  
                  {consensusPoints.length > 0 ? (
                    <div className="space-y-3">
                      {consensusPoints.map((point, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-start gap-3 p-3 bg-white/5 rounded-lg"
                        >
                          <span className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-sm flex-shrink-0">
                            {index + 1}
                          </span>
                          <p className="text-white/80 text-sm">{point}</p>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/50 text-center py-8">Consensus points will be extracted from the deliberation</p>
                  )}
                </div>
              )}

              {activeTab === 'risks' && (
                <div className="space-y-6">
                  {/* Header with overall risk level */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <span>⚠️</span> Risk Analysis
                    </h3>
                    {verdict.risk_analysis.overall_risk_level && (
                      <div className={`px-4 py-2 rounded-xl flex items-center gap-2 ${
                        verdict.risk_analysis.overall_risk_level === 'critical' ? 'bg-purple-500/20 border border-purple-500/30' :
                        verdict.risk_analysis.overall_risk_level === 'high' ? 'bg-red-500/20 border border-red-500/30' :
                        verdict.risk_analysis.overall_risk_level === 'medium' ? 'bg-yellow-500/20 border border-yellow-500/30' :
                        'bg-green-500/20 border border-green-500/30'
                      }`}>
                        <span className="text-lg">
                          {verdict.risk_analysis.overall_risk_level === 'critical' ? '🟣' :
                           verdict.risk_analysis.overall_risk_level === 'high' ? '🔴' :
                           verdict.risk_analysis.overall_risk_level === 'medium' ? '🟡' : '🟢'}
                        </span>
                        <span className={`font-medium ${
                          verdict.risk_analysis.overall_risk_level === 'critical' ? 'text-purple-400' :
                          verdict.risk_analysis.overall_risk_level === 'high' ? 'text-red-400' :
                          verdict.risk_analysis.overall_risk_level === 'medium' ? 'text-yellow-400' :
                          'text-green-400'
                        }`}>
                          Overall Risk: {verdict.risk_analysis.overall_risk_level.toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Risk Summary Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {(['critical', 'high', 'medium', 'low'] as const).map((level) => {
                      const count = verdict.risk_analysis.identified_risks.filter(r => {
                        if (typeof r === 'string') return false;
                        return r.impact === level || r.likelihood === level;
                      }).length;
                      const colors = {
                        critical: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
                        high: 'bg-red-500/10 border-red-500/30 text-red-400',
                        medium: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
                        low: 'bg-green-500/10 border-green-500/30 text-green-400',
                      };
                      const emojis = { critical: '🟣', high: '🔴', medium: '🟡', low: '🟢' };
                      const labels = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' };
                      
                      return (
                        <div key={level} className={`p-3 rounded-xl border ${colors[level]} text-center`}>
                          <div className="text-2xl mb-1">{emojis[level]}</div>
                          <div className="text-xl font-bold">{count}</div>
                          <div className="text-xs opacity-70">{labels[level]} Impact</div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Detailed Risk Cards */}
                  <div className="space-y-4">
                    {verdict.risk_analysis.identified_risks.map((risk, index) => {
                      const isStructured = typeof risk !== 'string';
                      const riskData = isStructured ? risk : { description: risk, category: 'operational', likelihood: 'medium', impact: 'medium', mitigation: '' };
                      
                      const impactColors = {
                        critical: 'border-l-purple-500 bg-purple-500/5',
                        high: 'border-l-red-500 bg-red-500/5',
                        medium: 'border-l-yellow-500 bg-yellow-500/5',
                        low: 'border-l-green-500 bg-green-500/5',
                      };
                      
                      const categoryEmojis: Record<string, string> = {
                        financial: '💰',
                        technical: '⚙️',
                        legal: '⚖️',
                        reputational: '🏢',
                        security: '🔒',
                        market: '📊',
                        resource: '👥',
                        timeline: '⏰',
                        operational: '🔧',
                      };
                      
                      const categoryLabels: Record<string, string> = {
                        financial: 'Financial',
                        technical: 'Technical',
                        legal: 'Legal',
                        reputational: 'Reputational',
                        security: 'Security',
                        market: 'Market',
                        resource: 'Resource',
                        timeline: 'Timeline',
                        operational: 'Operational',
                      };
                      
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`p-4 rounded-xl border-l-4 ${impactColors[riskData.impact as keyof typeof impactColors] || impactColors.medium} bg-white/5`}
                        >
                          {/* Risk Header */}
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{categoryEmojis[riskData.category || 'operational'] || '⚠️'}</span>
                              <span className="text-sm px-2 py-0.5 rounded bg-white/10 text-white/70">
                                {categoryLabels[riskData.category || 'operational'] || riskData.category}
                              </span>
                            </div>
                            <div className="flex gap-2">
                              {riskData.likelihood && (
                                <span className={`text-xs px-2 py-1 rounded ${
                                  riskData.likelihood === 'high' ? 'bg-red-500/20 text-red-400' :
                                  riskData.likelihood === 'low' ? 'bg-green-500/20 text-green-400' :
                                  'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                  Likelihood: {riskData.likelihood.charAt(0).toUpperCase() + riskData.likelihood.slice(1)}
                                </span>
                              )}
                              {riskData.impact && (
                                <span className={`text-xs px-2 py-1 rounded ${
                                  riskData.impact === 'critical' ? 'bg-purple-500/20 text-purple-400' :
                                  riskData.impact === 'high' ? 'bg-red-500/20 text-red-400' :
                                  riskData.impact === 'low' ? 'bg-green-500/20 text-green-400' :
                                  'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                  Impact: {riskData.impact.charAt(0).toUpperCase() + riskData.impact.slice(1)}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Risk Description */}
                          <p className="text-white/90 mb-3">{riskData.description}</p>
                          
                          {/* Mitigation */}
                          {riskData.mitigation && (
                            <div className="mt-3 pt-3 border-t border-white/10">
                              <div className="flex items-start gap-2">
                                <span className="text-green-400">🛡️</span>
                                <div>
                                  <span className="text-xs text-green-400 font-medium">Mitigation Strategy:</span>
                                  <p className="text-sm text-white/70 mt-1">{riskData.mitigation}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                  
                  {/* Additional Mitigation Strategies */}
                  {verdict.risk_analysis.mitigation_strategies && verdict.risk_analysis.mitigation_strategies.length > 0 && (
                    <div className="mt-6 p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                      <h4 className="text-sm font-medium text-green-400 mb-3 flex items-center gap-2">
                        <span>🛡️</span> General Mitigation Strategies
                      </h4>
                      <div className="space-y-2">
                        {verdict.risk_analysis.mitigation_strategies.map((strategy, index) => (
                          <motion.div 
                            key={index} 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-start gap-2 text-sm text-white/80"
                          >
                            <span className="text-green-400 mt-0.5">✓</span>
                            <span>{strategy}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'actions' && (
                <div className="space-y-6">
                  {/* Header with count */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <span>🎯</span> Action Plan
                    </h3>
                    <span className="text-sm text-white/50 bg-white/5 px-3 py-1 rounded-full">
                      {verdict.action_items.length} items
                    </span>
                  </div>

                  {/* Priority Summary */}
                  <div className="grid grid-cols-4 gap-3">
                    {(['critical', 'high', 'medium', 'low'] as const).map((priority) => {
                      const count = verdict.action_items.filter(i => i.priority === priority).length;
                      const colors = {
                        critical: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
                        high: 'bg-red-500/10 border-red-500/30 text-red-400',
                        medium: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
                        low: 'bg-green-500/10 border-green-500/30 text-green-400',
                      };
                      const emojis = { critical: '🟣', high: '🔴', medium: '🟡', low: '🟢' };
                      const labels = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' };
                      
                      return (
                        <div key={priority} className={`p-3 rounded-xl border ${colors[priority]} text-center`}>
                          <div className="text-xl mb-1">{emojis[priority]}</div>
                          <div className="text-xl font-bold">{count}</div>
                          <div className="text-xs opacity-70">{labels[priority]}</div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Action Items List */}
                  <div className="space-y-4">
                    {verdict.action_items.map((item, index) => {
                      const priorityConfig = {
                        critical: { 
                          color: 'border-l-purple-500 bg-purple-500/5', 
                          badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
                          label: 'Critical',
                          icon: '🟣'
                        },
                        high: { 
                          color: 'border-l-red-500 bg-red-500/5', 
                          badge: 'bg-red-500/20 text-red-400 border-red-500/30',
                          label: 'High',
                          icon: '🔴'
                        },
                        medium: { 
                          color: 'border-l-yellow-500 bg-yellow-500/5', 
                          badge: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                          label: 'Medium',
                          icon: '🟡'
                        },
                        low: { 
                          color: 'border-l-green-500 bg-green-500/5', 
                          badge: 'bg-green-500/20 text-green-400 border-green-500/30',
                          label: 'Low',
                          icon: '🟢'
                        },
                      };
                      
                      const config = priorityConfig[item.priority];
                      
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.08 }}
                          className={`p-4 rounded-xl border-l-4 ${config.color} bg-white/5`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              <span className="text-xl mt-0.5">{config.icon}</span>
                              <div className="flex-1">
                                {/* Action Description */}
                                <p className="text-white font-medium">{item.item || item.description}</p>
                                
                                {/* Meta Info */}
                                {(item.owner || item.deadline) && (
                                  <div className="flex flex-wrap gap-4 mt-2 text-sm">
                                    {item.owner && (
                                      <div className="flex items-center gap-1.5 text-white/60">
                                        <span>👤</span>
                                        <span>Owner: <span className="text-white/80">{item.owner}</span></span>
                                      </div>
                                    )}
                                    {item.deadline && (
                                      <div className="flex items-center gap-1.5 text-white/60">
                                        <span>📅</span>
                                        <span>Due: <span className="text-white/80">{item.deadline}</span></span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Priority Badge */}
                            <span className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${config.badge} whitespace-nowrap`}>
                              {config.label} Priority
                            </span>
                          </div>
                          
                          {/* Progress indicator (visual only) */}
                          <div className="mt-3 pt-3 border-t border-white/10">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <motion.div 
                                  className={`h-full rounded-full ${
                                    item.priority === 'critical' ? 'bg-purple-500' :
                                    item.priority === 'high' ? 'bg-red-500' :
                                    item.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                  }`}
                                  initial={{ width: 0 }}
                                  animate={{ width: '0%' }}
                                  transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                                />
                              </div>
                              <span className="text-xs text-white/40">Pending</span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Action Summary Footer */}
                  <div className="mt-6 p-4 bg-honey-400/10 rounded-xl border border-honey-400/20">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📋</span>
                      <div>
                        <h4 className="text-honey-400 font-medium">Action Summary</h4>
                        <p className="text-sm text-white/60 mt-1">
                          Total {verdict.action_items.length} action items identified. 
                          {verdict.action_items.filter(i => i.priority === 'critical' || i.priority === 'high').length > 0 && (
                            <span className="text-red-400"> {verdict.action_items.filter(i => i.priority === 'critical' || i.priority === 'high').length} high-priority items require immediate attention.</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </GlassCard>
      </motion.div>

      {/* Dissenting Opinions - Show separately if any */}
      {verdict.dissenting_opinions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DissentingOpinions opinions={verdict.dissenting_opinions} />
        </motion.div>
      )}
    </div>
  );
}
