/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Adapter Interface Types                                                      ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import type { LLMRequest, LLMResponse, StreamChunk, Provider } from '../types';

export interface IModelAdapter {
  generate(request: LLMRequest): Promise<LLMResponse>;
  generateStream(request: LLMRequest): AsyncGenerator<StreamChunk>;
  validateConfig(): Promise<boolean>;
  getProviderName(): Provider;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
};
