// C.U.T.E HomePage - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { GlassCard, AnimatedButton } from '../components/ui';
import { useUIStore } from '../stores/uiStore';

export function HomePage() {
  const { setView } = useUIStore();

  const features = [
    { icon: '✨', title: 'Pollination', desc: 'Ajanlar bağımsız olarak ilk görüşlerini oluşturur' },
    { icon: '🔮', title: 'Buzz', desc: 'Çapraz eleştiri ve varsayımların sorgulanması' },
    { icon: '🌍', title: 'Grounding', desc: 'Gerçek dünya verileri ile doğrulama' },
    { icon: '👑', title: 'Royal Jelly', desc: 'Nihai kararın sentezlenmesi' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero */}
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="text-6xl mb-4"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🔮
        </motion.div>
        <h1 className="text-4xl font-bold text-white mb-4">
          <span className="text-hive-400">C.U.T.E</span>
        </h1>
        <p className="text-xl text-white/70 mb-2">
          Council-based Unified Thinking Engine
        </p>
        <p className="text-white/50 max-w-2xl mx-auto">
          Multi-agent decision support system using Swarm Intelligence methodology.
          Let AI agents deliberate, critique, and synthesize to help you make better decisions.
        </p>
      </motion.div>

      {/* CTA */}
      <motion.div
        className="flex justify-center gap-4 mb-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <AnimatedButton
          variant="primary"
          size="lg"
          onClick={() => setView('create')}
          rightIcon={<span>→</span>}
        >
          Yeni Konsey Başlat
        </AnimatedButton>
        <AnimatedButton
          variant="secondary"
          size="lg"
          onClick={() => setView('history')}
        >
          Geçmişi Görüntüle
        </AnimatedButton>
      </motion.div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
          >
            <GlassCard variant="hover" className="text-center h-full">
              <span className="text-4xl mb-4 block">{feature.icon}</span>
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-white/60">{feature.desc}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Stats */}
      <motion.div
        className="mt-16 grid grid-cols-3 gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {[
          { label: 'AI Models', value: '90+', icon: '🤖' },
          { label: 'Decision Phases', value: '4', icon: '📊' },
          { label: 'Agent Personas', value: '5', icon: '👥' },
        ].map((stat) => (
          <GlassCard key={stat.label} className="text-center">
            <span className="text-2xl">{stat.icon}</span>
            <div className="text-3xl font-bold text-hive-400 mt-2">{stat.value}</div>
            <div className="text-sm text-white/50">{stat.label}</div>
          </GlassCard>
        ))}
      </motion.div>

      {/* Provider Logos */}
      <motion.div
        className="mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <GlassCard>
          <h3 className="text-center text-white/50 text-sm mb-4">Supported AI Providers</h3>
          <div className="flex justify-center items-center gap-8 flex-wrap">
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-2">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/1200px-Google_%22G%22_logo.svg.png" 
                  alt="Google" 
                  className="w-8 h-8 object-contain"
                />
              </div>
              <span className="text-xs text-white/60">Google</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-2">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Groq_logo.svg/1200px-Groq_logo.svg.png" 
                  alt="Groq" 
                  className="w-8 h-8 object-contain"
                />
              </div>
              <span className="text-xs text-white/60">Groq</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-2">
                <img 
                  src="https://www.svgrepo.com/show/306500/openai.svg" 
                  alt="OpenAI" 
                  className="w-8 h-8 object-contain invert"
                />
              </div>
              <span className="text-xs text-white/60">OpenAI</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-2">
                <img 
                  src="https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/webp/open-router.webp" 
                  alt="OpenRouter" 
                  className="w-8 h-8 object-contain"
                />
              </div>
              <span className="text-xs text-white/60">OpenRouter</span>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
