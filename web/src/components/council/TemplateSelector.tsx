// C.U.T.E TemplateSelector Component - Mustafa Kemal Çıngıl
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui';
import type { CouncilTemplate } from '../../types';

interface TemplateSelectorProps {
  templates: CouncilTemplate[];
  selectedId: string | null;
  onSelect: (template: CouncilTemplate) => void;
  isLoading?: boolean;
}

const providerIcons: Record<string, string> = {
  groq: '⚡',
  google: '🔍',
  openai: '🧠',
  openrouter: '🌐',
};

// Base council template IDs (original 15)
const BASE_TEMPLATE_IDS = [
  'standard_council',
  'quick_council',
  'creative_council',
  'startup_council',
  'investment_council',
  'tech_council',
  'hiring_council',
  'crisis_council',
  'product_council',
  'marketing_council',
  'legal_council',
  'research_council',
  'strategy_council',
  'ethics_council',
  'debate_council',
];

type CategoryTab = 'base' | 'specialized' | 'all';

export function TemplateSelector({ templates = [], selectedId, onSelect, isLoading }: TemplateSelectorProps) {
  const [activeTab, setActiveTab] = useState<CategoryTab>('base');

  const baseTemplates = templates.filter(t => BASE_TEMPLATE_IDS.includes(t.template_id));
  const specializedTemplates = templates.filter(t => !BASE_TEMPLATE_IDS.includes(t.template_id));

  const getFilteredTemplates = () => {
    switch (activeTab) {
      case 'base': return baseTemplates;
      case 'specialized': return specializedTemplates;
      default: return templates;
    }
  };

  const filteredTemplates = getFilteredTemplates();


  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass rounded-2xl p-6 animate-pulse">
            <div className="h-6 bg-white/10 rounded w-3/4 mb-3" />
            <div className="h-4 bg-white/10 rounded w-full mb-2" />
            <div className="h-4 bg-white/10 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!templates || templates.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white">Select a Council Template</h3>
        <GlassCard className="text-center py-8">
          <span className="text-4xl mb-4 block">📋</span>
          <p className="text-white/70">No templates available</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-white">Select a Council Template</h3>
        <span className="text-sm text-white/50">{templates.length} templates</span>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
        <button
          onClick={() => setActiveTab('base')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'base'
              ? 'bg-honey-400 text-slate-900'
              : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <span>🏛️</span>
            <span>Base Councils</span>
            <span className={`px-1.5 py-0.5 rounded text-xs ${activeTab === 'base' ? 'bg-slate-900/20' : 'bg-white/10'}`}>
              {baseTemplates.length}
            </span>
          </span>
        </button>
        <button
          onClick={() => setActiveTab('specialized')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'specialized'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <span>✨</span>
            <span>Specialized</span>
            <span className={`px-1.5 py-0.5 rounded text-xs ${activeTab === 'specialized' ? 'bg-white/20' : 'bg-white/10'}`}>
              {specializedTemplates.length}
            </span>
          </span>
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'all'
              ? 'bg-white/20 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <span>📚</span>
            <span>All</span>
            <span className={`px-1.5 py-0.5 rounded text-xs ${activeTab === 'all' ? 'bg-white/20' : 'bg-white/10'}`}>
              {templates.length}
            </span>
          </span>
        </button>
      </div>


      {/* Category Description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="text-sm text-white/60 px-1"
        >
          {activeTab === 'base' && <p>🏛️ Core decision-making councils for common business scenarios</p>}
          {activeTab === 'specialized' && <p>✨ Industry-specific councils for specialized domains - <span className="text-purple-400">NEW!</span></p>}
          {activeTab === 'all' && <p>📚 Browse all {templates.length} available council templates</p>}
        </motion.div>
      </AnimatePresence>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
        <AnimatePresence mode="popLayout">
          {filteredTemplates.map((template, index) => (
            <motion.div
              key={template.template_id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.03 }}
            >
              <GlassCard
                variant="hover"
                padding="md"
                className={`cursor-pointer transition-all h-full ${
                  selectedId === template.template_id ? 'ring-2 ring-honey-400 bg-honey-400/10' : ''
                } ${!BASE_TEMPLATE_IDS.includes(template.template_id) ? 'border-l-2 border-l-purple-500/50' : ''}`}
                onClick={() => onSelect(template)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-semibold text-white">{template.name}</h4>
                    {!BASE_TEMPLATE_IDS.includes(template.template_id) && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded">NEW</span>
                    )}
                  </div>
                  {selectedId === template.template_id && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-honey-400 text-xl">✓</motion.span>
                  )}
                </div>
                
                <p className="text-sm text-white/60 mb-4 line-clamp-2">{template.description}</p>
                
                <div className="flex flex-wrap gap-1.5">
                  {template.agents.slice(0, 3).map((agent) => (
                    <span key={agent.id} className="inline-flex items-center gap-1 px-2 py-1 bg-white/10 rounded-lg text-xs">
                      <span>{providerIcons[agent.provider] || '🤖'}</span>
                      <span className="text-white/80 truncate max-w-[80px]">{agent.name}</span>
                    </span>
                  ))}
                  {template.agents.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 bg-white/5 rounded-lg text-xs text-white/50">+{template.agents.length - 3} more</span>
                  )}
                </div>
                
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/50">
                  <span className="flex items-center gap-1"><span>👥</span><span>{template.agents.length} agents</span></span>
                  <span>v{template.version}</span>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredTemplates.length === 0 && (
        <GlassCard className="text-center py-8">
          <span className="text-4xl mb-4 block">🔍</span>
          <p className="text-white/70">No templates in this category</p>
        </GlassCard>
      )}
    </div>
  );
}
