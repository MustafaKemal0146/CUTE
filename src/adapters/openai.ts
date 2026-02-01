/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  OpenAI Adapter - GPT-4o, o1, o3 for Superior Synthesis                       ║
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
  Message,
  Provider 
} from '../types';
import type { IModelAdapter } from './types';

// ═══════════════════════════════════════════════════════════════════════════════
// OpenAI Model Definitions - January 2026
// ═══════════════════════════════════════════════════════════════════════════════

export interface OpenAIModelInfo {
  id: string;
  name: string;
  description: string;
  contextWindow: number;
  maxOutputTokens: number;
  category: 'flagship' | 'fast' | 'reasoning' | 'legacy';
  supportsStreaming: boolean;
  pricing?: {
    inputPerMillion: number;
    outputPerMillion: number;
  };
}

export const OPENAI_MODELS: OpenAIModelInfo[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // GPT-4o Series - Flagship
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    description: 'Most capable multimodal model',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    category: 'flagship',
    supportsStreaming: true,
    pricing: { inputPerMillion: 2.5, outputPerMillion: 10 },
  },
  {
    id: 'gpt-4o-2024-11-20',
    name: 'GPT-4o (Nov 2024)',
    description: 'Latest GPT-4o snapshot',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    category: 'flagship',
    supportsStreaming: true,
    pricing: { inputPerMillion: 2.5, outputPerMillion: 10 },
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    description: 'Fast & affordable for simple tasks',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    category: 'fast',
    supportsStreaming: true,
    pricing: { inputPerMillion: 0.15, outputPerMillion: 0.6 },
  },
  {
    id: 'gpt-4o-mini-2024-07-18',
    name: 'GPT-4o Mini (Jul 2024)',
    description: 'Stable mini snapshot',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    category: 'fast',
    supportsStreaming: true,
    pricing: { inputPerMillion: 0.15, outputPerMillion: 0.6 },
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // o-Series - Reasoning Models
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'o1',
    name: 'o1',
    description: 'Advanced reasoning model',
    contextWindow: 200000,
    maxOutputTokens: 100000,
    category: 'reasoning',
    supportsStreaming: false,
    pricing: { inputPerMillion: 15, outputPerMillion: 60 },
  },
  {
    id: 'o1-preview',
    name: 'o1 Preview',
    description: 'Preview of o1 reasoning',
    contextWindow: 128000,
    maxOutputTokens: 32768,
    category: 'reasoning',
    supportsStreaming: false,
    pricing: { inputPerMillion: 15, outputPerMillion: 60 },
  },
  {
    id: 'o1-mini',
    name: 'o1 Mini',
    description: 'Faster reasoning model',
    contextWindow: 128000,
    maxOutputTokens: 65536,
    category: 'reasoning',
    supportsStreaming: false,
    pricing: { inputPerMillion: 3, outputPerMillion: 12 },
  },
  {
    id: 'o3',
    name: 'o3',
    description: 'Most advanced reasoning',
    contextWindow: 200000,
    maxOutputTokens: 100000,
    category: 'reasoning',
    supportsStreaming: false,
    pricing: { inputPerMillion: 20, outputPerMillion: 80 },
  },
  {
    id: 'o3-mini',
    name: 'o3 Mini',
    description: 'Efficient advanced reasoning',
    contextWindow: 200000,
    maxOutputTokens: 100000,
    category: 'reasoning',
    supportsStreaming: false,
    pricing: { inputPerMillion: 1.1, outputPerMillion: 4.4 },
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // GPT-4 Turbo - Legacy but Stable
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    description: 'Previous generation flagship',
    contextWindow: 128000,
    maxOutputTokens: 4096,
    category: 'legacy',
    supportsStreaming: true,
    pricing: { inputPerMillion: 10, outputPerMillion: 30 },
  },
  {
    id: 'gpt-4-turbo-preview',
    name: 'GPT-4 Turbo Preview',
    description: 'Preview snapshot',
    contextWindow: 128000,
    maxOutputTokens: 4096,
    category: 'legacy',
    supportsStreaming: true,
    pricing: { inputPerMillion: 10, outputPerMillion: 30 },
  },
  {
    id: 'gpt-4',
    name: 'GPT-4',
    description: 'Original GPT-4',
    contextWindow: 8192,
    maxOutputTokens: 4096,
    category: 'legacy',
    supportsStreaming: true,
    pricing: { inputPerMillion: 30, outputPerMillion: 60 },
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // GPT-3.5 - Budget Option
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    description: 'Fast & very cheap',
    contextWindow: 16385,
    maxOutputTokens: 4096,
    category: 'fast',
    supportsStreaming: true,
    pricing: { inputPerMillion: 0.5, outputPerMillion: 1.5 },
  },
];

export class OpenAIAdapter implements IModelAdapter {
  private apiKey: string;
  private baseUrl = 'https://api.openai.com/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const startTime = Date.now();

    const response = await fetch(`${this.baseUrl}/responses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        input: this.transformToInput(request.messages),
        instructions: this.extractSystemPrompt(request.messages),
        temperature: request.config?.temperature ?? 1,
        top_p: request.config?.top_p ?? 1,
        max_output_tokens: request.config?.max_tokens,
        store: true,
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

    const textContent = data.output
      ?.filter((o: any) => o.type === 'message')
      ?.flatMap((o: any) => o.content)
      ?.filter((c: any) => c.type === 'output_text')
      ?.map((c: any) => c.text)
      ?.join('') || '';

    return {
      id: data.id,
      provider: 'openai',
      model: data.model,
      content: textContent,
      finish_reason: data.status === 'completed' ? 'stop' : 'length',
      usage: {
        prompt_tokens: data.usage?.input_tokens || 0,
        completion_tokens: data.usage?.output_tokens || 0,
        total_tokens: data.usage?.total_tokens || 0,
        cached_tokens: data.usage?.input_tokens_details?.cached_tokens,
      },
      latency_ms: latency,
      raw_response: data,
    };
  }

  async *generateStream(request: LLMRequest): AsyncGenerator<StreamChunk> {
    const response = await fetch(`${this.baseUrl}/responses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        input: this.transformToInput(request.messages),
        instructions: this.extractSystemPrompt(request.messages),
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
          if (parsed.type === 'response.output_text.delta') {
            yield {
              id: parsed.response_id,
              delta: parsed.delta || '',
              finish_reason: undefined,
            };
          }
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
    return 'openai';
  }

  private transformToInput(messages: Message[]): any[] {
    return messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role,
        content: m.content,
      }));
  }

  private extractSystemPrompt(messages: Message[]): string | undefined {
    return messages.find(m => m.role === 'system')?.content;
  }

  private transformTool(tool: FunctionDefinition) {
    return {
      type: 'function',
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    };
  }

  private createError(error: any, status: number): AdapterError {
    return {
      provider: 'openai',
      code: error.error?.code || 'UNKNOWN',
      message: error.error?.message || 'Unknown error',
      status,
      retryable: status === 429 || status >= 500,
      raw_error: error,
    };
  }

  private getModelInfo(modelId: string): OpenAIModelInfo | undefined {
    return OPENAI_MODELS.find(m => m.id === modelId);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Static Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  static getAvailableModels(): OpenAIModelInfo[] {
    return OPENAI_MODELS;
  }

  static getModelsByCategory(category: OpenAIModelInfo['category']): OpenAIModelInfo[] {
    return OPENAI_MODELS.filter(m => m.category === category);
  }

  static getRecommendedModel(useCase: 'speed' | 'quality' | 'reasoning' | 'balanced'): string {
    switch (useCase) {
      case 'speed':
        return 'gpt-4o-mini';
      case 'quality':
        return 'gpt-4o';
      case 'reasoning':
        return 'o1';
      case 'balanced':
        return 'gpt-4o';
      default:
        return 'gpt-4o';
    }
  }

  static getCheapestModel(): string {
    return 'gpt-4o-mini';
  }

  static getMostCapableModel(): string {
    return 'o3';
  }
}
