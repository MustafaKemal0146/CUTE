// C.U.T.E Frontend App - Mustafa Kemal Çıngıl
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layout } from './components/layout';
import { HomePage } from './pages/HomePage';
import { SettingsPage } from './pages/SettingsPage';
import { CouncilCreator } from './components/council';
import { SessionView } from './components/session';
import { SessionHistory } from './components/history';
import { useUIStore } from './stores/uiStore';

function App() {
  const { currentView, setView } = useUIStore();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const handleSessionCreated = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setView('session');
  };

  const handleSelectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setView('session');
  };

  return (
    <Layout>
      <AnimatePresence mode="wait">
        {currentView === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <HomePage />
          </motion.div>
        )}

        {currentView === 'create' && (
          <motion.div
            key="create"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Create New Council Session</h2>
              <p className="text-white/50">Select a template and describe your problem</p>
            </div>
            <CouncilCreator onSessionCreated={handleSessionCreated} />
          </motion.div>
        )}

        {currentView === 'session' && activeSessionId && (
          <motion.div
            key="session"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <SessionView sessionId={activeSessionId} />
          </motion.div>
        )}

        {currentView === 'history' && (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Session History</h2>
              <p className="text-white/50">View past council deliberations</p>
            </div>
            <SessionHistory onSelectSession={handleSelectSession} />
          </motion.div>
        )}

        {currentView === 'templates' && (
          <motion.div
            key="templates"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Council Templates</h2>
              <p className="text-white/50">Manage your council configurations</p>
            </div>
            {/* Template management UI would go here */}
            <div className="glass rounded-2xl p-8 text-center">
              <span className="text-4xl mb-4 block">📋</span>
              <p className="text-white/70">Template management coming soon</p>
            </div>
          </motion.div>
        )}

        {currentView === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <SettingsPage />
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

export default App;
