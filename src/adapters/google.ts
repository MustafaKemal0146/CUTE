/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Google GenAI Adapter - Gemini with Search Grounding + Vertex AI Support      ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Updated: January 2026 - Added Gemini 3, 2.5 series and Vertex AI support    ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import { GoogleGenAI } from '@google/genai';
import type { 
  LLMRequest, 
  LLMResponse, 
  StreamChunk, 
  Message,
  Provider 
} from '../types';
import type { IModelAdapter } from './types';

// ═══════════════════════════════════════════════════════════════════════════════
// Google Model Definitions - January 2026
// ═══════════════════════════════════════════════════════════════════════════════

export interface GoogleModelInfo {
  id: string;
  name: string;
  description: string;
  contextWindow: number;
  maxOutputTokens: number;
  supportsSearchGrounding: boolean;
  supportsStreaming: boolean;
  category: 'flagship' | 'balanced' | 'fast' | 'specialized';
  pricing?: {
    inputPerMillion: number;
    outputPerMillion: number;
  };
}

export const GOOGLE_MODELS: GoogleModelInfo[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // Gemini 3 Series - Latest & Most Intelligent
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gemini-3-pro',
    name: 'Gemini 3 Pro',
    description: 'Most intelligent model - best for multimodal understanding & reasoning',
    contextWindow: 2000000,
    maxOutputTokens: 65536,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'flagship',
  },
  {
    id: 'gemini-3-flash',
    name: 'Gemini 3 Flash',
    description: 'Frontier-class performance at fraction of cost',
    contextWindow: 1000000,
    maxOutputTokens: 32768,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'balanced',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // Gemini 2.5 Series - Powerful Reasoning
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    description: 'Powerful reasoning - excels at coding & complex tasks',
    contextWindow: 1000000,
    maxOutputTokens: 65536,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'flagship',
  },
  {
    id: 'gemini-2.5-pro-preview-06-05',
    name: 'Gemini 2.5 Pro Preview',
    description: 'Latest preview with enhanced capabilities',
    contextWindow: 1000000,
    maxOutputTokens: 65536,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'flagship',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    description: 'Most balanced - 1M context window',
    contextWindow: 1000000,
    maxOutputTokens: 32768,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'balanced',
  },
  {
    id: 'gemini-2.5-flash-preview-05-20',
    name: 'Gemini 2.5 Flash Preview',
    description: 'Latest flash preview',
    contextWindow: 1000000,
    maxOutputTokens: 32768,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'balanced',
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    description: 'Fastest & most cost-efficient for high-frequency tasks',
    contextWindow: 1000000,
    maxOutputTokens: 16384,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'fast',
  },
  {
    id: 'gemini-2.5-flash-lite-preview-06-17',
    name: 'Gemini 2.5 Flash-Lite Preview',
    description: 'Latest lite preview',
    contextWindow: 1000000,
    maxOutputTokens: 16384,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'fast',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // Gemini 2.0 Series - Fast & Efficient
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    description: 'Fast multimodal model',
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'fast',
  },
  {
    id: 'gemini-2.0-flash-exp',
    name: 'Gemini 2.0 Flash Experimental',
    description: 'Experimental features enabled',
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'fast',
  },
  {
    id: 'gemini-2.0-flash-lite',
    name: 'Gemini 2.0 Flash-Lite',
    description: 'Ultra-fast for simple tasks',
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsSearchGrounding: false,
    supportsStreaming: true,
    category: 'fast',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // Gemini 1.5 Series - Legacy but Stable
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    description: 'Stable production model',
    contextWindow: 2000000,
    maxOutputTokens: 8192,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'flagship',
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    description: 'Fast & reliable',
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsSearchGrounding: true,
    supportsStreaming: true,
    category: 'fast',
  },
  {
    id: 'gemini-1.5-flash-8b',
    name: 'Gemini 1.5 Flash 8B',
    description: 'Smallest & fastest',
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsSearchGrounding: false,
    supportsStreaming: true,
    category: 'fast',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // Specialized Models
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'gemini-2.5-pro-tts',
    name: 'Gemini 2.5 Pro TTS',
    description: 'Native text-to-speech capabilities',
    contextWindow: 32768,
    maxOutputTokens: 8192,
    supportsSearchGrounding: false,
    supportsStreaming: true,
    category: 'specialized',
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// Google Adapter Configuration
// ═══════════════════════════════════════════════════════════════════════════════

export interface GoogleAdapterConfig {
  apiKey: string;
  useVertexAI?: boolean;
  vertexProject?: string;
  vertexLocation?: string;
  defaultModel?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Google Adapter Implementation
// ═══════════════════════════════════════════════════════════════════════════════

export class GoogleAdapter implements IModelAdapter {
  private ai: GoogleGenAI;
  private config: GoogleAdapterConfig;
  private useVertexAI: boolean;

  constructor(apiKeyOrConfig: string | GoogleAdapterConfig) {
    if (typeof apiKeyOrConfig === 'string') {
      this.config = { apiKey: apiKeyOrConfig };
    } else {
      this.config = apiKeyOrConfig;
    }
    
    this.useVertexAI = this.config.useVertexAI || false;
    
    // Initialize Google GenAI client
    // For Vertex AI, the library handles authentication via GOOGLE_APPLICATION_CREDENTIALS
    if (this.useVertexAI && this.config.vertexProject) {
      this.ai = new GoogleGenAI({
        vertexai: true,
        project: this.config.vertexProject,
        location: this.config.vertexLocation || 'us-central1',
      } as any);
    } else {
      this.ai = new GoogleGenAI({ apiKey: this.config.apiKey });
    }
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const startTime = Date.now();
    const modelInfo = this.getModelInfo(request.model);

    const config: any = {
      temperature: request.config?.temperature ?? 1,
      topP: request.config?.top_p ?? 1,
      maxOutputTokens: request.config?.max_tokens || modelInfo?.maxOutputTokens || 8192,
      stopSequences: request.config?.stop,
    };

    // Add search grounding if enabled and model supports it
    if (request.enableSearchGrounding && modelInfo?.supportsSearchGrounding !== false) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await this.ai.models.generateContent({
      model: request.model,
      contents: this.transformMessages(request.messages),
      config,
    });

    const latency = Date.now() - startTime;

    return {
      id: `google-${Date.now()}`,
      provider: 'google',
      model: request.model,
      content: response.text || '',
      finish_reason: 'stop',
      usage: {
        prompt_tokens: response.usageMetadata?.promptTokenCount || 0,
        completion_tokens: response.usageMetadata?.candidatesTokenCount || 0,
        total_tokens: response.usageMetadata?.totalTokenCount || 0,
      },
      latency_ms: latency,
      raw_response: response,
    };
  }

  async *generateStream(request: LLMRequest): AsyncGenerator<StreamChunk> {
    const modelInfo = this.getModelInfo(request.model);
    
    const config: any = {
      temperature: request.config?.temperature ?? 1,
      topP: request.config?.top_p ?? 1,
      maxOutputTokens: request.config?.max_tokens || modelInfo?.maxOutputTokens || 8192,
    };

    // Add search grounding if enabled
    if (request.enableSearchGrounding && modelInfo?.supportsSearchGrounding !== false) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await this.ai.models.generateContentStream({
      model: request.model,
      contents: this.transformMessages(request.messages),
      config,
    });

    for await (const chunk of response) {
      yield {
        id: `google-stream-${Date.now()}`,
        delta: chunk.text || '',
        finish_reason: undefined,
      };
    }
  }

  async validateConfig(): Promise<boolean> {
    try {
      // Use a fast model for validation
      const response = await this.ai.models.generateContent({
        model: this.config.defaultModel || 'gemini-2.5-flash',
        contents: 'Say "OK" if you can hear me.',
      });
      return !!response.text;
    } catch (error) {
      console.error('Google API validation failed:', error);
      return false;
    }
  }

  getProviderName(): Provider {
    return 'google';
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  private getModelInfo(modelId: string): GoogleModelInfo | undefined {
    return GOOGLE_MODELS.find(m => m.id === modelId);
  }

  private transformMessages(messages: Message[]): string | any[] {
    const systemMessage = messages.find(m => m.role === 'system');
    const otherMessages = messages.filter(m => m.role !== 'system');

    if (otherMessages.length === 1 && otherMessages[0]?.role === 'user') {
      const prefix = systemMessage ? `${systemMessage.content}\n\n` : '';
      return prefix + (otherMessages[0]?.content || '');
    }

    const contents: any[] = [];
    
    if (systemMessage) {
      contents.push({
        role: 'user',
        parts: [{ text: `System Instructions: ${systemMessage.content}` }],
      });
      contents.push({
        role: 'model',
        parts: [{ text: 'Understood. I will follow these instructions.' }],
      });
    }

    for (const msg of otherMessages) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }

    return contents;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Static Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  static getAvailableModels(): GoogleModelInfo[] {
    return GOOGLE_MODELS;
  }

  static getModelsByCategory(category: GoogleModelInfo['category']): GoogleModelInfo[] {
    return GOOGLE_MODELS.filter(m => m.category === category);
  }

  static getRecommendedModel(useCase: 'reasoning' | 'fast' | 'balanced' | 'grounding'): string {
    switch (useCase) {
      case 'reasoning':
        return 'gemini-2.5-pro';
      case 'fast':
        return 'gemini-2.5-flash-lite';
      case 'balanced':
        return 'gemini-2.5-flash';
      case 'grounding':
        return 'gemini-2.5-flash'; // Best for search grounding
      default:
        return 'gemini-2.5-flash';
    }
  }
}
