/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║                                                                               ║
 * ║   ██████╗██╗   ██╗████████╗███████╗                                          ║
 * ║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
 * ║  ██║     ██║   ██║   ██║   █████╗                                            ║
 * ║  ██║     ██║   ██║   ██║   ██╔══╝                                            ║
 * ║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
 * ║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
 * ║                                                                               ║
 * ║  Council-based Unified Thinking Engine                                        ║
 * ║  Session Management System                                                    ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  SwarmPhase,
  InitialPosition,
  Critique,
  RefinedPosition,
  FinalVerdict,
} from '../types';
import { SessionError } from '../errors';

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

export type SessionStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface SessionArtifact {
  type: 'initial_position' | 'critique' | 'refined_position' | 'final_verdict';
  phase: SwarmPhase;
  data: InitialPosition | Critique | RefinedPosition | FinalVerdict;
  timestamp: Date;
}

export interface SessionTimeline {
  phase: SwarmPhase;
  started_at: Date;
  completed_at?: Date;
  duration_ms?: number;
}

export interface Session {
  session_id: string;
  template_id: string;
  user_id?: string;
  problem_statement: string;
  status: SessionStatus;
  current_phase: SwarmPhase | null;
  artifacts: SessionArtifact[];
  timeline: SessionTimeline[];
  error?: string;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface CreateSessionInput {
  template_id: string;
  user_id?: string;
  problem_statement: string;
}

export interface SessionQueryFilters {
  template_id?: string;
  user_id?: string;
  status?: SessionStatus;
  created_after?: Date;
  created_before?: Date;
  limit?: number;
  offset?: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Session Manager
// ═══════════════════════════════════════════════════════════════════════════════

export class SessionManager {
  private sessions: Map<string, Session> = new Map();
  private generatedIds: Set<string> = new Set();

  createSession(input: CreateSessionInput): Session {
    let sessionId: string;
    do {
      sessionId = uuidv4();
    } while (this.generatedIds.has(sessionId));
    
    this.generatedIds.add(sessionId);

    const session: Session = {
      session_id: sessionId,
      template_id: input.template_id,
      user_id: input.user_id,
      problem_statement: input.problem_statement,
      status: 'pending',
      current_phase: null,
      artifacts: [],
      timeline: [],
      created_at: new Date(),
      updated_at: new Date(),
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  getSession(sessionId: string): Session | undefined {
    return this.sessions.get(sessionId);
  }

  updatePhase(sessionId: string, phase: SwarmPhase): Session {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SessionError(`Session not found: ${sessionId}`, sessionId, undefined, false, { reason: 'not_found' });
    }

    // Validate state transition
    if (session.status === 'completed' || session.status === 'failed') {
      throw new SessionError(
        `Cannot update phase for ${session.status} session`,
        sessionId,
        undefined,
        false,
        { reason: 'invalid_transition' }
      );
    }

    // Complete previous phase if exists
    if (session.current_phase) {
      const currentTimeline = session.timeline.find(
        t => t.phase === session.current_phase && !t.completed_at
      );
      if (currentTimeline) {
        currentTimeline.completed_at = new Date();
        currentTimeline.duration_ms = 
          currentTimeline.completed_at.getTime() - currentTimeline.started_at.getTime();
      }
    }

    // Start new phase
    session.current_phase = phase;
    session.status = 'running';
    session.timeline.push({
      phase,
      started_at: new Date(),
    });
    session.updated_at = new Date();

    return session;
  }

  completeSession(sessionId: string): Session {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SessionError(`Session not found: ${sessionId}`, sessionId, undefined, false, { reason: 'not_found' });
    }

    // Complete current phase
    if (session.current_phase) {
      const currentTimeline = session.timeline.find(
        t => t.phase === session.current_phase && !t.completed_at
      );
      if (currentTimeline) {
        currentTimeline.completed_at = new Date();
        currentTimeline.duration_ms = 
          currentTimeline.completed_at.getTime() - currentTimeline.started_at.getTime();
      }
    }

    session.status = 'completed';
    session.completed_at = new Date();
    session.updated_at = new Date();

    return session;
  }

  failSession(sessionId: string, error: string): Session {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SessionError(`Session not found: ${sessionId}`, sessionId, undefined, false, { reason: 'not_found' });
    }

    // Preserve partial state - don't clear artifacts
    session.status = 'failed';
    session.error = error;
    session.updated_at = new Date();

    return session;
  }

  addArtifact(
    sessionId: string,
    type: SessionArtifact['type'],
    phase: SwarmPhase,
    data: SessionArtifact['data']
  ): Session {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SessionError(`Session not found: ${sessionId}`, sessionId, undefined, false, { reason: 'not_found' });
    }

    session.artifacts.push({
      type,
      phase,
      data,
      timestamp: new Date(),
    });
    session.updated_at = new Date();

    return session;
  }

  getArtifacts(sessionId: string, phase?: SwarmPhase): SessionArtifact[] {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SessionError(`Session not found: ${sessionId}`, sessionId, undefined, false, { reason: 'not_found' });
    }

    if (phase) {
      return session.artifacts.filter(a => a.phase === phase);
    }
    return session.artifacts;
  }

  listSessions(filters?: SessionQueryFilters): Session[] {
    let results = Array.from(this.sessions.values());

    if (filters?.template_id) {
      results = results.filter(s => s.template_id === filters.template_id);
    }

    if (filters?.user_id) {
      results = results.filter(s => s.user_id === filters.user_id);
    }

    if (filters?.status) {
      results = results.filter(s => s.status === filters.status);
    }

    if (filters?.created_after) {
      results = results.filter(s => s.created_at >= filters.created_after!);
    }

    if (filters?.created_before) {
      results = results.filter(s => s.created_at <= filters.created_before!);
    }

    // Sort by created_at descending
    results.sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

    const offset = filters?.offset ?? 0;
    const limit = filters?.limit ?? 10;

    return results.slice(offset, offset + limit);
  }

  getSessionCount(): number {
    return this.sessions.size;
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }
}

export const sessionManager = new SessionManager();
