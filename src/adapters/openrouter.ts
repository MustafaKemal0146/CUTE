/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  OpenRouter Adapter - Unified API for hundreds of AI models                   ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Updated: January 2026 - Extended model support with free & paid tiers       ║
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
// OpenRouter Model Definitions - January 2026
// ═══════════════════════════════════════════════════════════════════════════════

export interface OpenRouterModelInfo {
  id: string;
  name: string;
  description: string;
  contextWindow: number;
  maxOutputTokens: number;
  category: 'free' | 'budget' | 'standard' | 'premium';
  isFree: boolean;
  provider: string;
  pricing?: {
    inputPerMillion: number;
    outputPerMillion: number;
  };
}

export const OPENROUTER_MODELS: OpenRouterModelInfo[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 🆓 FREE MODELS - No cost per token
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'xiaomi/mimo-v2-flash:free',
    name: 'MiMo-V2-Flash',
    description: '#1 Open Source - 262K context',
    contextWindow: 262000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Xiaomi',
  },
  {
    id: 'allenai/olmo-3.1-32b-think:free',
    name: 'Olmo 3.1 32B Think',
    description: 'Deep reasoning - 66K context',
    contextWindow: 66000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Allen AI',
  },
  {
    id: 'nvidia/nemotron-3-nano-30b-a3b:free',
    name: 'Nemotron 3 Nano 30B',
    description: 'Agentic AI - 256K context',
    contextWindow: 256000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'NVIDIA',
  },
  {
    id: 'mistralai/devstral-2-2512:free',
    name: 'Devstral 2',
    description: 'Agentic coding - 262K context',
    contextWindow: 262000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Mistral AI',
  },
  {
    id: 'nex-agi/deepseek-v3.1-nex-n1:free',
    name: 'DeepSeek V3.1 Nex N1',
    description: 'Agent autonomy - 131K context',
    contextWindow: 131000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Nex AGI',
  },
  {
    id: 'arcee-ai/trinity-mini:free',
    name: 'Trinity Mini',
    description: 'MoE 26B - 131K context',
    contextWindow: 131000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Arcee AI',
  },
  {
    id: 'google/gemini-2.0-flash-exp:free',
    name: 'Gemini 2.0 Flash',
    description: 'Google experimental - Free tier',
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Google',
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct:free',
    name: 'Llama 3.3 70B',
    description: 'Meta latest - Free tier',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Meta',
  },
  {
    id: 'qwen/qwen-2.5-72b-instruct:free',
    name: 'Qwen 2.5 72B',
    description: 'Alibaba best - Free tier',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    category: 'free',
    isFree: true,
    provider: 'Alibaba',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // 💰 BUDGET MODELS - Very low cost
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'bytedance-seed/seed-1.6-flash',
    name: 'Seed 1.6 Flash',
    description: 'Ultra fast - $0.075/M input',
    contextWindow: 262000,
    maxOutputTokens: 8192,
    category: 'budget',
    isFree: false,
    provider: 'ByteDance',
    pricing: { inputPerMillion: 0.075, outputPerMillion: 0.3 },
  },
  {
    id: 'mistralai/mistral-small-creative',
    name: 'Mistral Small Creative',
    description: 'Creative writing - $0.10/M input',
    contextWindow: 33000,
    maxOutputTokens: 8192,
    category: 'budget',
    isFree: false,
    provider: 'Mistral AI',
    pricing: { inputPerMillion: 0.1, outputPerMillion: 0.3 },
  },
  {
    id: 'openai/gpt-4o-mini',
    name: 'GPT-4o Mini',
    description: 'Fast & cheap - $0.15/M input',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    category: 'budget',
    isFree: false,
    provider: 'OpenAI',
    pricing: { inputPerMillion: 0.15, outputPerMillion: 0.6 },
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct',
    name: 'Llama 3.3 70B',
    description: 'Meta latest - $0.10/M input',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    category: 'budget',
    isFree: false,
    provider: 'Meta',
    pricing: { inputPerMillion: 0.1, outputPerMillion: 0.2 },
  },
  {
    id: 'deepseek/deepseek-chat',
    name: 'DeepSeek Chat',
    description: 'Cost effective - $0.14/M input',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    category: 'budget',
    isFree: false,
    provider: 'DeepSeek',
    pricing: { inputPerMillion: 0.14, outputPerMillion: 0.28 },
  },
  {
    id: 'qwen/qwen-2.5-72b-instruct',
    name: 'Qwen 2.5 72B',
    description: 'Alibaba best - $0.15/M input',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    category: 'budget',
    isFree: false,
    provider: 'Alibaba',
    pricing: { inputPerMillion: 0.15, outputPerMillion: 0.3 },
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // 💎 STANDARD MODELS - Good value
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'bytedance-seed/seed-1.6',
    name: 'Seed 1.6',
    description: 'Multimodal - $0.25/M input',
    contextWindow: 262000,
    maxOutputTokens: 8192,
    category: 'standard',
    isFree: false,
    provider: 'ByteDance',
    pricing: { inputPerMillion: 0.25, outputPerMillion: 1 },
  },
  {
    id: 'minimax/minimax-m2.1',
    name: 'MiniMax M2.1',
    description: 'Coding optimized - $0.30/M input',
    contextWindow: 205000,
    maxOutputTokens: 8192,
    category: 'standard',
    isFree: false,
    provider: 'MiniMax',
    pricing: { inputPerMillion: 0.3, outputPerMillion: 1.2 },
  },
  {
    id: 'z-ai/glm-4.7',
    name: 'GLM 4.7',
    description: 'Programming - $0.40/M input',
    contextWindow: 203000,
    maxOutputTokens: 8192,
    category: 'standard',
    isFree: false,
    provider: 'Zhipu AI',
    pricing: { inputPerMillion: 0.4, outputPerMillion: 1.6 },
  },
  {
    id: 'google/gemini-3-flash-preview',
    name: 'Gemini 3 Flash Preview',
    description: 'Near Pro level - $0.50/M input',
    contextWindow: 1000000,
    maxOutputTokens: 32768,
    category: 'standard',
    isFree: false,
    provider: 'Google',
    pricing: { inputPerMillion: 0.5, outputPerMillion: 2 },
  },
  {
    id: 'mistralai/mistral-large',
    name: 'Mistral Large',
    description: 'Mistral flagship - $2/M input',
    contextWindow: 128000,
    maxOutputTokens: 8192,
    category: 'standard',
    isFree: false,
    provider: 'Mistral AI',
    pricing: { inputPerMillion: 2, outputPerMillion: 6 },
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // 👑 PREMIUM MODELS - Best quality
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'openai/gpt-4o',
    name: 'GPT-4o',
    description: 'OpenAI flagship - $2.50/M input',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    category: 'premium',
    isFree: false,
    provider: 'OpenAI',
    pricing: { inputPerMillion: 2.5, outputPerMillion: 10 },
  },
  {
    id: 'anthropic/claude-sonnet-4',
    name: 'Claude Sonnet 4',
    description: 'Anthropic latest - $3/M input',
    contextWindow: 200000,
    maxOutputTokens: 8192,
    category: 'premium',
    isFree: false,
    provider: 'Anthropic',
    pricing: { inputPerMillion: 3, outputPerMillion: 15 },
  },
  {
    id: 'anthropic/claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    description: 'Anthropic best - $3/M input',
    contextWindow: 200000,
    maxOutputTokens: 8192,
    category: 'premium',
    isFree: false,
    provider: 'Anthropic',
    pricing: { inputPerMillion: 3, outputPerMillion: 15 },
  },
  {
    id: 'openai/o1',
    name: 'o1',
    description: 'Advanced reasoning - $15/M input',
    contextWindow: 200000,
    maxOutputTokens: 100000,
    category: 'premium',
    isFree: false,
    provider: 'OpenAI',
    pricing: { inputPerMillion: 15, outputPerMillion: 60 },
  },
  {
    id: 'anthropic/claude-3-opus',
    name: 'Claude 3 Opus',
    description: 'Most capable - $15/M input',
    contextWindow: 200000,
    maxOutputTokens: 4096,
    category: 'premium',
    isFree: false,
    provider: 'Anthropic',
    pricing: { inputPerMillion: 15, outputPerMillion: 75 },
  },
];

export class OpenRouterAdapter implements IModelAdapter {
  private apiKey: string;
  private baseUrl = 'https://openrouter.ai/api/v1';
  private siteUrl: string;
  private siteName: string;

  constructor(apiKey: string, siteUrl = 'https://cute.ai', siteName = 'C.U.T.E Council') {
    this.apiKey = apiKey;
    this.siteUrl = siteUrl;
    this.siteName = siteName;
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const startTime = Date.now();

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'HTTP-Referer': this.siteUrl,
        'X-Title': this.siteName,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        temperature: request.config?.temperature ?? 0.7,
        top_p: request.config?.top_p ?? 1,
        max_tokens: request.config?.max_tokens,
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
      provider: 'openrouter',
      model: data.model,
      content: data.choices[0]?.message?.content || '',
      finish_reason: this.normalizeFinishReason(data.choices[0]?.finish_reason),
      usage: {
        prompt_tokens: data.usage?.prompt_tokens || 0,
        completion_tokens: data.usage?.completion_tokens || 0,
        total_tokens: data.usage?.total_tokens || 0,
      },
      function_calls: data.choices[0]?.message?.tool_calls?.map((tc: any) => ({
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
        'HTTP-Referer': this.siteUrl,
        'X-Title': this.siteName,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        temperature: request.config?.temperature ?? 0.7,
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
        // Skip comments (OpenRouter sends ping comments)
        if (line.startsWith(':')) continue;
        if (!line.startsWith('data: ')) continue;
        
        const data = line.slice(6).trim();
        if (data === '[DONE]') return;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices[0]?.delta?.content || '';
          if (delta) {
            yield {
              id: parsed.id,
              delta,
              finish_reason: parsed.choices[0]?.finish_reason,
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

  async listModels(): Promise<Array<{ id: string; name: string; context_length: number }>> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
      });
      
      if (!response.ok) return [];
      
      const data = await response.json() as any;
      return data.data?.map((m: any) => ({
        id: m.id,
        name: m.name || m.id,
        context_length: m.context_length || 4096,
      })) || [];
    } catch {
      return [];
    }
  }

  getProviderName(): Provider {
    return 'openrouter';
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

  private normalizeFinishReason(reason: string | null): 'stop' | 'length' | 'tool_calls' | 'content_filter' {
    switch (reason) {
      case 'stop':
      case 'end_turn':
        return 'stop';
      case 'length':
      case 'max_tokens':
        return 'length';
      case 'tool_calls':
      case 'function_call':
        return 'tool_calls';
      case 'content_filter':
        return 'content_filter';
      default:
        return 'stop';
    }
  }

  private createError(error: any, status: number): AdapterError {
    return {
      provider: 'openrouter',
      code: error.error?.code || 'UNKNOWN',
      message: error.error?.message || error.message || 'Unknown error',
      status,
      retryable: status === 429 || status >= 500,
      raw_error: error,
    };
  }

  private getModelInfo(modelId: string): OpenRouterModelInfo | undefined {
    return OPENROUTER_MODELS.find(m => m.id === modelId);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Static Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  static getAvailableModels(): OpenRouterModelInfo[] {
    return OPENROUTER_MODELS;
  }

  static getModelsByCategory(category: OpenRouterModelInfo['category']): OpenRouterModelInfo[] {
    return OPENROUTER_MODELS.filter(m => m.category === category);
  }

  static getFreeModels(): OpenRouterModelInfo[] {
    return OPENROUTER_MODELS.filter(m => m.isFree);
  }

  static getPaidModels(): OpenRouterModelInfo[] {
    return OPENROUTER_MODELS.filter(m => !m.isFree);
  }

  static getModelsByProvider(provider: string): OpenRouterModelInfo[] {
    return OPENROUTER_MODELS.filter(m => m.provider.toLowerCase() === provider.toLowerCase());
  }

  static getRecommendedModel(useCase: 'free' | 'budget' | 'quality' | 'balanced'): string {
    switch (useCase) {
      case 'free':
        return 'google/gemini-2.0-flash-exp:free';
      case 'budget':
        return 'openai/gpt-4o-mini';
      case 'quality':
        return 'anthropic/claude-sonnet-4';
      case 'balanced':
        return 'google/gemini-3-flash-preview';
      default:
        return 'google/gemini-2.0-flash-exp:free';
    }
  }

  static getBestFreeModel(): string {
    return 'google/gemini-2.0-flash-exp:free';
  }

  static getCheapestPaidModel(): string {
    return 'bytedance-seed/seed-1.6-flash';
  }

  static getMostCapableModel(): string {
    return 'anthropic/claude-3-opus';
  }
}
