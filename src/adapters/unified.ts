/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Unified Model Adapter Factory                                                ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import type { LLMRequest, LLMResponse, StreamChunk, Provider, AdapterError } from '../types';
import type { IModelAdapter, RetryConfig } from './types';
import { DEFAULT_RETRY_CONFIG } from './types';
import { GroqAdapter } from './groq';
import { GoogleAdapter } from './google';
import { OpenAIAdapter } from './openai';
import { OpenRouterAdapter } from './openrouter';

export interface UnifiedAdapterConfig {
  groqApiKey?: string;
  googleApiKey?: string;
  openaiApiKey?: string;
  openrouterApiKey?: string;
  retryConfig?: Partial<RetryConfig>;
}

export class UnifiedModelAdapter {
  private adapters: Map<Provider, IModelAdapter> = new Map();
  private retryConfig: RetryConfig;

  constructor(config: UnifiedAdapterConfig) {
    this.retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config.retryConfig };

    if (config.groqApiKey) {
      this.adapters.set('groq', new GroqAdapter(config.groqApiKey));
    }
    if (config.googleApiKey) {
      this.adapters.set('google', new GoogleAdapter(config.googleApiKey));
    }
    if (config.openaiApiKey) {
      this.adapters.set('openai', new OpenAIAdapter(config.openaiApiKey));
    }
    if (config.openrouterApiKey) {
      this.adapters.set('openrouter', new OpenRouterAdapter(config.openrouterApiKey));
    }
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const adapter = this.getAdapter(request.provider);
    return this.withRetry(() => adapter.generate(request));
  }

  async *generateStream(request: LLMRequest): AsyncGenerator<StreamChunk> {
    const adapter = this.getAdapter(request.provider);
    yield* adapter.generateStream(request);
  }

  async validateAllProviders(): Promise<Record<Provider, boolean>> {
    const results: Record<Provider, boolean> = {
      groq: false,
      google: false,
      openai: false,
      openrouter: false,
    };

    for (const [provider, adapter] of this.adapters) {
      results[provider] = await adapter.validateConfig();
    }

    return results;
  }

  hasProvider(provider: Provider): boolean {
    return this.adapters.has(provider);
  }

  getConfiguredProviders(): Provider[] {
    return Array.from(this.adapters.keys());
  }

  private getAdapter(provider: Provider): IModelAdapter {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Provider ${provider} not configured`);
    }
    return adapter;
  }

  async withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt < this.retryConfig.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error: any) {
        lastError = error;

        const isRetryable = this.isRetryableError(error);
        if (!isRetryable) throw error;

        const delay = this.calculateDelay(attempt);
        await this.sleep(delay);
      }
    }

    throw lastError;
  }

  private isRetryableError(error: any): boolean {
    if ('retryable' in error) {
      return error.retryable;
    }
    return false;
  }

  calculateDelay(attempt: number): number {
    const delay = this.retryConfig.baseDelay * Math.pow(2, attempt);
    return Math.min(delay, this.retryConfig.maxDelay);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
