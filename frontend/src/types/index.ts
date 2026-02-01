// C.U.T.E Frontend Types - Mustafa Kemal Çıngıl

export type Provider = 'groq' | 'google' | 'openai' | 'openrouter';
export type SwarmPhase = 'PHASE_A_POLLINATION' | 'PHASE_B_BUZZ' | 'PHASE_C_GROUNDING' | 'PHASE_D_ROYAL_JELLY' | 'pollination' | 'buzz' | 'grounding' | 'royal_jelly';
export type SessionStatus = 'pending' | 'running' | 'completed' | 'failed';
export type PivotDecision = 'hold' | 'pivot' | 'partial_pivot';
export type ConfidenceLevel = 'Very Low' | 'Low' | 'Medium' | 'High' | 'Very High';

export interface AgentPersona {
  id: string;
  name: string;
  role?: string;
  system_prompt: string;
  temperature?: number;
  top_p?: number;
  provider: Provider;
  model: string;
  parameters?: {
    temperature: number;
    top_p?: number;
  };
}

export interface CouncilTemplate {
  template_id: string;
  name: string;
  description: string;
  agents: AgentPersona[];
  output_format: {
    sections: string[];
    tone: string;
  };
  version: number;
  created_at: string;
  updated_at: string;
}

export interface InitialPosition {
  agent_id: string;
  agent_name: string;
  position: string;
  reasoning: string;
  confidence: number;
  key_assumptions: string[];
  timestamp: string;
}

export interface Critique {
  reviewer_id: string;
  reviewer_name: string;
  target_agent_id: string;
  target_agent_name: string;
  fallacies: string[];
  missed_risks: string[];
  severity_score: number;
  constructive_feedback: string;
  timestamp: string;
}

export interface RefinedPosition {
  agent_id: string;
  agent_name: string;
  pivot_decision: PivotDecision;
  pivot_justification: string;
  refined_position: string;
  confidence_delta: number;
  new_confidence: number;
  grounding_sources?: string[];
  timestamp: string;
}

export interface FinalVerdict {
  id?: string;
  session_id?: string;
  decision: string;
  confidence_score: number;
  confidence_level: ConfidenceLevel;
  risk_analysis: {
    identified_risks: Array<{
      category?: string;
      description: string;
      likelihood?: string;
      impact?: string;
      mitigation?: string;
    }> | string[];
    mitigation_strategies?: string[];
    residual_risks?: string[];
    overall_risk_level?: string;
  };
  dissenting_opinions: {
    agent_id: string;
    agent_name?: string;
    position: string;
    supporting_arguments?: string[];
  }[];
  action_items: {
    item?: string;
    description?: string;
    priority: 'high' | 'medium' | 'low' | 'critical';
    owner?: string;
    deadline?: string;
  }[];
  synthesis_reasoning?: string;
  requires_human_review?: boolean;
  timestamp?: string | Date;
  token_usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface SessionArtifact {
  id: string;
  phase: SwarmPhase;
  type: 'initial_position' | 'critique' | 'refined_position' | 'final_verdict';
  data: InitialPosition | Critique | RefinedPosition | FinalVerdict;
  created_at: string;
}

export interface Session {
  session_id: string;
  template_id: string;
  template_name: string;
  problem_statement: string;
  status: SessionStatus;
  current_phase: SwarmPhase | null;
  artifacts: SessionArtifact[];
  final_verdict: FinalVerdict | null;
  timeline: {
    created_at: string;
    phase_a_start?: string;
    phase_a_end?: string;
    phase_b_start?: string;
    phase_b_end?: string;
    phase_c_start?: string;
    phase_c_end?: string;
    phase_d_start?: string;
    phase_d_end?: string;
    completed_at?: string;
  };
  error?: string;
}

export interface CreateSessionRequest {
  template_id: string;
  problem_statement: string;
}

export interface StreamEvent {
  type: 'connected' | 'phase:start' | 'phase:complete' | 'phase:delay' | 'agent:start' | 'agent:complete' | 'agent:stream' | 'session:complete' | 'session:error';
  session_id?: string;
  status?: string;
  phase?: SwarmPhase;
  agent_id?: string;
  agent_name?: string;
  content?: string;
  artifact?: SessionArtifact | Record<string, unknown>;
  verdict?: FinalVerdict;
  error?: string;
  duration_ms?: number;
  delay_ms?: number;
}
