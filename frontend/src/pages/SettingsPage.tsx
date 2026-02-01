// C.U.T.E Settings Page - Mustafa Kemal Çıngıl
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlassCard, AnimatedButton, LoadingSpinner } from '../components/ui';
import { apiClient } from '../api/client';

interface ApiKeyStatus {
  groq: boolean;
  google: boolean;
  openai: boolean;
  openrouter: boolean;
}

interface PhaseConfig {
  provider: 'groq' | 'google' | 'openai' | 'openrouter';
  model: string;
}

interface PhaseSettings {
  phaseA: PhaseConfig;
  phaseB: PhaseConfig;
  phaseC: PhaseConfig;
  phaseD: PhaseConfig;
}

// Last updated: January 2, 2026
const MODELS_LAST_UPDATED = 'January 2, 2026';

// Available models per provider
const providerModels = {
  groq: [
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', description: '394 TPS - Versatile', speed: 394 },
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B', description: '840 TPS - Ultra fast', speed: 840 },
    { id: 'qwen-qwq-32b', name: 'Qwen3 32B', description: '662 TPS - Reasoning', speed: 662 },
    { id: 'llama-4-scout-17b-16e-instruct', name: 'Llama 4 Scout', description: '594 TPS - MoE 17Bx16E', speed: 594 },
    { id: 'llama-4-maverick-17b-128e-instruct', name: 'Llama 4 Maverick', description: '562 TPS - MoE 17Bx128E', speed: 562 },
    { id: 'meta-llama/llama-guard-4-12b', name: 'Llama Guard 4', description: '325 TPS - Safety', speed: 325 },
    { id: 'gpt-oss-20b-128k', name: 'GPT OSS 20B', description: '1000 TPS - Cheapest', speed: 1000 },
    { id: 'gpt-oss-120b-128k', name: 'GPT OSS 120B', description: '500 TPS - Powerful', speed: 500 },
    { id: 'moonshotai/kimi-k2-instruct', name: 'Kimi K2 1T', description: '200 TPS - Largest', speed: 200 },
  ],
  google: [
    // Gemini 3 Series - Latest
    { id: 'gemini-3-pro', name: 'Gemini 3 Pro', description: '🏆 Most intelligent - multimodal understanding' },
    { id: 'gemini-3-flash', name: 'Gemini 3 Flash', description: '⚡ Frontier-class at low cost' },
    // Gemini 2.5 Series - Powerful
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: '🧠 Best for coding & reasoning' },
    { id: 'gemini-2.5-pro-preview-06-05', name: 'Gemini 2.5 Pro Preview', description: '🔬 Latest preview' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: '⚖️ Most balanced - 1M context' },
    { id: 'gemini-2.5-flash-preview-05-20', name: 'Gemini 2.5 Flash Preview', description: '🔬 Flash preview' },
    { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', description: '🚀 Fastest & cheapest' },
    { id: 'gemini-2.5-flash-lite-preview-06-17', name: 'Gemini 2.5 Flash-Lite Preview', description: '🔬 Lite preview' },
    // Gemini 2.0 Series
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: '⚡ Fast multimodal' },
    { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash Exp', description: '🧪 Experimental' },
    { id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash-Lite', description: '💨 Ultra-fast' },
    // Gemini 1.5 Series - Stable
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: '✅ Stable production' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: '✅ Fast & reliable' },
    { id: 'gemini-1.5-flash-8b', name: 'Gemini 1.5 Flash 8B', description: '🪶 Smallest' },
  ],
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', description: 'Most capable multimodal' },
    { id: 'gpt-4o-2024-11-20', name: 'GPT-4o (Nov 2024)', description: 'Latest snapshot' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: 'Fast & affordable' },
    { id: 'o1', name: 'o1', description: 'Advanced reasoning' },
    { id: 'o1-preview', name: 'o1 Preview', description: 'Preview reasoning' },
    { id: 'o1-mini', name: 'o1 Mini', description: 'Faster reasoning' },
    { id: 'o3', name: 'o3', description: 'Most advanced reasoning' },
    { id: 'o3-mini', name: 'o3 Mini', description: 'Efficient reasoning' },
    { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', description: 'Previous gen flagship' },
    { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: 'Fast & very cheap' },
  ],
  openrouter: [
    // ═══════════════════════════════════════════════════════════════════════════
    // 🆓 FREE MODELS - No cost per token
    // ═══════════════════════════════════════════════════════════════════════════
    { id: 'xiaomi/mimo-v2-flash:free', name: '🆓 MiMo-V2-Flash', description: 'FREE - 262K ctx - #1 Open Source', free: true },
    { id: 'allenai/olmo-3.1-32b-think:free', name: '🆓 Olmo 3.1 32B Think', description: 'FREE - 66K ctx - Deep reasoning', free: true },
    { id: 'nvidia/nemotron-3-nano-30b-a3b:free', name: '🆓 Nemotron 3 Nano 30B', description: 'FREE - 256K ctx - Agentic AI', free: true },
    { id: 'mistralai/devstral-2-2512:free', name: '🆓 Devstral 2', description: 'FREE - 262K ctx - Agentic coding', free: true },
    { id: 'nex-agi/deepseek-v3.1-nex-n1:free', name: '🆓 DeepSeek V3.1 Nex N1', description: 'FREE - 131K ctx - Agent autonomy', free: true },
    { id: 'arcee-ai/trinity-mini:free', name: '🆓 Trinity Mini', description: 'FREE - 131K ctx - MoE 26B', free: true },
    { id: 'google/gemini-2.0-flash-exp:free', name: '🆓 Gemini 2.0 Flash', description: 'FREE - Google experimental', free: true },
    // ═══════════════════════════════════════════════════════════════════════════
    // 💰 PAID MODELS - Cost per token
    // ═══════════════════════════════════════════════════════════════════════════
    { id: 'google/gemini-3-flash-preview', name: 'Gemini 3 Flash Preview', description: '$0.50/M in - 1M ctx - Near Pro level', free: false },
    { id: 'bytedance-seed/seed-1.6-flash', name: 'Seed 1.6 Flash', description: '$0.075/M in - 262K ctx - Ultra fast', free: false },
    { id: 'bytedance-seed/seed-1.6', name: 'Seed 1.6', description: '$0.25/M in - 262K ctx - Multimodal', free: false },
    { id: 'minimax/minimax-m2.1', name: 'MiniMax M2.1', description: '$0.30/M in - 205K ctx - Coding optimized', free: false },
    { id: 'z-ai/glm-4.7', name: 'GLM 4.7', description: '$0.40/M in - 203K ctx - Programming', free: false },
    { id: 'mistralai/mistral-small-creative', name: 'Mistral Small Creative', description: '$0.10/M in - 33K ctx - Creative writing', free: false },
    { id: 'anthropic/claude-sonnet-4', name: 'Claude Sonnet 4', description: '$3/M in - Anthropic latest', free: false },
    { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', description: '$3/M in - Anthropic best', free: false },
    { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus', description: '$15/M in - Most capable', free: false },
    { id: 'openai/gpt-4o', name: 'GPT-4o', description: '$2.50/M in - OpenAI flagship', free: false },
    { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', description: '$0.15/M in - Fast & cheap', free: false },
    { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B', description: '$0.10/M in - Meta latest', free: false },
    { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', description: '$0.14/M in - Cost effective', free: false },
    { id: 'qwen/qwen-2.5-72b-instruct', name: 'Qwen 2.5 72B', description: '$0.15/M in - Alibaba best', free: false },
    { id: 'mistralai/mistral-large', name: 'Mistral Large', description: '$2/M in - Mistral flagship', free: false },
  ],
};

const phaseInfo = {
  phaseA: {
    name: 'Phase A: Pollination',
    icon: '🌸',
    description: 'Initial position generation - agents form independent opinions',
    recommended: 'google',
    recommendedModel: 'gemini-2.5-flash',
  },
  phaseB: {
    name: 'Phase B: Buzz',
    icon: '🐝',
    description: 'Cross-critique - agents challenge each other',
    recommended: 'google',
    recommendedModel: 'gemini-2.5-flash',
  },
  phaseC: {
    name: 'Phase C: Grounding',
    icon: '🌍',
    description: 'Fact-checking with search grounding',
    recommended: 'google',
    recommendedModel: 'gemini-2.5-flash',
  },
  phaseD: {
    name: 'Phase D: Royal Jelly',
    icon: '👑',
    description: 'Final synthesis and verdict',
    recommended: 'google',
    recommendedModel: 'gemini-2.5-pro',
  },
};

const providerInfo = {
  groq: { name: 'Groq', icon: '⚡', color: 'text-orange-400' },
  google: { name: 'Google', icon: '🔍', color: 'text-blue-400' },
  openai: { name: 'OpenAI', icon: '🧠', color: 'text-green-400' },
  openrouter: { name: 'OpenRouter', icon: '🌐', color: 'text-purple-400' },
};

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'api-keys' | 'phases'>('api-keys');
  const [configured, setConfigured] = useState<ApiKeyStatus>({ groq: false, google: false, openai: false, openrouter: false });
  const [keys, setKeys] = useState({ groq: '', google: '', openai: '', openrouter: '' });
  const [maskedKeys, setMaskedKeys] = useState({ groq: '', google: '', openai: '', openrouter: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  
  // Phase configuration
  const [phaseSettings, setPhaseSettings] = useState<PhaseSettings>({
    phaseA: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
    phaseB: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
    phaseC: { provider: 'google', model: 'gemini-2.0-flash' },
    phaseD: { provider: 'openai', model: 'gpt-4o' },
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await apiClient.get('/settings/api-keys');
      if (response.data.success) {
        setConfigured(response.data.data.configured);
        setMaskedKeys(response.data.data.keys);
      }
      
      // Load phase settings from localStorage
      const savedPhases = localStorage.getItem('cute_phase_settings');
      if (savedPhases) {
        setPhaseSettings(JSON.parse(savedPhases));
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApiKeys = async () => {
    setSaving(true);
    try {
      const keysToSave: Record<string, string> = {};
      if (keys.groq) keysToSave.groq = keys.groq;
      if (keys.google) keysToSave.google = keys.google;
      if (keys.openai) keysToSave.openai = keys.openai;
      if (keys.openrouter) keysToSave.openrouter = keys.openrouter;

      const response = await apiClient.post('/settings/api-keys', keysToSave);
      if (response.data.success) {
        setConfigured(response.data.data.configured);
        setKeys({ groq: '', google: '', openai: '', openrouter: '' });
        await loadSettings();
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteApiKey = async (provider: 'groq' | 'google' | 'openai' | 'openrouter') => {
    if (!confirm(`Are you sure you want to delete the ${providerInfo[provider].name} API key?`)) {
      return;
    }
    
    setDeleting(provider);
    try {
      const response = await apiClient.delete(`/settings/api-keys/${provider}`);
      if (response.data.success) {
        setConfigured(prev => ({ ...prev, [provider]: false }));
        setMaskedKeys(prev => ({ ...prev, [provider]: '' }));
        await loadSettings();
      }
    } catch (error) {
      console.error('Failed to delete API key:', error);
    } finally {
      setDeleting(null);
    }
  };

  const handleSavePhaseSettings = async () => {
    setSaving(true);
    try {
      // Save to localStorage
      localStorage.setItem('cute_phase_settings', JSON.stringify(phaseSettings));
      
      // Also save to backend
      await apiClient.post('/settings/phases', phaseSettings);
    } catch (error) {
      console.error('Failed to save phase settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const updatePhaseConfig = (phase: keyof PhaseSettings, field: 'provider' | 'model', value: string) => {
    setPhaseSettings(prev => {
      const newSettings = { ...prev };
      if (field === 'provider') {
        const provider = value as 'groq' | 'google' | 'openai';
        newSettings[phase] = {
          provider,
          model: providerModels[provider][0].id, // Reset to first model of new provider
        };
      } else {
        newSettings[phase] = { ...prev[phase], model: value };
      }
      return newSettings;
    });
  };

  const getAvailableProviders = () => {
    return (Object.keys(providerInfo) as Array<'groq' | 'google' | 'openai'>).filter(
      p => configured[p]
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const configuredCount = [configured.groq, configured.google, configured.openai, configured.openrouter].filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <span>⚙️</span> Settings
        </h2>
        <p className="text-white/50 mt-1">Configure API keys and customize phase behavior</p>
        <p className="text-xs text-white/30 mt-2">Models last updated: {MODELS_LAST_UPDATED}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('api-keys')}
          className={`px-4 py-2 rounded-t-lg transition-all ${
            activeTab === 'api-keys'
              ? 'bg-honey-400/20 text-honey-400 border-b-2 border-honey-400'
              : 'text-white/60 hover:text-white'
          }`}
        >
          🔑 API Keys
        </button>
        <button
          onClick={() => setActiveTab('phases')}
          className={`px-4 py-2 rounded-t-lg transition-all ${
            activeTab === 'phases'
              ? 'bg-honey-400/20 text-honey-400 border-b-2 border-honey-400'
              : 'text-white/60 hover:text-white'
          }`}
        >
          🔧 Phase Configuration
        </button>
      </div>

      {/* API Keys Tab */}
      {activeTab === 'api-keys' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Status */}
          <div className={`p-4 rounded-xl ${
            configuredCount >= 3 ? 'bg-green-500/20 border border-green-500/30' :
            configuredCount > 0 ? 'bg-blue-500/20 border border-blue-500/30' :
            'bg-honey-400/20 border border-honey-400/30'
          }`}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {configuredCount >= 3 ? '✅' : configuredCount > 0 ? '🔧' : '⚠️'}
              </span>
              <div>
                <p className={`font-medium ${
                  configuredCount >= 3 ? 'text-green-400' : 
                  configuredCount > 0 ? 'text-blue-400' : 'text-honey-400'
                }`}>
                  {configuredCount}/4 Providers Configured
                </p>
                <p className="text-sm text-white/60">
                  Add API keys to enable providers (OpenRouter gives access to 100+ models!)
                </p>
              </div>
            </div>
          </div>

          {/* API Key Inputs */}
          {(Object.keys(providerInfo) as Array<'groq' | 'google' | 'openai' | 'openrouter'>).map((provider) => (
            <GlassCard key={provider}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{providerInfo[provider].icon}</span>
                  <div>
                    <h3 className={`font-semibold ${providerInfo[provider].color}`}>
                      {providerInfo[provider].name}
                    </h3>
                    <p className="text-xs text-white/50">
                      {provider === 'groq' && 'console.groq.com/keys'}
                      {provider === 'google' && 'aistudio.google.com/apikey'}
                      {provider === 'openai' && 'platform.openai.com/api-keys'}
                      {provider === 'openrouter' && 'openrouter.ai/keys'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {configured[provider] && (
                    <button
                      onClick={() => handleDeleteApiKey(provider)}
                      disabled={deleting === provider}
                      className="px-2 py-1 rounded-lg text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all disabled:opacity-50"
                      title="Delete API Key"
                    >
                      {deleting === provider ? '...' : '🗑️ Delete'}
                    </button>
                  )}
                  <span className={`px-3 py-1 rounded-full text-xs ${
                    configured[provider] ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/40'
                  }`}>
                    {configured[provider] ? '✓ Active' : 'Not Set'}
                  </span>
                </div>
              </div>

              {configured[provider] && maskedKeys[provider] && (
                <div className="mb-3 p-2 bg-white/5 rounded-lg">
                  <code className="text-xs text-white/60 font-mono">{maskedKeys[provider]}</code>
                </div>
              )}

              <input
                type="password"
                value={keys[provider]}
                onChange={(e) => setKeys(prev => ({ ...prev, [provider]: e.target.value }))}
                placeholder={configured[provider] ? 'Enter new key to update...' : 'Paste API key here...'}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-honey-400/50 font-mono text-sm"
              />
            </GlassCard>
          ))}

          <div className="flex justify-end">
            <AnimatedButton
              variant="primary"
              onClick={handleSaveApiKeys}
              disabled={saving || (!keys.groq && !keys.google && !keys.openai && !keys.openrouter)}
            >
              {saving ? <LoadingSpinner size="sm" /> : '💾'} Save API Keys
            </AnimatedButton>
          </div>
        </motion.div>
      )}

      {/* Phase Configuration Tab */}
      {activeTab === 'phases' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {configuredCount === 0 ? (
            <GlassCard className="text-center py-8">
              <span className="text-4xl mb-4 block">🔑</span>
              <p className="text-white/70">Add at least one API key first</p>
              <button
                onClick={() => setActiveTab('api-keys')}
                className="mt-4 text-honey-400 hover:text-honey-300"
              >
                Go to API Keys →
              </button>
            </GlassCard>
          ) : (
            <>
              {/* Quick Presets */}
              <GlassCard>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span>⚡</span> Quick Presets
                </h3>
                <p className="text-sm text-white/50 mb-4">
                  Quickly configure all phases with a single click
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Google Only - All Phases */}
                  {configured.google && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'google', model: 'gemini-2.5-flash' },
                          phaseB: { provider: 'google', model: 'gemini-2.5-flash' },
                          phaseC: { provider: 'google', model: 'gemini-2.5-flash' },
                          phaseD: { provider: 'google', model: 'gemini-2.5-pro' },
                        });
                      }}
                      className="p-3 bg-blue-500/20 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🔍</span>
                      <span className="text-sm font-medium text-blue-400">Google Only</span>
                      <span className="text-xs text-white/50 block">All phases with Gemini</span>
                    </button>
                  )}
                  
                  {/* Groq Only - All Phases */}
                  {configured.groq && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
                          phaseB: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
                          phaseC: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
                          phaseD: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
                        });
                      }}
                      className="p-3 bg-orange-500/20 border border-orange-500/30 rounded-xl hover:bg-orange-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">⚡</span>
                      <span className="text-sm font-medium text-orange-400">Groq Only</span>
                      <span className="text-xs text-white/50 block">Ultra-fast Llama</span>
                    </button>
                  )}

                  {/* OpenAI Only - All Phases */}
                  {configured.openai && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openai', model: 'gpt-4o-mini' },
                          phaseB: { provider: 'openai', model: 'gpt-4o-mini' },
                          phaseC: { provider: 'openai', model: 'gpt-4o' },
                          phaseD: { provider: 'openai', model: 'gpt-4o' },
                        });
                      }}
                      className="p-3 bg-green-500/20 border border-green-500/30 rounded-xl hover:bg-green-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🧠</span>
                      <span className="text-sm font-medium text-green-400">OpenAI Only</span>
                      <span className="text-xs text-white/50 block">GPT-4o all phases</span>
                    </button>
                  )}

                  {/* OpenRouter Only - All Phases */}
                  {configured.openrouter && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openrouter', model: 'anthropic/claude-sonnet-4' },
                          phaseB: { provider: 'openrouter', model: 'anthropic/claude-sonnet-4' },
                          phaseC: { provider: 'openrouter', model: 'anthropic/claude-sonnet-4' },
                          phaseD: { provider: 'openrouter', model: 'anthropic/claude-sonnet-4' },
                        });
                      }}
                      className="p-3 bg-purple-500/20 border border-purple-500/30 rounded-xl hover:bg-purple-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🌐</span>
                      <span className="text-sm font-medium text-purple-400">OpenRouter Only</span>
                      <span className="text-xs text-white/50 block">Claude Sonnet 4</span>
                    </button>
                  )}

                  {/* Google Flash-Lite - Ultra Fast */}
                  {configured.google && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'google', model: 'gemini-2.5-flash-lite' },
                          phaseB: { provider: 'google', model: 'gemini-2.5-flash-lite' },
                          phaseC: { provider: 'google', model: 'gemini-2.5-flash-lite' },
                          phaseD: { provider: 'google', model: 'gemini-2.5-flash' },
                        });
                      }}
                      className="p-3 bg-cyan-500/20 border border-cyan-500/30 rounded-xl hover:bg-cyan-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🚀</span>
                      <span className="text-sm font-medium text-cyan-400">Ultra Fast</span>
                      <span className="text-xs text-white/50 block">Flash-Lite everywhere</span>
                    </button>
                  )}

                  {/* Groq Ultra Fast */}
                  {configured.groq && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                          phaseB: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                          phaseC: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                          phaseD: { provider: 'groq', model: 'llama-3.3-70b-versatile' },
                        });
                      }}
                      className="p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-xl hover:bg-yellow-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">⚡</span>
                      <span className="text-sm font-medium text-yellow-400">Groq Speed</span>
                      <span className="text-xs text-white/50 block">840 TPS with 8B</span>
                    </button>
                  )}

                  {/* Google Pro - Maximum Quality */}
                  {configured.google && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'google', model: 'gemini-2.5-pro' },
                          phaseB: { provider: 'google', model: 'gemini-2.5-pro' },
                          phaseC: { provider: 'google', model: 'gemini-2.5-pro' },
                          phaseD: { provider: 'google', model: 'gemini-2.5-pro' },
                        });
                      }}
                      className="p-3 bg-indigo-500/20 border border-indigo-500/30 rounded-xl hover:bg-indigo-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🧠</span>
                      <span className="text-sm font-medium text-indigo-400">Max Quality</span>
                      <span className="text-xs text-white/50 block">Gemini 2.5 Pro all</span>
                    </button>
                  )}

                  {/* Gemini 3 - Latest */}
                  {configured.google && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'google', model: 'gemini-3-flash' },
                          phaseB: { provider: 'google', model: 'gemini-3-flash' },
                          phaseC: { provider: 'google', model: 'gemini-3-flash' },
                          phaseD: { provider: 'google', model: 'gemini-3-pro' },
                        });
                      }}
                      className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-xl hover:from-blue-500/30 hover:to-purple-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">✨</span>
                      <span className="text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Gemini 3</span>
                      <span className="text-xs text-white/50 block">Latest & greatest</span>
                    </button>
                  )}

                  {/* Mixed - Original */}
                  {(configured.groq || configured.openrouter) && configured.google && (configured.openai || configured.openrouter) && (
                    <button
                      onClick={() => {
                        const groqOrRouter = configured.groq ? 'groq' : 'openrouter';
                        const groqModel = configured.groq ? 'llama-3.3-70b-versatile' : 'meta-llama/llama-3.3-70b-instruct';
                        const openaiOrRouter = configured.openai ? 'openai' : 'openrouter';
                        const openaiModel = configured.openai ? 'gpt-4o' : 'openai/gpt-4o';
                        setPhaseSettings({
                          phaseA: { provider: groqOrRouter as any, model: groqModel },
                          phaseB: { provider: groqOrRouter as any, model: groqModel },
                          phaseC: { provider: 'google', model: 'gemini-2.5-flash' },
                          phaseD: { provider: openaiOrRouter as any, model: openaiModel },
                        });
                      }}
                      className="p-3 bg-honey-400/20 border border-honey-400/30 rounded-xl hover:bg-honey-400/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🐝</span>
                      <span className="text-sm font-medium text-honey-400">Mixed (Original)</span>
                      <span className="text-xs text-white/50 block">Best of each provider</span>
                    </button>
                  )}

                  {/* OpenRouter Free */}
                  {configured.openrouter && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openrouter', model: 'google/gemini-2.0-flash-exp:free' },
                          phaseB: { provider: 'openrouter', model: 'google/gemini-2.0-flash-exp:free' },
                          phaseC: { provider: 'openrouter', model: 'google/gemini-2.0-flash-exp:free' },
                          phaseD: { provider: 'openrouter', model: 'google/gemini-2.0-flash-exp:free' },
                        });
                      }}
                      className="p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🆓</span>
                      <span className="text-sm font-medium text-emerald-400">Free Mode</span>
                      <span className="text-xs text-white/50 block">OpenRouter free models</span>
                    </button>
                  )}

                  {/* OpenRouter Budget */}
                  {configured.openrouter && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openrouter', model: 'openai/gpt-4o-mini' },
                          phaseB: { provider: 'openrouter', model: 'openai/gpt-4o-mini' },
                          phaseC: { provider: 'openrouter', model: 'openai/gpt-4o-mini' },
                          phaseD: { provider: 'openrouter', model: 'openai/gpt-4o' },
                        });
                      }}
                      className="p-3 bg-teal-500/20 border border-teal-500/30 rounded-xl hover:bg-teal-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">💰</span>
                      <span className="text-sm font-medium text-teal-400">Budget Mode</span>
                      <span className="text-xs text-white/50 block">GPT-4o Mini via Router</span>
                    </button>
                  )}

                  {/* OpenAI Reasoning */}
                  {configured.openai && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openai', model: 'gpt-4o' },
                          phaseB: { provider: 'openai', model: 'gpt-4o' },
                          phaseC: { provider: 'openai', model: 'gpt-4o' },
                          phaseD: { provider: 'openai', model: 'o1' },
                        });
                      }}
                      className="p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl hover:bg-rose-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🔮</span>
                      <span className="text-sm font-medium text-rose-400">Reasoning Mode</span>
                      <span className="text-xs text-white/50 block">o1 for final synthesis</span>
                    </button>
                  )}

                  {/* 🆓 100% FREE - OpenRouter Free Models Only */}
                  {configured.openrouter && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openrouter', model: 'mistralai/devstral-2-2512:free' },
                          phaseB: { provider: 'openrouter', model: 'mistralai/devstral-2-2512:free' },
                          phaseC: { provider: 'openrouter', model: 'nvidia/nemotron-3-nano-30b-a3b:free' },
                          phaseD: { provider: 'openrouter', model: 'google/gemini-2.0-flash-exp:free' },
                        });
                      }}
                      className="p-3 bg-gradient-to-br from-emerald-500/20 to-green-500/20 border border-emerald-500/30 rounded-xl hover:from-emerald-500/30 hover:to-green-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">💯</span>
                      <span className="text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-400">100% FREE</span>
                      <span className="text-xs text-white/50 block">No cost at all!</span>
                    </button>
                  )}

                  {/* 🐢 Economy Mode - Groq with smaller models */}
                  {configured.groq && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                          phaseB: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                          phaseC: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                          phaseD: { provider: 'groq', model: 'llama-3.1-8b-instant' },
                        });
                      }}
                      className="p-3 bg-lime-500/20 border border-lime-500/30 rounded-xl hover:bg-lime-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🐢</span>
                      <span className="text-sm font-medium text-lime-400">Economy Mode</span>
                      <span className="text-xs text-white/50 block">Low rate limits</span>
                    </button>
                  )}

                  {/* 🔄 Sequential Mode - Avoid parallel rate limits */}
                  {configured.openrouter && (
                    <button
                      onClick={() => {
                        setPhaseSettings({
                          phaseA: { provider: 'openrouter', model: 'qwen/qwen-2.5-72b-instruct:free' },
                          phaseB: { provider: 'openrouter', model: 'meta-llama/llama-3.3-70b-instruct:free' },
                          phaseC: { provider: 'openrouter', model: 'xiaomi/mimo-v2-flash:free' },
                          phaseD: { provider: 'openrouter', model: 'google/gemini-2.0-flash-exp:free' },
                        });
                      }}
                      className="p-3 bg-amber-500/20 border border-amber-500/30 rounded-xl hover:bg-amber-500/30 transition-all text-left"
                    >
                      <span className="text-2xl block mb-1">🔄</span>
                      <span className="text-sm font-medium text-amber-400">Mixed Free</span>
                      <span className="text-xs text-white/50 block">Different free models</span>
                    </button>
                  )}
                </div>
              </GlassCard>

              {/* Use Single Model Toggle */}
              <GlassCard>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <span>🎯</span> Single Model Mode
                    </h3>
                    <p className="text-sm text-white/50">
                      Use the same model for all phases (simpler, consistent)
                    </p>
                  </div>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        const [provider, model] = e.target.value.split('::');
                        setPhaseSettings({
                          phaseA: { provider: provider as any, model },
                          phaseB: { provider: provider as any, model },
                          phaseC: { provider: provider as any, model },
                          phaseD: { provider: provider as any, model },
                        });
                      }
                    }}
                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-honey-400/50"
                    defaultValue=""
                  >
                    <option value="" className="bg-gray-900">Select a model...</option>
                    {configured.google && (
                      <optgroup label="🔍 Google" className="bg-gray-900">
                        <option value="google::gemini-3-pro" className="bg-gray-900">Gemini 3 Pro (Best)</option>
                        <option value="google::gemini-3-flash" className="bg-gray-900">Gemini 3 Flash</option>
                        <option value="google::gemini-2.5-pro" className="bg-gray-900">Gemini 2.5 Pro</option>
                        <option value="google::gemini-2.5-flash" className="bg-gray-900">Gemini 2.5 Flash</option>
                        <option value="google::gemini-2.5-flash-lite" className="bg-gray-900">Gemini 2.5 Flash-Lite (Fastest)</option>
                        <option value="google::gemini-2.0-flash" className="bg-gray-900">Gemini 2.0 Flash</option>
                        <option value="google::gemini-1.5-pro" className="bg-gray-900">Gemini 1.5 Pro (Stable)</option>
                        <option value="google::gemini-1.5-flash" className="bg-gray-900">Gemini 1.5 Flash</option>
                      </optgroup>
                    )}
                    {configured.groq && (
                      <optgroup label="⚡ Groq" className="bg-gray-900">
                        <option value="groq::llama-3.3-70b-versatile" className="bg-gray-900">Llama 3.3 70B (Best)</option>
                        <option value="groq::llama-4-maverick-17b-128e-instruct" className="bg-gray-900">Llama 4 Maverick</option>
                        <option value="groq::llama-4-scout-17b-16e-instruct" className="bg-gray-900">Llama 4 Scout</option>
                        <option value="groq::qwen-qwq-32b" className="bg-gray-900">Qwen QwQ 32B (Reasoning)</option>
                        <option value="groq::llama-3.1-8b-instant" className="bg-gray-900">Llama 3.1 8B (Fastest)</option>
                        <option value="groq::gpt-oss-120b-128k" className="bg-gray-900">GPT-OSS 120B</option>
                        <option value="groq::gpt-oss-20b-128k" className="bg-gray-900">GPT-OSS 20B (Cheapest)</option>
                        <option value="groq::moonshotai/kimi-k2-instruct" className="bg-gray-900">Kimi K2 1T (Largest)</option>
                      </optgroup>
                    )}
                    {configured.openai && (
                      <optgroup label="🧠 OpenAI" className="bg-gray-900">
                        <option value="openai::gpt-4o" className="bg-gray-900">GPT-4o (Best)</option>
                        <option value="openai::gpt-4o-mini" className="bg-gray-900">GPT-4o Mini (Fast)</option>
                        <option value="openai::o1" className="bg-gray-900">o1 (Reasoning)</option>
                        <option value="openai::o1-mini" className="bg-gray-900">o1 Mini</option>
                        <option value="openai::o3" className="bg-gray-900">o3 (Advanced)</option>
                        <option value="openai::o3-mini" className="bg-gray-900">o3 Mini</option>
                        <option value="openai::gpt-4-turbo" className="bg-gray-900">GPT-4 Turbo (Legacy)</option>
                        <option value="openai::gpt-3.5-turbo" className="bg-gray-900">GPT-3.5 Turbo (Budget)</option>
                      </optgroup>
                    )}
                    {configured.openrouter && (
                      <optgroup label="🆓 OpenRouter Free" className="bg-gray-900">
                        <option value="openrouter::google/gemini-2.0-flash-exp:free" className="bg-gray-900">Gemini 2.0 Flash (Free)</option>
                        <option value="openrouter::meta-llama/llama-3.3-70b-instruct:free" className="bg-gray-900">Llama 3.3 70B (Free)</option>
                        <option value="openrouter::qwen/qwen-2.5-72b-instruct:free" className="bg-gray-900">Qwen 2.5 72B (Free)</option>
                        <option value="openrouter::xiaomi/mimo-v2-flash:free" className="bg-gray-900">MiMo-V2-Flash (Free)</option>
                        <option value="openrouter::mistralai/devstral-2-2512:free" className="bg-gray-900">Devstral 2 (Free)</option>
                        <option value="openrouter::nvidia/nemotron-3-nano-30b-a3b:free" className="bg-gray-900">Nemotron 3 Nano (Free)</option>
                      </optgroup>
                    )}
                    {configured.openrouter && (
                      <optgroup label="💰 OpenRouter Paid" className="bg-gray-900">
                        <option value="openrouter::anthropic/claude-sonnet-4" className="bg-gray-900">Claude Sonnet 4</option>
                        <option value="openrouter::anthropic/claude-3.5-sonnet" className="bg-gray-900">Claude 3.5 Sonnet</option>
                        <option value="openrouter::anthropic/claude-3-opus" className="bg-gray-900">Claude 3 Opus (Best)</option>
                        <option value="openrouter::openai/gpt-4o" className="bg-gray-900">GPT-4o</option>
                        <option value="openrouter::openai/gpt-4o-mini" className="bg-gray-900">GPT-4o Mini</option>
                        <option value="openrouter::openai/o1" className="bg-gray-900">o1 (Reasoning)</option>
                        <option value="openrouter::google/gemini-3-flash-preview" className="bg-gray-900">Gemini 3 Flash Preview</option>
                        <option value="openrouter::mistralai/mistral-large" className="bg-gray-900">Mistral Large</option>
                        <option value="openrouter::deepseek/deepseek-chat" className="bg-gray-900">DeepSeek Chat</option>
                      </optgroup>
                    )}
                  </select>
                </div>
              </GlassCard>

              {/* Phase Cards */}
              {(Object.keys(phaseInfo) as Array<keyof typeof phaseInfo>).map((phase, index) => {
                const info = phaseInfo[phase];
                const config = phaseSettings[phase];
                const availableProviders = getAvailableProviders();
                
                return (
                  <motion.div
                    key={phase}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <GlassCard>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{info.icon}</span>
                          <div>
                            <h3 className="text-lg font-semibold text-white">{info.name}</h3>
                            <p className="text-sm text-white/50">{info.description}</p>
                          </div>
                        </div>
                        {info.recommended === config.provider && (
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                            ✓ Recommended
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Provider Select */}
                        <div>
                          <label className="block text-xs text-white/50 mb-2">Provider</label>
                          <select
                            value={config.provider}
                            onChange={(e) => updatePhaseConfig(phase, 'provider', e.target.value)}
                            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-honey-400/50"
                          >
                            {availableProviders.map(p => (
                              <option key={p} value={p} className="bg-gray-900">
                                {providerInfo[p].icon} {providerInfo[p].name}
                                {p === info.recommended ? ' (Recommended)' : ''}
                              </option>
                            ))}
                            {availableProviders.length === 0 && (
                              <option disabled className="bg-gray-900">No providers available</option>
                            )}
                          </select>
                        </div>

                        {/* Model Select */}
                        <div>
                          <label className="block text-xs text-white/50 mb-2">Model</label>
                          <select
                            value={config.model}
                            onChange={(e) => updatePhaseConfig(phase, 'model', e.target.value)}
                            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-honey-400/50"
                            disabled={!configured[config.provider]}
                          >
                            {config.provider === 'openrouter' ? (
                              <>
                                <optgroup label="🆓 Free Models" className="bg-gray-900">
                                  {providerModels.openrouter.filter(m => m.free).map(model => (
                                    <option key={model.id} value={model.id} className="bg-gray-900">
                                      {model.name} - {model.description}
                                    </option>
                                  ))}
                                </optgroup>
                                <optgroup label="💰 Paid Models" className="bg-gray-900">
                                  {providerModels.openrouter.filter(m => !m.free).map(model => (
                                    <option key={model.id} value={model.id} className="bg-gray-900">
                                      {model.name} - {model.description}
                                    </option>
                                  ))}
                                </optgroup>
                              </>
                            ) : (
                              providerModels[config.provider].map(model => (
                                <option key={model.id} value={model.id} className="bg-gray-900">
                                  {model.name} - {model.description}
                                </option>
                              ))
                            )}
                          </select>
                        </div>
                      </div>

                      {/* Warning if not using recommended */}
                      {configured[info.recommended as keyof ApiKeyStatus] && config.provider !== info.recommended && (
                        <p className="mt-3 text-xs text-honey-400/80">
                          💡 Tip: {providerInfo[info.recommended as keyof typeof providerInfo].name} is recommended for this phase
                        </p>
                      )}
                    </GlassCard>
                  </motion.div>
                );
              })}

              <div className="flex justify-end">
                <AnimatedButton variant="primary" onClick={handleSavePhaseSettings} disabled={saving}>
                  {saving ? <LoadingSpinner size="sm" /> : '💾'} Save Configuration
                </AnimatedButton>
              </div>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}
