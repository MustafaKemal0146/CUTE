/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Serialization Utilities                                                      ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import { z } from 'zod';
import type { SerializedData } from '../types';

export const SCHEMA_VERSION = '1.0.0';

// ═══════════════════════════════════════════════════════════════════════════════
// Zod Schemas for Validation
// ═══════════════════════════════════════════════════════════════════════════════

export const TokenUsageSchema = z.object({
  prompt_tokens: z.number(),
  completion_tokens: z.number(),
  total_tokens: z.number(),
  cached_tokens: z.number().optional(),
});

export const MessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant', 'function']),
  content: z.string(),
  name: z.string().optional(),
  function_call: z.object({
    name: z.string(),
    arguments: z.string(),
  }).optional(),
});

export const AgentPersonaSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(['groq', 'google', 'openai']),
  model: z.string(),
  system_prompt: z.string(),
  parameters: z.object({
    temperature: z.number().min(0).max(2),
    top_p: z.number().min(0).max(1).optional(),
    max_tokens: z.number().optional(),
  }),
  metadata: z.object({
    prime_directive: z.string(),
    methodology: z.string(),
    tone: z.string(),
    conflict_rules: z.string().optional(),
  }).optional(),
});

export const InitialPositionSchema = z.object({
  id: z.string(),
  agent_id: z.string(),
  content: z.string(),
  timestamp: z.coerce.date(),
  token_usage: TokenUsageSchema,
  latency_ms: z.number(),
});

export const CritiqueSchema = z.object({
  id: z.string(),
  reviewer_id: z.string(),
  target_id: z.string(),
  target_position_id: z.string(),
  fallacies: z.array(z.object({
    type: z.string(),
    description: z.string(),
    quote: z.string(),
  })),
  missed_risks: z.array(z.object({
    category: z.string(),
    description: z.string(),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
  })),
  severity_score: z.number().min(0).max(100),
  timestamp: z.coerce.date(),
  token_usage: TokenUsageSchema,
});

export const RefinedPositionSchema = z.object({
  id: z.string(),
  agent_id: z.string(),
  original_position_id: z.string(),
  critique_ids: z.array(z.string()),
  updated_content: z.string(),
  pivot_decision: z.enum(['hold', 'pivot', 'partial_pivot']),
  pivot_justification: z.string(),
  confidence_delta: z.number().min(-100).max(100),
  facts_verified: z.array(z.object({
    claim: z.string(),
    verified: z.boolean(),
    source: z.string().optional(),
  })).optional(),
  timestamp: z.coerce.date(),
  token_usage: TokenUsageSchema,
});

export const FinalVerdictSchema = z.object({
  id: z.string(),
  session_id: z.string(),
  decision: z.string(),
  confidence_score: z.number().min(0).max(100),
  confidence_level: z.enum(['Very Low', 'Low', 'Medium', 'High', 'Very High']),
  risk_analysis: z.object({
    identified_risks: z.array(z.object({
      category: z.string(),
      description: z.string(),
      likelihood: z.enum(['low', 'medium', 'high']),
      impact: z.enum(['low', 'medium', 'high', 'critical']),
      mitigation: z.string(),
    })),
    overall_risk_level: z.enum(['low', 'medium', 'high', 'critical']),
  }),
  dissenting_opinions: z.array(z.object({
    agent_id: z.string(),
    agent_name: z.string(),
    position: z.string(),
    supporting_arguments: z.array(z.string()),
  })),
  action_items: z.array(z.object({
    priority: z.enum(['low', 'medium', 'high', 'critical']),
    description: z.string(),
    owner: z.string().optional(),
    deadline: z.string().optional(),
  })),
  synthesis_reasoning: z.string(),
  timestamp: z.coerce.date(),
  token_usage: TokenUsageSchema,
});

export const SwarmStateSchema = z.object({
  session_id: z.string(),
  template_id: z.string(),
  problem_statement: z.string(),
  stage: z.enum([
    'PHASE_A_POLLINATION',
    'PHASE_B_BUZZ',
    'PHASE_C_GROUNDING',
    'PHASE_D_ROYAL_JELLY',
    'COMPLETED',
    'FAILED',
  ]),
  agents: z.array(z.object({
    id: z.string(),
    persona: AgentPersonaSchema,
    session_id: z.string(),
    status: z.enum(['idle', 'thinking', 'complete', 'error']),
    current_phase: z.enum([
      'PHASE_A_POLLINATION',
      'PHASE_B_BUZZ',
      'PHASE_C_GROUNDING',
      'PHASE_D_ROYAL_JELLY',
      'COMPLETED',
      'FAILED',
    ]),
  })),
  artifacts: z.object({
    initial_positions: z.array(InitialPositionSchema),
    critiques: z.array(CritiqueSchema),
    refined_positions: z.array(RefinedPositionSchema),
    final_verdict: FinalVerdictSchema.optional(),
  }),
  timeline: z.array(z.object({
    phase: z.enum([
      'PHASE_A_POLLINATION',
      'PHASE_B_BUZZ',
      'PHASE_C_GROUNDING',
      'PHASE_D_ROYAL_JELLY',
      'COMPLETED',
      'FAILED',
    ]),
    started_at: z.coerce.date(),
    completed_at: z.coerce.date().optional(),
    duration_ms: z.number().optional(),
  })),
  total_token_usage: TokenUsageSchema,
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  completed_at: z.coerce.date().optional(),
  error: z.object({
    phase: z.enum([
      'PHASE_A_POLLINATION',
      'PHASE_B_BUZZ',
      'PHASE_C_GROUNDING',
      'PHASE_D_ROYAL_JELLY',
      'COMPLETED',
      'FAILED',
    ]),
    agent_id: z.string().optional(),
    message: z.string(),
    recoverable: z.boolean(),
  }).optional(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Serialization Functions
// ═══════════════════════════════════════════════════════════════════════════════

export function serialize<T>(data: T, type: string): SerializedData<T> {
  return {
    version: SCHEMA_VERSION,
    type,
    data,
    serialized_at: new Date().toISOString(),
  };
}

export function deserialize<T>(
  json: string,
  schema: z.ZodSchema<T>
): T {
  const parsed = JSON.parse(json);
  
  if (!parsed.version || !parsed.type || !parsed.data) {
    throw new Error('Invalid serialized data format: missing version, type, or data');
  }
  
  return schema.parse(parsed.data);
}

export function prettyPrint<T>(data: SerializedData<T>): string {
  return JSON.stringify(data, null, 2);
}

export function validateSchema<T>(data: unknown, schema: z.ZodSchema<T>): T {
  return schema.parse(data);
}

export function safeValidateSchema<T>(
  data: unknown,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}
