/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Error Handling System                                                        ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import type { Provider, SwarmPhase } from './types';

// ═══════════════════════════════════════════════════════════════════════════════
// Base Error Class
// ═══════════════════════════════════════════════════════════════════════════════

export class CuteError extends Error {
  constructor(
    message: string,
    public code: string,
    public recoverable: boolean = false,
    public context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'CuteError';
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Provider Errors
// ═══════════════════════════════════════════════════════════════════════════════

export class ProviderError extends CuteError {
  constructor(
    message: string,
    public provider: Provider,
    public status?: number,
    recoverable: boolean = false,
    context?: Record<string, unknown>
  ) {
    super(message, 'PROVIDER_ERROR', recoverable, context);
    this.name = 'ProviderError';
  }
}

export class RateLimitError extends CuteError {
  constructor(
    public provider: Provider,
    public retryAfter?: number,
    context?: Record<string, unknown>
  ) {
    super(
      `Rate limit exceeded for ${provider}${retryAfter ? `, retry after ${retryAfter}s` : ''}`,
      'RATE_LIMIT_ERROR',
      true,
      context
    );
    this.name = 'RateLimitError';
  }
}

export class TimeoutError extends CuteError {
  constructor(
    public provider: Provider,
    public timeoutMs: number,
    context?: Record<string, unknown>
  ) {
    super(
      `Request to ${provider} timed out after ${timeoutMs}ms`,
      'TIMEOUT_ERROR',
      true,
      context
    );
    this.name = 'TimeoutError';
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Validation Errors
// ═══════════════════════════════════════════════════════════════════════════════

export class ValidationError extends CuteError {
  constructor(
    message: string,
    public field?: string,
    context?: Record<string, unknown>
  ) {
    super(message, 'VALIDATION_ERROR', false, context);
    this.name = 'ValidationError';
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Session Errors
// ═══════════════════════════════════════════════════════════════════════════════

export class SessionError extends CuteError {
  constructor(
    message: string,
    public sessionId: string,
    public phase?: SwarmPhase,
    recoverable: boolean = false,
    context?: Record<string, unknown>
  ) {
    super(message, 'SESSION_ERROR', recoverable, context);
    this.name = 'SessionError';
  }
}

export class PhaseError extends CuteError {
  constructor(
    message: string,
    public sessionId: string,
    public phase: SwarmPhase,
    public agentId?: string,
    recoverable: boolean = false,
    context?: Record<string, unknown>
  ) {
    super(message, 'PHASE_ERROR', recoverable, context);
    this.name = 'PhaseError';
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Recovery Strategies
// ═══════════════════════════════════════════════════════════════════════════════

export interface RecoveryStrategy {
  canHandle(error: Error): boolean;
  recover(error: Error): Promise<void>;
}

export class ProviderFallbackStrategy implements RecoveryStrategy {
  constructor(private fallbackProviders: Provider[]) {}

  canHandle(error: Error): boolean {
    return error instanceof ProviderError;
  }

  async recover(error: Error): Promise<void> {
    // Implementation would switch to fallback provider
    console.log(`Attempting fallback for provider error: ${error.message}`);
  }
}

export class RateLimitRecoveryStrategy implements RecoveryStrategy {
  canHandle(error: Error): boolean {
    return error instanceof RateLimitError;
  }

  async recover(error: Error): Promise<void> {
    const rateLimitError = error as RateLimitError;
    const waitTime = rateLimitError.retryAfter || 60;
    console.log(`Rate limited, waiting ${waitTime}s before retry`);
    await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
  }
}

export class TimeoutRecoveryStrategy implements RecoveryStrategy {
  canHandle(error: Error): boolean {
    return error instanceof TimeoutError;
  }

  async recover(error: Error): Promise<void> {
    console.log(`Timeout occurred, will retry with extended timeout`);
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Error Recovery Orchestrator
// ═══════════════════════════════════════════════════════════════════════════════

export class ErrorRecoveryOrchestrator {
  private strategies: RecoveryStrategy[] = [];

  addStrategy(strategy: RecoveryStrategy): void {
    this.strategies.push(strategy);
  }

  async handleError(error: Error): Promise<boolean> {
    for (const strategy of this.strategies) {
      if (strategy.canHandle(error)) {
        try {
          await strategy.recover(error);
          return true;
        } catch (recoveryError) {
          console.error('Recovery failed:', recoveryError);
        }
      }
    }
    return false;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Error Factory
// ═══════════════════════════════════════════════════════════════════════════════

export function createErrorFromResponse(
  provider: Provider,
  status: number,
  body: any
): CuteError {
  if (status === 429) {
    const retryAfter = body?.error?.retry_after || body?.retry_after;
    return new RateLimitError(provider, retryAfter, { body });
  }

  if (status === 408 || status === 504) {
    return new TimeoutError(provider, 30000, { body });
  }

  return new ProviderError(
    body?.error?.message || 'Unknown provider error',
    provider,
    status,
    status >= 500,
    { body }
  );
}
