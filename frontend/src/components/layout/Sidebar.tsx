// C.U.T.E Sidebar Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { useUIStore } from '../../stores/uiStore';

const navItems = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'create', label: 'New Council', icon: '➕' },
  { id: 'history', label: 'History', icon: '📜' },
  { id: 'templates', label: 'Templates', icon: '📋' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
] as const;

export function Sidebar() {
  const { currentView, setView, sidebarOpen } = useUIStore();

  return (
    <motion.aside
      className="fixed left-0 top-0 h-full bg-black/30 backdrop-blur-xl border-r border-white/10 z-40"
      initial={false}
      animate={{ width: sidebarOpen ? 240 : 72 }}
      transition={{ duration: 0.2 }}
    >
      {/* Logo */}
      <div className="p-4 border-b border-white/10">
        <motion.div
          className="flex items-center gap-3"
          animate={{ justifyContent: sidebarOpen ? 'flex-start' : 'center' }}
        >
          <span className="text-3xl">🐝</span>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <h1 className="text-xl font-bold text-honey-400">C.U.T.E</h1>
              <p className="text-xs text-white/50">Council Engine</p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="p-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentView === item.id
                ? 'bg-honey-400/20 text-honey-400'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-medium"
              >
                {item.label}
              </motion.span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      {sidebarOpen && (
        <motion.div
          className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-xs text-white/30 text-center">
            by Mustafa Kemal Çıngıl
          </p>
        </motion.div>
      )}
    </motion.aside>
  );
}
