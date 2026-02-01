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
 * ║  Core Type Definitions                                                        ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

// ═══════════════════════════════════════════════════════════════════════════════
// Provider Types
// ═══════════════════════════════════════════════════════════════════════════════

export type Provider = 'groq' | 'google' | 'openai' | 'openrouter';

// Groq Models - Updated January 2026
export type GroqModel = 
  | 'llama-3.3-70b-versatile' 
  | 'llama-3.1-8b-instant' 
  | 'qwen-qwq-32b'
  | 'llama-4-scout-17b-16e-instruct'
  | 'llama-4-maverick-17b-128e-instruct'
  | 'meta-llama/llama-guard-4-12b'
  | 'gpt-oss-20b-128k'
  | 'gpt-oss-120b-128k'
  | 'moonshotai/kimi-k2-instruct'
  | string; // Allow any model ID for flexibility

// Google Models - Updated January 2026 (includes Vertex AI compatible models)
export type GoogleModel = 
  // Gemini 3 Series (Latest)
  | 'gemini-3-pro'
  | 'gemini-3-flash'
  // Gemini 2.5 Series
  | 'gemini-2.5-pro'
  | 'gemini-2.5-pro-preview-06-05'
  | 'gemini-2.5-flash'
  | 'gemini-2.5-flash-preview-05-20'
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.5-flash-lite-preview-06-17'
  // Gemini 2.0 Series
  | 'gemini-2.0-flash'
  | 'gemini-2.0-flash-exp'
  | 'gemini-2.0-flash-lite'
  // Gemini 1.5 Series (Legacy but still supported)
  | 'gemini-1.5-pro'
  | 'gemini-1.5-flash'
  | 'gemini-1.5-flash-8b'
  // Specialized Models
  | 'gemini-2.5-pro-tts'           // Text-to-Speech
  | 'veo-3.1'                       // Video Generation
  | 'nano-banana'                   // Image Generation
  | 'nano-banana-pro'               // Image Generation Pro
  | 'gemini-robotics-er-1.5'        // Robotics
  | string;
export type OpenAIModel = 
  // GPT-4o Series
  | 'gpt-4o'
  | 'gpt-4o-2024-11-20'
  | 'gpt-4o-mini'
  | 'gpt-4o-mini-2024-07-18'
  // o-Series (Reasoning)
  | 'o1'
  | 'o1-preview'
  | 'o1-mini'
  | 'o3'
  | 'o3-mini'
  // GPT-4 Turbo (Legacy)
  | 'gpt-4-turbo'
  | 'gpt-4-turbo-preview'
  | 'gpt-4'
  // GPT-3.5 (Budget)
  | 'gpt-3.5-turbo'
  | string;

// OpenRouter supports hundreds of models - use string for flexibility
export type OpenRouterModel = 
  // Free Models
  | 'google/gemini-2.0-flash-exp:free'
  | 'meta-llama/llama-3.3-70b-instruct:free'
  | 'qwen/qwen-2.5-72b-instruct:free'
  | 'xiaomi/mimo-v2-flash:free'
  | 'mistralai/devstral-2-2512:free'
  | 'nvidia/nemotron-3-nano-30b-a3b:free'
  | 'allenai/olmo-3.1-32b-think:free'
  | 'nex-agi/deepseek-v3.1-nex-n1:free'
  | 'arcee-ai/trinity-mini:free'
  // Budget Models
  | 'openai/gpt-4o-mini'
  | 'bytedance-seed/seed-1.6-flash'
  | 'mistralai/mistral-small-creative'
  | 'meta-llama/llama-3.3-70b-instruct'
  | 'deepseek/deepseek-chat'
  | 'qwen/qwen-2.5-72b-instruct'
  // Standard Models
  | 'bytedance-seed/seed-1.6'
  | 'minimax/minimax-m2.1'
  | 'z-ai/glm-4.7'
  | 'google/gemini-3-flash-preview'
  | 'mistralai/mistral-large'
  // Premium Models
  | 'openai/gpt-4o'
  | 'openai/o1'
  | 'anthropic/claude-sonnet-4'
  | 'anthropic/claude-3.5-sonnet'
  | 'anthropic/claude-3-opus'
  | string;

export type ModelId = GroqModel | GoogleModel | OpenAIModel | OpenRouterModel | string;

// ═══════════════════════════════════════════════════════════════════════════════
// Message Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface Message {
  role: 'system' | 'user' | 'assistant' | 'function';
  content: string;
  name?: string;
  function_call?: FunctionCall;
}

export interface FunctionDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, {
      type: string;
      description: string;
      enum?: string[];
    }>;
    required: string[];
  };
}

export interface FunctionCall {
  name: string;
  arguments: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Generation Config
// ═══════════════════════════════════════════════════════════════════════════════

export interface GenerationConfig {
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  stop?: string[];
  stream?: boolean;
  tools?: FunctionDefinition[];
  tool_choice?: 'auto' | 'none' | 'required' | { type: 'function'; function: { name: string } };
}

// ═══════════════════════════════════════════════════════════════════════════════
// LLM Request/Response Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface LLMRequest {
  provider: Provider;
  model: ModelId;
  messages: Message[];
  config?: GenerationConfig;
  enableSearchGrounding?: boolean;
}

export interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  cached_tokens?: number;
}

export interface LLMResponse {
  id: string;
  provider: Provider;
  model: string;
  content: string;
  finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter';
  usage: TokenUsage;
  function_calls?: FunctionCall[];
  latency_ms: number;
  raw_response?: unknown;
}

export interface StreamChunk {
  id: string;
  delta: string;
  finish_reason?: string;
  usage?: Partial<TokenUsage>;
}

export interface AdapterError {
  provider: Provider;
  code: string;
  message: string;
  status?: number;
  retryable: boolean;
  raw_error?: unknown;
}


// ═══════════════════════════════════════════════════════════════════════════════
// Agent and Persona Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface AgentPersona {
  id: string;
  name: string;
  provider: Provider;
  model: ModelId;
  system_prompt: string;
  parameters: {
    temperature: number;
    top_p?: number;
    max_tokens?: number;
  };
  metadata?: {
    prime_directive: string;
    methodology: string;
    tone: string;
    conflict_rules?: string;
  };
}

export type BuiltInPersona = 
  | 'architect'
  | 'devils_advocate'
  | 'visionary'
  | 'pragmatist'
  | 'moderator';

export interface Agent {
  id: string;
  persona: AgentPersona;
  session_id: string;
  status: 'idle' | 'thinking' | 'complete' | 'error';
  current_phase: SwarmPhase;
}

export interface CouncilTemplate {
  template_id: string;
  name: string;
  description: string;
  difficulty_level: 'Easy' | 'Standard' | 'Hardcore';
  agents: AgentPersona[];
  output_format: {
    sections: string[];
    tone: string;
  };
  version: number;
  created_at: Date;
  updated_at: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Swarm Protocol Types
// ═══════════════════════════════════════════════════════════════════════════════

export type SwarmPhase = 
  | 'PHASE_A_POLLINATION'
  | 'PHASE_B_BUZZ'
  | 'PHASE_C_GROUNDING'
  | 'PHASE_D_ROYAL_JELLY'
  | 'COMPLETED'
  | 'FAILED';

export interface InitialPosition {
  id: string;
  agent_id: string;
  content: string;
  timestamp: Date;
  token_usage: TokenUsage;
  latency_ms: number;
}

export interface Critique {
  id: string;
  reviewer_id: string;
  target_id: string;
  target_position_id: string;
  fallacies: Array<{
    type: string;
    description: string;
    quote: string;
  }>;
  missed_risks: Array<{
    category: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }>;
  severity_score: number;
  timestamp: Date;
  token_usage: TokenUsage;
}

export interface RefinedPosition {
  id: string;
  agent_id: string;
  original_position_id: string;
  critique_ids: string[];
  updated_content: string;
  pivot_decision: 'hold' | 'pivot' | 'partial_pivot';
  pivot_justification: string;
  confidence_delta: number;
  facts_verified?: Array<{
    claim: string;
    verified: boolean;
    source?: string;
  }>;
  timestamp: Date;
  token_usage: TokenUsage;
}

export interface FinalVerdict {
  id: string;
  session_id: string;
  decision: string;
  confidence_score: number;
  confidence_level: 'Very Low' | 'Low' | 'Medium' | 'High' | 'Very High';
  risk_analysis: {
    identified_risks: Array<{
      category: string;
      description: string;
      likelihood: 'low' | 'medium' | 'high';
      impact: 'low' | 'medium' | 'high' | 'critical';
      mitigation: string;
    }>;
    overall_risk_level: 'low' | 'medium' | 'high' | 'critical';
  };
  dissenting_opinions: Array<{
    agent_id: string;
    agent_name: string;
    position: string;
    supporting_arguments: string[];
  }>;
  action_items: Array<{
    priority: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    owner?: string;
    deadline?: string;
  }>;
  synthesis_reasoning: string;
  timestamp: Date;
  token_usage: TokenUsage;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Session State Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface SwarmState {
  session_id: string;
  template_id: string;
  problem_statement: string;
  stage: SwarmPhase;
  agents: Agent[];
  artifacts: {
    initial_positions: InitialPosition[];
    critiques: Critique[];
    refined_positions: RefinedPosition[];
    final_verdict?: FinalVerdict;
  };
  timeline: Array<{
    phase: SwarmPhase;
    started_at: Date;
    completed_at?: Date;
    duration_ms?: number;
  }>;
  total_token_usage: TokenUsage;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
  error?: {
    phase: SwarmPhase;
    agent_id?: string;
    message: string;
    recoverable: boolean;
  };
}

export interface CreateSessionRequest {
  template_id: string;
  problem_statement: string;
  user_id: string;
  metadata?: Record<string, string>;
}

export interface SessionQueryFilters {
  template_id?: string;
  user_id?: string;
  status?: SwarmPhase[];
  confidence_min?: number;
  confidence_max?: number;
  created_after?: Date;
  created_before?: Date;
  limit?: number;
  offset?: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Serialization Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface SerializedData<T> {
  version: string;
  type: string;
  data: T;
  serialized_at: string;
}
