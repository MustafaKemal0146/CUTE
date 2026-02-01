// C.U.T.E SessionHistory Component - Mustafa Kemal Çıngıl
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard, ConfidenceMeter } from '../ui';
import { useSession } from '../../hooks/useSession';
import type { Session, SessionStatus } from '../../types';

interface SessionHistoryProps {
  onSelectSession: (sessionId: string) => void;
}

const statusConfig: Record<SessionStatus, { color: string; label: string }> = {
  pending: { color: 'bg-gray-500/20 text-gray-400', label: 'Pending' },
  running: { color: 'bg-honey-400/20 text-honey-400', label: 'Running' },
  completed: { color: 'bg-green-500/20 text-green-400', label: 'Completed' },
  failed: { color: 'bg-red-500/20 text-red-400', label: 'Failed' },
};

export function SessionHistory({ onSelectSession }: SessionHistoryProps) {
  const { sessions = [], loadSessions, isLoading } = useSession();
  const [filter, setFilter] = useState<SessionStatus | 'all'>('all');

  useEffect(() => {
    loadSessions().catch(() => {
      // Silently fail - empty sessions is fine
      console.log('No sessions available');
    });
  }, [loadSessions]);

  const filteredSessions = !sessions ? [] : (filter === 'all' 
    ? sessions 
    : sessions.filter((s) => s.status === filter));

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {(['all', 'completed', 'running', 'pending', 'failed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all ${
              filter === status
                ? 'bg-honey-400/20 text-honey-400 border border-honey-400/30'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            {status === 'all' ? 'All Sessions' : statusConfig[status].label}
          </button>
        ))}
      </div>

      {/* Session List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-2xl p-6 animate-pulse">
              <div className="h-6 bg-white/10 rounded w-1/3 mb-3" />
              <div className="h-4 bg-white/10 rounded w-full mb-2" />
              <div className="h-4 bg-white/10 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <GlassCard className="text-center py-12">
          <span className="text-4xl mb-4 block">🐝</span>
          <p className="text-white/70">No sessions found</p>
          <p className="text-sm text-white/50 mt-1">Start a new council session to see it here</p>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {filteredSessions.map((session, index) => (
            <SessionCard
              key={session.session_id}
              session={session}
              index={index}
              onSelect={() => onSelectSession(session.session_id)}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SessionCard({
  session,
  index,
  onSelect,
  formatDate,
}: {
  session: Session;
  index: number;
  onSelect: () => void;
  formatDate: (date: string) => string;
}) {
  const config = statusConfig[session.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <GlassCard variant="hover" className="cursor-pointer" onClick={onSelect}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-medium text-white">{session.template_name}</h4>
            <p className="text-xs text-white/50">{session.session_id.slice(0, 8)}...</p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs ${config.color}`}>
            {config.label}
          </span>
        </div>

        <p className="text-sm text-white/70 line-clamp-2 mb-4">
          {session.problem_statement}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xs text-white/50">
            {formatDate(session.timeline.created_at)}
          </span>

          {session.final_verdict && (
            <div className="w-32">
              <ConfidenceMeter
                score={session.final_verdict.confidence_score}
                size="sm"
                showLabel={false}
              />
            </div>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
