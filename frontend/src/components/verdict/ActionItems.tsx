// C.U.T.E ActionItems Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { GlassCard } from '../ui';

interface ActionItem {
  item?: string;
  description?: string;
  priority: 'high' | 'medium' | 'low' | 'critical';
  owner?: string;
  deadline?: string;
}

interface ActionItemsProps {
  items: ActionItem[];
}

const priorityConfig = {
  critical: { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'Critical', icon: '🟣' },
  high: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'High', icon: '🔴' },
  medium: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', label: 'Medium', icon: '🟡' },
  low: { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Low', icon: '🟢' },
};

export function ActionItems({ items }: ActionItemsProps) {
  const sortedItems = [...items].sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[a.priority] - order[b.priority];
  });

  return (
    <GlassCard>
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span>✅</span>
        Action Items
        <span className="text-sm font-normal text-white/50">({items.length})</span>
      </h3>

      <div className="space-y-3">
        {sortedItems.map((item, index) => {
          const config = priorityConfig[item.priority];
          const itemText = item.item || item.description || 'Action item';
          
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`p-4 rounded-xl border ${config.color}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="text-lg">{config.icon}</span>
                  <div>
                    <p className="text-white">{itemText}</p>
                    {(item.owner || item.deadline) && (
                      <div className="flex gap-4 text-sm text-white/50 mt-1">
                        {item.owner && <span>Owner: {item.owner}</span>}
                        {item.deadline && <span>Due: {item.deadline}</span>}
                      </div>
                    )}
                  </div>
                </div>
                
                <span className={`px-2 py-1 rounded text-xs font-medium ${config.color}`}>
                  {config.label}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-white/10 flex gap-4 text-sm flex-wrap">
        {(['critical', 'high', 'medium', 'low'] as const).map((priority) => {
          const count = items.filter((i) => i.priority === priority).length;
          if (count === 0) return null;
          const config = priorityConfig[priority];
          return (
            <span key={priority} className="flex items-center gap-1 text-white/50">
              <span>{config.icon}</span>
              <span>{count} {config.label}</span>
            </span>
          );
        })}
      </div>
    </GlassCard>
  );
}
