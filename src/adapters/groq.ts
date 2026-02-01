/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Groq Adapter - Ultra-fast inference with Llama, Qwen, and more               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Updated: January 2026 - Extended model support                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import type { 
  LLMRequest, 
  LLMResponse, 
  StreamChunk, 
  AdapterError,
  FunctionDefinition,
  Provider 
} from '../types';
import type { IModelAdapter } from './types';

// ═══════════════════════════════════════════════════════════════════════════════
// Groq Model Definitions - January 2026
// ═══════════════════════════════════════════════════════════════════════════════

export interface GroqModelInfo {
  id: string;
  name: string;
  description: string;
  contextWindow: number;
  maxOutputTokens: number;
  tokensPerSecond: number;
  category: 'flagship' | 'fast' | 'reasoning' | 'specialized';
  developer: string;
}

export const GROQ_MODELS: GroqModelInfo[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // Llama Series - Meta
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    description: '394 TPS - Most versatile, great for all tasks',
    contextWindow: 128000,
    maxOutputTokens: 32768,
    tokensPerSecond: 394,
    category: 'flagship',
    developer: 'Meta',
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B Instant',
    description: '840 TPS - Ultra fast for simple tasks',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    tokensPerSecond: 840,
    category: 'fast',
    developer: 'Meta',
  },
  {
    id: 'llama-4-scout-17b-16e-instruct',
    name: 'Llama 4 Scout 17Bx16E',
    description: '594 TPS - MoE architecture, efficient',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    tokensPerSecond: 594,
    category: 'flagship',
    developer: 'Meta',
  },
  {
    id: 'llama-4-maverick-17b-128e-instruct',
    name: 'Llama 4 Maverick 17Bx128E',
    description: '562 TPS - Large MoE, powerful',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    tokensPerSecond: 562,
    category: 'flagship',
    developer: 'Meta',
  },
  {
    id: 'meta-llama/llama-guard-4-12b',
    name: 'Llama Guard 4 12B',
    description: '325 TPS - Safety & moderation',
    contextWindow: 128000,
    maxOutputTokens: 4096,
    tokensPerSecond: 325,
    category: 'specialized',
    developer: 'Meta',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // Qwen Series - Alibaba
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'qwen-qwq-32b',
    name: 'Qwen QwQ 32B',
    description: '662 TPS - Strong reasoning',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    tokensPerSecond: 662,
    category: 'reasoning',
    developer: 'Alibaba',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // GPT-OSS Series - Open Source
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gpt-oss-20b-128k',
    name: 'GPT-OSS 20B',
    description: '1000 TPS - Cheapest, 128K context',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    tokensPerSecond: 1000,
    category: 'fast',
    developer: 'Open Source',
  },
  {
    id: 'gpt-oss-120b-128k',
    name: 'GPT-OSS 120B',
    description: '500 TPS - Powerful, 128K context',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    tokensPerSecond: 500,
    category: 'flagship',
    developer: 'Open Source',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // Other Models
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'moonshotai/kimi-k2-instruct',
    name: 'Kimi K2 1T',
    description: '200 TPS - Largest model, 1T params',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    tokensPerSecond: 200,
    category: 'flagship',
    developer: 'Moonshot AI',
  },
  {
    id: 'mixtral-8x7b-32768',
    name: 'Mixtral 8x7B',
    description: '575 TPS - MoE, balanced',
    contextWindow: 32768,
    maxOutputTokens: 8192,
    tokensPerSecond: 575,
    category: 'fast',
    developer: 'Mistral AI',
  },
];

export class GroqAdapter implements IModelAdapter {
  private apiKey: string;
  private baseUrl = 'https://api.groq.com/openai/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const startTime = Date.now();
    const modelInfo = this.getModelInfo(request.model);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        temperature: request.config?.temperature ?? 0.6,
        top_p: request.config?.top_p ?? 1,
        max_tokens: request.config?.max_tokens || modelInfo?.maxOutputTokens || 4096,
        stop: request.config?.stop,
        stream: false,
        tools: request.config?.tools?.map(this.transformTool),
        tool_choice: request.config?.tool_choice,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw this.createError(error, response.status);
    }

    const data = await response.json() as any;
    const latency = Date.now() - startTime;

    return {
      id: data.id,
      provider: 'groq',
      model: data.model,
      content: data.choices[0].message.content || '',
      finish_reason: data.choices[0].finish_reason,
      usage: {
        prompt_tokens: data.usage.prompt_tokens,
        completion_tokens: data.usage.completion_tokens,
        total_tokens: data.usage.total_tokens,
      },
      function_calls: data.choices[0].message.tool_calls?.map((tc: any) => ({
        name: tc.function.name,
        arguments: tc.function.arguments,
      })),
      latency_ms: latency,
      raw_response: data,
    };
  }

  async *generateStream(request: LLMRequest): AsyncGenerator<StreamChunk> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        temperature: request.config?.temperature ?? 0.6,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw this.createError(error, response.status);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) throw new Error('No response body');

    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') return;

        try {
          const parsed = JSON.parse(data);
          yield {
            id: parsed.id,
            delta: parsed.choices[0]?.delta?.content || '',
            finish_reason: parsed.choices[0]?.finish_reason,
          };
        } catch {
          // Skip malformed chunks
        }
      }
    }
  }

  async validateConfig(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  getProviderName(): Provider {
    return 'groq';
  }

  private getModelInfo(modelId: string): GroqModelInfo | undefined {
    return GROQ_MODELS.find(m => m.id === modelId);
  }

  private transformTool(tool: FunctionDefinition) {
    return {
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    };
  }

  private createError(error: any, status: number): AdapterError {
    return {
      provider: 'groq',
      code: error.error?.code || 'UNKNOWN',
      message: error.error?.message || 'Unknown error',
      status,
      retryable: status === 429 || status >= 500,
      raw_error: error,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Static Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  static getAvailableModels(): GroqModelInfo[] {
    return GROQ_MODELS;
  }

  static getModelsByCategory(category: GroqModelInfo['category']): GroqModelInfo[] {
    return GROQ_MODELS.filter(m => m.category === category);
  }

  static getFastestModel(): string {
    return GROQ_MODELS.reduce((fastest, m) => 
      m.tokensPerSecond > (GROQ_MODELS.find(x => x.id === fastest)?.tokensPerSecond || 0) ? m.id : fastest
    , GROQ_MODELS[0]?.id || 'llama-3.3-70b-versatile');
  }

  static getRecommendedModel(useCase: 'speed' | 'quality' | 'balanced'): string {
    switch (useCase) {
      case 'speed':
        return 'llama-3.1-8b-instant';
      case 'quality':
        return 'llama-3.3-70b-versatile';
      case 'balanced':
        return 'llama-3.3-70b-versatile';
      default:
        return 'llama-3.3-70b-versatile';
    }
  }
}
