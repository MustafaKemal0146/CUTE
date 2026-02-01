// C.U.T.E Layout Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useUIStore } from '../../stores/uiStore';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen honeycomb-pattern">
      <Sidebar />
      
      <motion.div
        className="min-h-screen"
        initial={false}
        animate={{ marginLeft: sidebarOpen ? 240 : 72 }}
        transition={{ duration: 0.2 }}
      >
        <Header />
        
        <main className="p-6">
          {children}
        </main>
      </motion.div>
    </div>
  );
}
