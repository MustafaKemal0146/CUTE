/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Property-Based Tests for Session Management                                  ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import * as fc from 'fast-check';
import { SessionManager } from '../sessions';
import type { SwarmPhase, InitialPosition } from '../types';

// ═══════════════════════════════════════════════════════════════════════════════
// Property Tests
// ═══════════════════════════════════════════════════════════════════════════════

describe('Session Management Property Tests', () => {
  /**
   * **Property 16: Session ID Uniqueness**
   * *For any* number of session creations, all session_ids SHALL be unique.
   * **Validates: Requirements 8.1**
   */
  describe('Property 16: Session ID Uniqueness', () => {
    it('all created sessions have unique IDs', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 5, max: 20 }),
          (count) => {
            const manager = new SessionManager();
            const ids: string[] = [];

            for (let i = 0; i < count; i++) {
              const session = manager.createSession({
                template_id: `template_${i}`,
                problem_statement: `Problem ${i}`,
              });
              ids.push(session.session_id);
            }

            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(count);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('session IDs are valid UUIDs', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }),
          (count) => {
            const manager = new SessionManager();
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

            for (let i = 0; i < count; i++) {
              const session = manager.createSession({
                template_id: `template_${i}`,
                problem_statement: `Problem ${i}`,
              });
              expect(session.session_id).toMatch(uuidRegex);
            }
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 17: State Transition Consistency**
   * *For any* session, state transitions SHALL follow valid paths:
   * pending → running → completed OR pending → running → failed
   * **Validates: Requirements 8.2**
   */
  describe('Property 17: State Transition Consistency', () => {
    it('new sessions start in pending state', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.string({ minLength: 1, maxLength: 200 }),
          (templateId, problem) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: templateId,
              problem_statement: problem,
            });

            expect(session.status).toBe('pending');
            expect(session.current_phase).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('updatePhase transitions to running state', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            'PHASE_A_POLLINATION',
            'PHASE_B_BUZZ',
            'PHASE_C_GROUNDING',
            'PHASE_D_ROYAL_JELLY'
          ) as fc.Arbitrary<SwarmPhase>,
          (phase) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: 'template_1',
              problem_statement: 'Test problem',
            });

            const updated = manager.updatePhase(session.session_id, phase);

            expect(updated.status).toBe('running');
            expect(updated.current_phase).toBe(phase);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('completeSession transitions to completed state', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          (templateId) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: templateId,
              problem_statement: 'Test problem',
            });

            manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');
            const completed = manager.completeSession(session.session_id);

            expect(completed.status).toBe('completed');
            expect(completed.completed_at).toBeDefined();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('failSession transitions to failed state', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 200 }),
          (errorMessage) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: 'template_1',
              problem_statement: 'Test problem',
            });

            manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');
            const failed = manager.failSession(session.session_id, errorMessage);

            expect(failed.status).toBe('failed');
            expect(failed.error).toBe(errorMessage);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('completed sessions cannot be updated', () => {
      const manager = new SessionManager();
      const session = manager.createSession({
        template_id: 'template_1',
        problem_statement: 'Test problem',
      });

      manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');
      manager.completeSession(session.session_id);

      expect(() => {
        manager.updatePhase(session.session_id, 'PHASE_B_BUZZ');
      }).toThrow();
    });

    it('failed sessions cannot be updated', () => {
      const manager = new SessionManager();
      const session = manager.createSession({
        template_id: 'template_1',
        problem_statement: 'Test problem',
      });

      manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');
      manager.failSession(session.session_id, 'Test error');

      expect(() => {
        manager.updatePhase(session.session_id, 'PHASE_B_BUZZ');
      }).toThrow();
    });
  });

  /**
   * **Property 18: Partial State Preservation**
   * *For any* failed session, all artifacts generated before failure SHALL be preserved.
   * **Validates: Requirements 8.5**
   */
  describe('Property 18: Partial State Preservation', () => {
    it('artifacts are preserved on failure', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 5 }),
          (artifactCount) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: 'template_1',
              problem_statement: 'Test problem',
            });

            manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');

            // Add artifacts
            for (let i = 0; i < artifactCount; i++) {
              const artifact: InitialPosition = {
                id: `pos_${i}`,
                agent_id: `agent_${i}`,
                content: `Content ${i}`,
                timestamp: new Date(),
                token_usage: { prompt_tokens: 100, completion_tokens: 200, total_tokens: 300 },
                latency_ms: 1000,
              };
              manager.addArtifact(
                session.session_id,
                'initial_position',
                'PHASE_A_POLLINATION',
                artifact
              );
            }

            // Fail the session
            manager.failSession(session.session_id, 'Test failure');

            // Verify artifacts are preserved
            const artifacts = manager.getArtifacts(session.session_id);
            expect(artifacts.length).toBe(artifactCount);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('timeline is preserved on failure', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 3 }),
          (phaseCount) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: 'template_1',
              problem_statement: 'Test problem',
            });

            const phases: SwarmPhase[] = [
              'PHASE_A_POLLINATION',
              'PHASE_B_BUZZ',
              'PHASE_C_GROUNDING',
            ];

            for (let i = 0; i < phaseCount; i++) {
              manager.updatePhase(session.session_id, phases[i]!);
            }

            manager.failSession(session.session_id, 'Test failure');

            const failed = manager.getSession(session.session_id);
            expect(failed?.timeline.length).toBe(phaseCount);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 19: Artifact Filtering**
   * *For any* session with artifacts, filtering by phase returns correct subset.
   * **Validates: Requirements 8.3, 8.4**
   */
  describe('Property 19: Artifact Filtering', () => {
    it('getArtifacts with phase filter returns correct artifacts', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 3 }),
          fc.integer({ min: 1, max: 3 }),
          (phaseACount, phaseBCount) => {
            const manager = new SessionManager();
            const session = manager.createSession({
              template_id: 'template_1',
              problem_statement: 'Test problem',
            });

            manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');

            // Add Phase A artifacts
            for (let i = 0; i < phaseACount; i++) {
              const artifact: InitialPosition = {
                id: `pos_a_${i}`,
                agent_id: `agent_${i}`,
                content: `Content A ${i}`,
                timestamp: new Date(),
                token_usage: { prompt_tokens: 100, completion_tokens: 200, total_tokens: 300 },
                latency_ms: 1000,
              };
              manager.addArtifact(
                session.session_id,
                'initial_position',
                'PHASE_A_POLLINATION',
                artifact
              );
            }

            manager.updatePhase(session.session_id, 'PHASE_B_BUZZ');

            // Add Phase B artifacts
            for (let i = 0; i < phaseBCount; i++) {
              const artifact: InitialPosition = {
                id: `pos_b_${i}`,
                agent_id: `agent_${i}`,
                content: `Content B ${i}`,
                timestamp: new Date(),
                token_usage: { prompt_tokens: 100, completion_tokens: 200, total_tokens: 300 },
                latency_ms: 1000,
              };
              manager.addArtifact(
                session.session_id,
                'initial_position',
                'PHASE_B_BUZZ',
                artifact
              );
            }

            // Filter by phase
            const phaseAArtifacts = manager.getArtifacts(session.session_id, 'PHASE_A_POLLINATION');
            const phaseBArtifacts = manager.getArtifacts(session.session_id, 'PHASE_B_BUZZ');
            const allArtifacts = manager.getArtifacts(session.session_id);

            expect(phaseAArtifacts.length).toBe(phaseACount);
            expect(phaseBArtifacts.length).toBe(phaseBCount);
            expect(allArtifacts.length).toBe(phaseACount + phaseBCount);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 20: Session Query Filtering**
   * *For any* set of sessions, query filters return correct subsets.
   * **Validates: Requirements 8.6**
   */
  describe('Property 20: Session Query Filtering', () => {
    it('filter by template_id returns correct sessions', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 5 }),
          fc.integer({ min: 1, max: 3 }),
          (templateCount, sessionsPerTemplate) => {
            const manager = new SessionManager();

            for (let t = 0; t < templateCount; t++) {
              for (let s = 0; s < sessionsPerTemplate; s++) {
                manager.createSession({
                  template_id: `template_${t}`,
                  problem_statement: `Problem ${t}_${s}`,
                });
              }
            }

            const filtered = manager.listSessions({ template_id: 'template_0' });
            expect(filtered.length).toBe(sessionsPerTemplate);
            expect(filtered.every(s => s.template_id === 'template_0')).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('filter by status returns correct sessions', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 5 }),
          (count) => {
            const manager = new SessionManager();

            for (let i = 0; i < count; i++) {
              const session = manager.createSession({
                template_id: `template_${i}`,
                problem_statement: `Problem ${i}`,
              });

              if (i % 2 === 0) {
                manager.updatePhase(session.session_id, 'PHASE_A_POLLINATION');
                manager.completeSession(session.session_id);
              }
            }

            const completed = manager.listSessions({ status: 'completed' });
            const pending = manager.listSessions({ status: 'pending' });

            expect(completed.every(s => s.status === 'completed')).toBe(true);
            expect(pending.every(s => s.status === 'pending')).toBe(true);
            expect(completed.length + pending.length).toBe(count);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('pagination works correctly', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 5, max: 10 }),
          fc.integer({ min: 1, max: 3 }),
          fc.integer({ min: 0, max: 3 }),
          (total, limit, offset) => {
            const manager = new SessionManager();

            for (let i = 0; i < total; i++) {
              manager.createSession({
                template_id: `template_${i}`,
                problem_statement: `Problem ${i}`,
              });
            }

            const paginated = manager.listSessions({ limit, offset });
            const expectedCount = Math.min(limit, Math.max(0, total - offset));

            expect(paginated.length).toBe(expectedCount);
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
