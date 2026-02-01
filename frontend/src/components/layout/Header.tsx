// C.U.T.E Header Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { useUIStore } from '../../stores/uiStore';

export function Header() {
  const { toggleSidebar, sidebarOpen } = useUIStore();

  return (
    <header className="h-16 bg-black/20 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <motion.span
            className="block text-xl"
            animate={{ rotate: sidebarOpen ? 0 : 180 }}
          >
            ☰
          </motion.span>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-full">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm text-green-400">System Online</span>
        </div>
      </div>
    </header>
  );
}
