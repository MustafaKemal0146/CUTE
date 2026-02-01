/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Property-Based Tests for Error Handling                                      ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import * as fc from 'fast-check';
import {
  CuteError,
  ProviderError,
  RateLimitError,
  TimeoutError,
  ValidationError,
  SessionError,
  PhaseError,
  ErrorRecoveryOrchestrator,
  ProviderFallbackStrategy,
  RateLimitRecoveryStrategy,
  TimeoutRecoveryStrategy,
  createErrorFromResponse,
} from '../errors';
import type { Provider, SwarmPhase } from '../types';

// ═══════════════════════════════════════════════════════════════════════════════
// Arbitrary Generators
// ═══════════════════════════════════════════════════════════════════════════════

const providerArb = fc.constantFrom('groq', 'google', 'openai') as fc.Arbitrary<Provider>;
const phaseArb = fc.constantFrom(
  'PHASE_A_POLLINATION',
  'PHASE_B_BUZZ',
  'PHASE_C_GROUNDING',
  'PHASE_D_ROYAL_JELLY'
) as fc.Arbitrary<SwarmPhase>;

// ═══════════════════════════════════════════════════════════════════════════════
// Property Tests
// ═══════════════════════════════════════════════════════════════════════════════

describe('Error Handling Property Tests', () => {
  /**
   * **Property 20: Graceful Degradation**
   * *For any* recoverable error, the system SHALL attempt recovery
   * and preserve partial results on failure.
   * **Validates: Requirements 11.6**
   */
  describe('Property 20: Graceful Degradation', () => {
    it('recoverable errors are marked correctly', () => {
      fc.assert(
        fc.property(providerArb, (provider) => {
          const rateLimitError = new RateLimitError(provider, 60);
          const timeoutError = new TimeoutError(provider, 30000);
          
          expect(rateLimitError.recoverable).toBe(true);
          expect(timeoutError.recoverable).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('non-recoverable errors are marked correctly', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string({ minLength: 1, maxLength: 50 }),
          (message, field) => {
            const validationError = new ValidationError(message, field);
            
            expect(validationError.recoverable).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('recovery orchestrator handles matching strategies', async () => {
      await fc.assert(
        fc.asyncProperty(providerArb, async (provider) => {
          const orchestrator = new ErrorRecoveryOrchestrator();
          // Use TimeoutRecoveryStrategy which doesn't actually wait
          orchestrator.addStrategy(new TimeoutRecoveryStrategy());
          orchestrator.addStrategy(new ProviderFallbackStrategy(['groq', 'google', 'openai']));

          const timeoutError = new TimeoutError(provider, 1000);
          const handled = await orchestrator.handleError(timeoutError);
          
          expect(handled).toBe(true);
        }),
        { numRuns: 10 }
      );
    });

    it('recovery orchestrator returns false for unhandled errors', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          async (message) => {
            const orchestrator = new ErrorRecoveryOrchestrator();
            // No strategies added
            
            const error = new Error(message);
            const handled = await orchestrator.handleError(error);
            
            expect(handled).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 21: Error Classification**
   * *For any* HTTP response, errors are correctly classified by status code.
   * **Validates: Requirements 11.1, 11.2, 11.3**
   */
  describe('Property 21: Error Classification', () => {
    it('429 status creates RateLimitError', () => {
      fc.assert(
        fc.property(
          providerArb,
          fc.option(fc.integer({ min: 1, max: 300 }), { nil: undefined }),
          (provider, retryAfter) => {
            const body = retryAfter ? { retry_after: retryAfter } : {};
            const error = createErrorFromResponse(provider, 429, body);
            
            expect(error).toBeInstanceOf(RateLimitError);
            expect(error.recoverable).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('408 and 504 status creates TimeoutError', () => {
      fc.assert(
        fc.property(
          providerArb,
          fc.constantFrom(408, 504),
          (provider, status) => {
            const error = createErrorFromResponse(provider, status, {});
            
            expect(error).toBeInstanceOf(TimeoutError);
            expect(error.recoverable).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('5xx status creates recoverable ProviderError', () => {
      fc.assert(
        fc.property(
          providerArb,
          fc.integer({ min: 500, max: 599 }).filter(s => s !== 504),
          (provider, status) => {
            const error = createErrorFromResponse(provider, status, {});
            
            expect(error).toBeInstanceOf(ProviderError);
            expect(error.recoverable).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('4xx status (except 408, 429) creates non-recoverable ProviderError', () => {
      fc.assert(
        fc.property(
          providerArb,
          fc.integer({ min: 400, max: 499 }).filter(s => s !== 408 && s !== 429),
          (provider, status) => {
            const error = createErrorFromResponse(provider, status, {});
            
            expect(error).toBeInstanceOf(ProviderError);
            expect(error.recoverable).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 22: Error Context Preservation**
   * *For any* error, context information is preserved.
   * **Validates: Requirements 11.4, 11.5**
   */
  describe('Property 22: Error Context Preservation', () => {
    it('ProviderError preserves provider and status', () => {
      fc.assert(
        fc.property(
          providerArb,
          fc.integer({ min: 400, max: 599 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          (provider, status, message) => {
            const error = new ProviderError(message, provider, status);
            
            expect(error.provider).toBe(provider);
            expect(error.status).toBe(status);
            expect(error.message).toBe(message);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('SessionError preserves session ID and phase', () => {
      fc.assert(
        fc.property(
          fc.uuid(),
          phaseArb,
          fc.string({ minLength: 1, maxLength: 100 }),
          (sessionId, phase, message) => {
            const error = new SessionError(message, sessionId, phase);
            
            expect(error.sessionId).toBe(sessionId);
            expect(error.phase).toBe(phase);
            expect(error.message).toBe(message);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('PhaseError preserves all context', () => {
      fc.assert(
        fc.property(
          fc.uuid(),
          phaseArb,
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          (sessionId, phase, agentId, message) => {
            const error = new PhaseError(message, sessionId, phase, agentId);
            
            expect(error.sessionId).toBe(sessionId);
            expect(error.phase).toBe(phase);
            expect(error.agentId).toBe(agentId);
            expect(error.message).toBe(message);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('RateLimitError preserves retry information', () => {
      fc.assert(
        fc.property(
          providerArb,
          fc.integer({ min: 1, max: 300 }),
          (provider, retryAfter) => {
            const error = new RateLimitError(provider, retryAfter);
            
            expect(error.provider).toBe(provider);
            expect(error.retryAfter).toBe(retryAfter);
            expect(error.message).toContain(provider);
            expect(error.message).toContain(String(retryAfter));
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 23: Strategy Pattern Correctness**
   * *For any* error type, the correct recovery strategy is selected.
   * **Validates: Requirements 11.2, 11.3, 11.4**
   */
  describe('Property 23: Strategy Pattern Correctness', () => {
    it('RateLimitRecoveryStrategy handles only RateLimitError', () => {
      fc.assert(
        fc.property(providerArb, (provider) => {
          const strategy = new RateLimitRecoveryStrategy();
          
          const rateLimitError = new RateLimitError(provider, 60);
          const timeoutError = new TimeoutError(provider, 30000);
          const providerError = new ProviderError('test', provider, 500);
          
          expect(strategy.canHandle(rateLimitError)).toBe(true);
          expect(strategy.canHandle(timeoutError)).toBe(false);
          expect(strategy.canHandle(providerError)).toBe(false);
        }),
        { numRuns: 50 }
      );
    });

    it('TimeoutRecoveryStrategy handles only TimeoutError', () => {
      fc.assert(
        fc.property(providerArb, (provider) => {
          const strategy = new TimeoutRecoveryStrategy();
          
          const rateLimitError = new RateLimitError(provider, 60);
          const timeoutError = new TimeoutError(provider, 30000);
          const providerError = new ProviderError('test', provider, 500);
          
          expect(strategy.canHandle(rateLimitError)).toBe(false);
          expect(strategy.canHandle(timeoutError)).toBe(true);
          expect(strategy.canHandle(providerError)).toBe(false);
        }),
        { numRuns: 50 }
      );
    });

    it('ProviderFallbackStrategy handles ProviderError', () => {
      fc.assert(
        fc.property(providerArb, (provider) => {
          const strategy = new ProviderFallbackStrategy(['groq', 'google', 'openai']);
          
          const rateLimitError = new RateLimitError(provider, 60);
          const timeoutError = new TimeoutError(provider, 30000);
          const providerError = new ProviderError('test', provider, 500);
          
          // RateLimitError and TimeoutError extend CuteError, not ProviderError
          expect(strategy.canHandle(rateLimitError)).toBe(false);
          expect(strategy.canHandle(timeoutError)).toBe(false);
          expect(strategy.canHandle(providerError)).toBe(true);
        }),
        { numRuns: 50 }
      );
    });
  });
});
