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
 * ║  Swarm Engine - Core Orchestration Logic                                      ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import { EventEmitter } from 'events';
import type {
  AgentPersona,
  CouncilTemplate,
  SwarmPhase,
  InitialPosition,
  Critique,
  RefinedPosition,
  FinalVerdict,
  TokenUsage,
  ModelId,
} from '../types';
import { UnifiedModelAdapter } from '../adapters';
import { PHASE_PROMPTS, PERSONA_PROMPTS } from '../prompts';
import { PhaseError } from '../errors';

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface PhaseConfig {
  provider: 'groq' | 'google' | 'openai' | 'openrouter';
  model: string;
}

export interface SwarmEngineConfig {
  adapter: UnifiedModelAdapter;
  phaseTimeout: number;
  enableSearchGrounding: boolean;
  phaseConfigs?: {
    phaseA?: PhaseConfig;
    phaseB?: PhaseConfig;
    phaseC?: PhaseConfig;
    phaseD?: PhaseConfig;
  };
}

export interface SwarmEngineEvents {
  'phase:start': (phase: SwarmPhase, sessionId: string) => void;
  'phase:complete': (phase: SwarmPhase, sessionId: string, durationMs: number) => void;
  'agent:start': (agentId: string, phase: SwarmPhase, agentName?: string) => void;
  'agent:complete': (agentId: string, phase: SwarmPhase, artifact: any) => void;
  'agent:error': (agentId: string, phase: SwarmPhase, error: Error) => void;
  'agent:stream': (agentId: string, chunk: string) => void;
  'session:complete': (sessionId: string, verdict: FinalVerdict) => void;
  'session:error': (sessionId: string, error: Error) => void;
}

export interface SessionResult {
  sessionId: string;
  initialPositions: InitialPosition[];
  critiques: Critique[];
  refinedPositions: RefinedPosition[];
  verdict: FinalVerdict;
  totalTokenUsage: TokenUsage;
  durationMs: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Swarm Engine
// ═══════════════════════════════════════════════════════════════════════════════

export class SwarmEngine extends EventEmitter {
  private config: SwarmEngineConfig;

  constructor(config: SwarmEngineConfig) {
    super();
    this.config = config;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Rate Limit Retry Helper
  // ═══════════════════════════════════════════════════════════════════════════

  private async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    agentName: string = 'Agent'
  ): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error: any) {
        lastError = error;
        const errorMessage = error?.message || String(error);
        
        // Check if it's a rate limit error
        const isRateLimit = 
          errorMessage.includes('429') ||
          errorMessage.includes('rate limit') ||
          errorMessage.includes('Rate limit') ||
          errorMessage.includes('quota') ||
          errorMessage.includes('RESOURCE_EXHAUSTED') ||
          errorMessage.includes('TPM') ||
          errorMessage.includes('tokens per minute');
        
        if (isRateLimit && attempt < maxRetries) {
          // Extract wait time from error message if available
          const waitMatch = errorMessage.match(/(\d+(?:\.\d+)?)\s*s/);
          const waitTime = waitMatch ? Math.ceil(parseFloat(waitMatch[1]) * 1000) + 1000 : 5000 * attempt;
          
          console.log(`   ⏳ ${agentName} rate limited, waiting ${waitTime/1000}s before retry ${attempt + 1}/${maxRetries}...`);
          await this.sleep(waitTime);
          continue;
        }
        
        // Not a rate limit error or max retries reached
        throw error;
      }
    }
    
    throw lastError;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async runCouncilSession(
    sessionId: string,
    problemStatement: string,
    template: CouncilTemplate
  ): Promise<SessionResult> {
    const startTime = Date.now();
    const totalUsage: TokenUsage = {
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
    };

    console.log('\n🐝 ═══════════════════════════════════════════════════════════════');
    console.log(`🐝 COUNCIL SESSION STARTED: ${sessionId}`);
    console.log(`🐝 Problem: ${problemStatement.substring(0, 100)}...`);
    console.log(`🐝 Agents: ${template.agents.map(a => a.name).join(', ')}`);
    console.log('🐝 ═══════════════════════════════════════════════════════════════\n');

    // Phase display delay (30 seconds between phases for user to read results)
    const PHASE_DISPLAY_DELAY = 30000; // 30 seconds

    try {
      // Phase A: Pollination
      console.log('\n🌸 ═══ PHASE A: POLLINATION (Divergent Thinking) ═══');
      const initialPositions = await this.executePhaseA(
        sessionId,
        problemStatement,
        template.agents
      );
      this.accumulateUsage(totalUsage, initialPositions);
      console.log('🌸 Phase A Complete!\n');
      
      // Wait 30 seconds before Phase B so user can read results
      console.log(`   ⏳ Waiting ${PHASE_DISPLAY_DELAY/1000}s before next phase...`);
      this.emit('phase:delay', 'PHASE_A_POLLINATION', PHASE_DISPLAY_DELAY);
      await this.sleep(PHASE_DISPLAY_DELAY);

      // Phase B: Buzz
      console.log('\n🐝 ═══ PHASE B: BUZZ (Cross-Critique) ═══');
      const critiques = await this.executePhaseB(
        sessionId,
        template.agents,
        initialPositions
      );
      this.accumulateUsage(totalUsage, critiques);
      console.log('🐝 Phase B Complete!\n');
      
      // Wait 30 seconds before Phase C so user can read results
      console.log(`   ⏳ Waiting ${PHASE_DISPLAY_DELAY/1000}s before next phase...`);
      this.emit('phase:delay', 'PHASE_B_BUZZ', PHASE_DISPLAY_DELAY);
      await this.sleep(PHASE_DISPLAY_DELAY);

      // Phase C: Grounding
      console.log('\n🌍 ═══ PHASE C: GROUNDING (Convergence) ═══');
      const refinedPositions = await this.executePhaseC(
        sessionId,
        template.agents,
        initialPositions,
        critiques
      );
      this.accumulateUsage(totalUsage, refinedPositions);
      console.log('🌍 Phase C Complete!\n');
      
      // Wait 30 seconds before Phase D so user can read results
      console.log(`   ⏳ Waiting ${PHASE_DISPLAY_DELAY/1000}s before next phase...`);
      this.emit('phase:delay', 'PHASE_C_GROUNDING', PHASE_DISPLAY_DELAY);
      await this.sleep(PHASE_DISPLAY_DELAY);

      // Phase D: Royal Jelly
      console.log('\n👑 ═══ PHASE D: ROYAL JELLY (Synthesis) ═══');
      const verdict = await this.executePhaseD(
        sessionId,
        initialPositions,
        critiques,
        refinedPositions,
        template.output_format
      );
      this.addUsage(totalUsage, verdict.token_usage);
      console.log('👑 Phase D Complete!\n');

      const durationMs = Date.now() - startTime;
      
      console.log('\n🎉 ═══════════════════════════════════════════════════════════════');
      console.log(`🎉 COUNCIL SESSION COMPLETED: ${sessionId}`);
      console.log(`🎉 Duration: ${(durationMs / 1000).toFixed(2)}s`);
      console.log(`🎉 Total Tokens: ${totalUsage.total_tokens}`);
      console.log(`🎉 Confidence: ${verdict.confidence_score}%`);
      console.log('🎉 ═══════════════════════════════════════════════════════════════\n');
      
      this.emit('session:complete', sessionId, verdict);

      return {
        sessionId,
        initialPositions,
        critiques,
        refinedPositions,
        verdict,
        totalTokenUsage: totalUsage,
        durationMs,
      };
    } catch (error) {
      console.error('\n❌ ═══════════════════════════════════════════════════════════════');
      console.error(`❌ COUNCIL SESSION FAILED: ${sessionId}`);
      console.error(`❌ Error: ${(error as Error).message}`);
      console.error('❌ ═══════════════════════════════════════════════════════════════\n');
      this.emit('session:error', sessionId, error);
      throw error;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Phase A: Pollination - Divergent Thinking
  // ═══════════════════════════════════════════════════════════════════════════

  private async executePhaseA(
    sessionId: string,
    problem: string,
    agents: AgentPersona[]
  ): Promise<InitialPosition[]> {
    this.emit('phase:start', 'PHASE_A_POLLINATION', sessionId);
    const startTime = Date.now();

    // Get phase config or use defaults (Google-first)
    const phaseConfig = this.config.phaseConfigs?.phaseA || { provider: 'google', model: 'gemini-2.5-flash' };
    console.log(`   📡 Provider: ${phaseConfig.provider}, Model: ${phaseConfig.model}`);

    const positions = await Promise.all(
      agents.map(async (agent) => {
        this.emit('agent:start', agent.id, 'PHASE_A_POLLINATION', agent.name);
        console.log(`   🤖 Agent ${agent.name} thinking...`);

        try {
          const response = await this.withRetry(
            () => this.config.adapter.generate({
              provider: phaseConfig.provider as 'groq' | 'google' | 'openai',
              model: phaseConfig.model as ModelId,
              messages: [
                { role: 'system', content: agent.system_prompt },
                { role: 'user', content: PHASE_PROMPTS.PHASE_A_POLLINATION(problem) },
              ],
              config: {
                temperature: agent.parameters.temperature,
                max_tokens: 1500, // Reduced from 2000 to avoid rate limits
              },
            }),
            3,
            agent.name
          );

          const position: InitialPosition = {
            id: `pos_${agent.id}_${Date.now()}`,
            agent_id: agent.id,
            content: response.content,
            timestamp: new Date(),
            token_usage: response.usage,
            latency_ms: response.latency_ms,
          };

          console.log(`   ✅ ${agent.name} responded (${response.usage.total_tokens} tokens, ${response.latency_ms}ms)`);
          console.log(`   📝 ${agent.name}: "${response.content.substring(0, 150)}..."\n`);
          
          // Emit stream event with content for frontend
          this.emit('agent:stream', agent.id, response.content);
          this.emit('agent:complete', agent.id, 'PHASE_A_POLLINATION', position);
          return position;
        } catch (error) {
          console.error(`   ❌ ${agent.name} FAILED: ${(error as Error).message}`);
          this.emit('agent:error', agent.id, 'PHASE_A_POLLINATION', error as Error);
          throw new PhaseError(
            `Agent ${agent.id} failed in Phase A: ${(error as Error).message}`,
            sessionId,
            'PHASE_A_POLLINATION',
            agent.id,
            false
          );
        }
      })
    );

    const duration = Date.now() - startTime;
    this.emit('phase:complete', 'PHASE_A_POLLINATION', sessionId, duration);

    return positions;
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // Phase B: Buzz - Cross-Critique
  // ═══════════════════════════════════════════════════════════════════════════

  private async executePhaseB(
    sessionId: string,
    agents: AgentPersona[],
    positions: InitialPosition[]
  ): Promise<Critique[]> {
    this.emit('phase:start', 'PHASE_B_BUZZ', sessionId);
    const startTime = Date.now();

    const critiques = await Promise.all(
      agents.map(async (agent, index) => {
        this.emit('agent:start', agent.id, 'PHASE_B_BUZZ', agent.name);

        // Circular assignment: Agent[i] reviews Agent[(i+1) % n]
        const targetIndex = (index + 1) % agents.length;
        const targetPosition = positions[targetIndex];
        const targetAgent = agents[targetIndex];

        if (!targetPosition || !targetAgent) {
          throw new PhaseError(
            `Invalid target for agent ${agent.id} in Phase B`,
            sessionId,
            'PHASE_B_BUZZ',
            agent.id,
            false
          );
        }

        console.log(`   🔍 ${agent.name} critiquing ${targetAgent.name}...`);

        try {
          // Get phase config or use defaults (Google-first)
          const phaseConfig = this.config.phaseConfigs?.phaseB || { provider: 'google', model: 'gemini-2.5-flash' };
          
          const response = await this.withRetry(
            () => this.config.adapter.generate({
              provider: phaseConfig.provider as 'groq' | 'google' | 'openai',
              model: phaseConfig.model as ModelId,
              messages: [
                { role: 'system', content: agent.system_prompt },
                {
                  role: 'user',
                  content: PHASE_PROMPTS.PHASE_B_BUZZ(agent.name, targetPosition.content),
                },
              ],
              config: {
                temperature: 0.4,
                max_tokens: 1000, // Reduced from 1500 to avoid rate limits
              },
            }),
            3,
            agent.name
          );

          const critique: Critique = {
            id: `crit_${agent.id}_${Date.now()}`,
            reviewer_id: agent.id,
            target_id: targetAgent.id,
            target_position_id: targetPosition.id,
            fallacies: this.parseFallacies(response.content),
            missed_risks: this.parseRisks(response.content),
            severity_score: this.calculateSeverity(response.content),
            timestamp: new Date(),
            token_usage: response.usage,
          };

          console.log(`   ✅ ${agent.name} → ${targetAgent.name} critique done (severity: ${critique.severity_score})`);
          console.log(`   📝 ${agent.name}: "${response.content.substring(0, 100)}..."\n`);
          
          // Emit stream event with content for frontend
          this.emit('agent:stream', agent.id, response.content);
          this.emit('agent:complete', agent.id, 'PHASE_B_BUZZ', critique);
          return critique;
        } catch (error) {
          console.error(`   ❌ ${agent.name} critique FAILED: ${(error as Error).message}`);
          this.emit('agent:error', agent.id, 'PHASE_B_BUZZ', error as Error);
          throw new PhaseError(
            `Agent ${agent.id} failed in Phase B: ${(error as Error).message}`,
            sessionId,
            'PHASE_B_BUZZ',
            agent.id,
            false
          );
        }
      })
    );

    const duration = Date.now() - startTime;
    this.emit('phase:complete', 'PHASE_B_BUZZ', sessionId, duration);

    return critiques;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Phase C: Grounding - Convergence
  // ═══════════════════════════════════════════════════════════════════════════

  private async executePhaseC(
    sessionId: string,
    agents: AgentPersona[],
    positions: InitialPosition[],
    critiques: Critique[]
  ): Promise<RefinedPosition[]> {
    this.emit('phase:start', 'PHASE_C_GROUNDING', sessionId);
    const startTime = Date.now();

    const refinedPositions = await Promise.all(
      agents.map(async (agent, index) => {
        this.emit('agent:start', agent.id, 'PHASE_C_GROUNDING', agent.name);

        const originalPosition = positions[index];
        if (!originalPosition) {
          throw new PhaseError(
            `No original position found for agent ${agent.id} in Phase C`,
            sessionId,
            'PHASE_C_GROUNDING',
            agent.id,
            false
          );
        }

        const receivedCritiques = critiques.filter((c) => c.target_id === agent.id);
        console.log(`   🔄 ${agent.name} refining position (${receivedCritiques.length} critiques received)...`);

        try {
          // Get phase config or use defaults (Google-first)
          const phaseConfig = this.config.phaseConfigs?.phaseC || { provider: 'google', model: 'gemini-2.5-flash' };
          
          const response = await this.withRetry(
            () => this.config.adapter.generate({
              provider: phaseConfig.provider as 'groq' | 'google' | 'openai',
              model: phaseConfig.model as ModelId,
              messages: [
                { role: 'system', content: agent.system_prompt },
                {
                  role: 'user',
                  content: PHASE_PROMPTS.PHASE_C_GROUNDING(
                    originalPosition.content,
                    receivedCritiques.map((c) => this.formatCritique(c)).join('\n\n---\n\n')
                  ),
                },
              ],
              config: {
                temperature: 0.5,
                max_tokens: 1500, // Reduced from 2000 to avoid rate limits
              },
              enableSearchGrounding: this.config.enableSearchGrounding,
            }),
            3,
            agent.name
          );

          const refined: RefinedPosition = {
            id: `ref_${agent.id}_${Date.now()}`,
            agent_id: agent.id,
            original_position_id: originalPosition.id,
            critique_ids: receivedCritiques.map((c) => c.id),
            updated_content: response.content,
            pivot_decision: this.parsePivotDecision(response.content),
            pivot_justification: this.parsePivotJustification(response.content),
            confidence_delta: this.parseConfidenceDelta(response.content),
            timestamp: new Date(),
            token_usage: response.usage,
          };

          console.log(`   ✅ ${agent.name} refined (decision: ${refined.pivot_decision})`);
          console.log(`   📝 ${agent.name}: "${response.content.substring(0, 100)}..."\n`);
          
          // Emit stream event with content for frontend
          this.emit('agent:stream', agent.id, response.content);
          this.emit('agent:complete', agent.id, 'PHASE_C_GROUNDING', refined);
          return refined;
        } catch (error) {
          console.error(`   ❌ ${agent.name} refinement FAILED: ${(error as Error).message}`);
          this.emit('agent:error', agent.id, 'PHASE_C_GROUNDING', error as Error);
          throw new PhaseError(
            `Agent ${agent.id} failed in Phase C: ${(error as Error).message}`,
            sessionId,
            'PHASE_C_GROUNDING',
            agent.id,
            false
          );
        }
      })
    );

    const duration = Date.now() - startTime;
    this.emit('phase:complete', 'PHASE_C_GROUNDING', sessionId, duration);

    return refinedPositions;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Phase D: Royal Jelly - Synthesis
  // ═══════════════════════════════════════════════════════════════════════════

  private async executePhaseD(
    sessionId: string,
    positions: InitialPosition[],
    critiques: Critique[],
    refinedPositions: RefinedPosition[],
    outputFormat: { sections: string[]; tone: string }
  ): Promise<FinalVerdict> {
    this.emit('phase:start', 'PHASE_D_ROYAL_JELLY', sessionId);
    const startTime = Date.now();

    const fullContext = this.compileFullContext(positions, critiques, refinedPositions);
    const moderator = PERSONA_PROMPTS.moderator;

    console.log(`   👑 Moderator synthesizing final verdict...`);

    try {
      // Get phase config or use defaults (Google-first for consistency)
      const phaseConfig = this.config.phaseConfigs?.phaseD || { provider: 'google', model: 'gemini-2.5-pro' };
      console.log(`   📡 Provider: ${phaseConfig.provider}, Model: ${phaseConfig.model}`);
      
      const response = await this.withRetry(
        () => this.config.adapter.generate({
          provider: phaseConfig.provider as 'groq' | 'google' | 'openai',
          model: phaseConfig.model as ModelId,
          messages: [
            { role: 'system', content: moderator.system_prompt },
            { role: 'user', content: PHASE_PROMPTS.PHASE_D_ROYAL_JELLY(fullContext) },
          ],
          config: {
            temperature: 0.3,
            max_tokens: 3000, // Reduced from 4000 to avoid rate limits
          },
        }),
        3,
        'Moderator'
      );

      const verdict = this.parseVerdict(response.content, sessionId, response.usage);

      console.log(`   ✅ Verdict ready! Confidence: ${verdict.confidence_score}%`);
      console.log(`   📝 Decision: "${verdict.decision.substring(0, 150)}..."\n`);

      // Emit stream event with content for frontend
      this.emit('agent:stream', 'moderator', response.content);

      const duration = Date.now() - startTime;
      this.emit('phase:complete', 'PHASE_D_ROYAL_JELLY', sessionId, duration);

      return verdict;
    } catch (error) {
      console.error(`   ❌ Moderator FAILED: ${(error as Error).message}`);
      this.emit('agent:error', 'moderator', 'PHASE_D_ROYAL_JELLY', error as Error);
      throw new PhaseError(
        `Moderator failed in Phase D: ${(error as Error).message}`,
        sessionId,
        'PHASE_D_ROYAL_JELLY',
        'moderator',
        false
      );
    }
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  private compileFullContext(
    positions: InitialPosition[],
    critiques: Critique[],
    refinedPositions: RefinedPosition[]
  ): string {
    let context = '# DELIBERATION RECORD\n\n';

    context += '## PHASE A: INITIAL POSITIONS\n\n';
    positions.forEach((pos, i) => {
      context += `### Agent ${i + 1} (${pos.agent_id})\n${pos.content}\n\n`;
    });

    context += '## PHASE B: CRITIQUES\n\n';
    critiques.forEach((crit, i) => {
      context += `### Critique ${i + 1}: ${crit.reviewer_id} → ${crit.target_id}\n`;
      context += `**Fallacies Identified:**\n`;
      crit.fallacies.forEach((f) => {
        context += `- ${f.type}: "${f.quote}" - ${f.description}\n`;
      });
      context += `**Missed Risks:**\n`;
      crit.missed_risks.forEach((r) => {
        context += `- [${r.severity.toUpperCase()}] ${r.category}: ${r.description}\n`;
      });
      context += `**Severity Score:** ${crit.severity_score}/100\n\n`;
    });

    context += '## PHASE C: REFINED POSITIONS\n\n';
    refinedPositions.forEach((ref, i) => {
      context += `### Agent ${i + 1} (${ref.agent_id})\n`;
      context += `**Decision:** ${ref.pivot_decision.toUpperCase()}\n`;
      context += `**Justification:** ${ref.pivot_justification}\n`;
      context += `**Updated Position:**\n${ref.updated_content}\n\n`;
    });

    return context;
  }

  private formatCritique(critique: Critique): string {
    let formatted = `From: ${critique.reviewer_id}\n`;
    formatted += `Fallacies:\n`;
    critique.fallacies.forEach((f) => {
      formatted += `- ${f.type}: ${f.description}\n`;
    });
    formatted += `Risks:\n`;
    critique.missed_risks.forEach((r) => {
      formatted += `- [${r.severity}] ${r.category}: ${r.description}\n`;
    });
    formatted += `Severity: ${critique.severity_score}/100`;
    return formatted;
  }

  private parseFallacies(content: string): Critique['fallacies'] {
    const fallacies: Critique['fallacies'] = [];
    const fallacyRegex = /(?:fallacy|flaw|error)[:\s]*([^.]+)\.\s*(?:quote|statement)?[:\s]*["']([^"']+)["']/gi;
    
    let match;
    while ((match = fallacyRegex.exec(content)) !== null && fallacies.length < 2) {
      const type = match[1]?.trim() || 'Unspecified';
      const quote = match[2]?.trim() || 'See full critique for details';
      fallacies.push({
        type: type.substring(0, 50),
        description: type,
        quote: quote,
      });
    }

    // Ensure we have at least placeholder fallacies
    while (fallacies.length < 2) {
      fallacies.push({
        type: 'Unspecified',
        description: 'Fallacy identified in critique',
        quote: 'See full critique for details',
      });
    }

    return fallacies;
  }

  private parseRisks(content: string): Critique['missed_risks'] {
    const risks: Critique['missed_risks'] = [];
    const riskRegex = /(?:risk|danger|threat)[:\s]*([^.]+)/gi;
    const severityRegex = /(?:critical|high|medium|low)/i;

    let match;
    while ((match = riskRegex.exec(content)) !== null && risks.length < 1) {
      const description = match[1]?.trim() || 'Risk identified in critique';
      const severityMatch = description.match(severityRegex);
      risks.push({
        category: 'operational',
        description: description,
        severity: (severityMatch?.[0]?.toLowerCase() as 'low' | 'medium' | 'high' | 'critical') || 'medium',
      });
    }

    if (risks.length === 0) {
      risks.push({
        category: 'operational',
        description: 'Risk identified in critique',
        severity: 'medium',
      });
    }

    return risks;
  }

  private calculateSeverity(content: string): number {
    const criticalCount = (content.match(/critical|severe|major/gi) || []).length;
    const highCount = (content.match(/high|significant|important/gi) || []).length;
    const mediumCount = (content.match(/medium|moderate/gi) || []).length;
    
    const score = Math.min(100, criticalCount * 25 + highCount * 15 + mediumCount * 10 + 30);
    return score;
  }

  private parsePivotDecision(content: string): RefinedPosition['pivot_decision'] {
    const lower = content.toLowerCase();
    if (lower.includes('partial pivot') || lower.includes('partial_pivot')) {
      return 'partial_pivot';
    }
    if (lower.includes('pivot') && !lower.includes('hold')) {
      return 'pivot';
    }
    return 'hold';
  }

  private parsePivotJustification(content: string): string {
    const justificationRegex = /(?:justification|reason|because)[:\s]*([^.]+\.)/i;
    const match = content.match(justificationRegex);
    return match?.[1]?.trim() || content.substring(0, 500);
  }

  private parseConfidenceDelta(content: string): number {
    const deltaRegex = /confidence[:\s]*([+-]?\d+)/i;
    const match = content.match(deltaRegex);
    if (match && match[1]) {
      const delta = parseInt(match[1], 10);
      return Math.max(-100, Math.min(100, delta));
    }
    return 0;
  }

  private parseVerdict(
    content: string,
    sessionId: string,
    usage: TokenUsage
  ): FinalVerdict {
    const confidenceMatch = content.match(/confidence[:\s]*(\d+)/i);
    const confidenceScore = confidenceMatch && confidenceMatch[1] 
      ? parseInt(confidenceMatch[1], 10) 
      : 75;

    return {
      id: `verdict_${sessionId}_${Date.now()}`,
      session_id: sessionId,
      decision: this.extractSection(content, 'DECISION') || content.substring(0, 1000),
      confidence_score: Math.max(0, Math.min(100, confidenceScore)),
      confidence_level: this.getConfidenceLevel(confidenceScore),
      risk_analysis: {
        identified_risks: this.parseVerdictRisks(content),
        overall_risk_level: this.calculateOverallRisk(content),
      },
      dissenting_opinions: this.parseDissentingOpinions(content),
      action_items: this.parseActionItems(content),
      synthesis_reasoning: this.extractSection(content, 'SYNTHESIS') || content,
      timestamp: new Date(),
      token_usage: usage,
    };
  }

  private getConfidenceLevel(score: number): FinalVerdict['confidence_level'] {
    if (score >= 90) return 'Very High';
    if (score >= 70) return 'High';
    if (score >= 50) return 'Medium';
    if (score >= 30) return 'Low';
    return 'Very Low';
  }

  private extractSection(content: string, sectionName: string): string | null {
    const regex = new RegExp(`###?\\s*\\d*\\.?\\s*${sectionName}[\\s\\S]*?(?=###|$)`, 'i');
    const match = content.match(regex);
    return match ? match[0].replace(/###?\s*\d*\.?\s*\w+\s*/, '').trim() : null;
  }

  private parseVerdictRisks(content: string): FinalVerdict['risk_analysis']['identified_risks'] {
    const risks: FinalVerdict['risk_analysis']['identified_risks'] = [];
    
    // Extract RISK ANALYSIS section
    const riskSection = this.extractSection(content, 'RISK') || content;
    
    // Pattern 1: Structured risk entries with category, likelihood, impact
    const structuredRiskRegex = /[-•*]\s*(?:\*\*)?(?:Risk\s*\d*:?\s*)?(?:\*\*)?\s*([^:\n]+?)(?:\*\*)?[:\s]+([^\n]+)/gi;
    let match;
    
    while ((match = structuredRiskRegex.exec(riskSection)) !== null && risks.length < 10) {
      const category = this.extractRiskCategory(match[1] || '');
      const description = (match[2] || match[1] || '').trim();
      
      if (description.length > 10) {
        const likelihood = this.extractLikelihood(description);
        const impact = this.extractImpact(description);
        const mitigation = this.extractMitigation(riskSection, description);
        
        risks.push({
          category,
          description: description.substring(0, 500),
          likelihood,
          impact,
          mitigation,
        });
      }
    }
    
    // Pattern 2: Look for risk-related sentences
    if (risks.length < 3) {
      const riskKeywords = /(?:risk|danger|threat|vulnerability|concern|issue|problem|challenge)[:\s]+([^.!?\n]+[.!?]?)/gi;
      while ((match = riskKeywords.exec(riskSection)) !== null && risks.length < 10) {
        const description = match[1]?.trim();
        if (description && description.length > 15 && !risks.some(r => r.description.includes(description.substring(0, 30)))) {
          risks.push({
            category: this.extractRiskCategory(description),
            description: description.substring(0, 500),
            likelihood: this.extractLikelihood(description),
            impact: this.extractImpact(description),
            mitigation: this.extractMitigation(riskSection, description),
          });
        }
      }
    }
    
    // Pattern 3: Numbered list items in risk section
    if (risks.length < 3) {
      const numberedRegex = /\d+\.\s*([^\n]+)/g;
      while ((match = numberedRegex.exec(riskSection)) !== null && risks.length < 10) {
        const description = match[1]?.trim();
        if (description && description.length > 15 && !risks.some(r => r.description.includes(description.substring(0, 30)))) {
          risks.push({
            category: this.extractRiskCategory(description),
            description: description.substring(0, 500),
            likelihood: this.extractLikelihood(description),
            impact: this.extractImpact(description),
            mitigation: this.extractMitigation(riskSection, description),
          });
        }
      }
    }
    
    // Ensure at least one risk if section exists
    if (risks.length === 0) {
      // Try to extract any meaningful content from risk section
      const sentences = riskSection.split(/[.!?]+/).filter(s => s.trim().length > 20);
      for (const sentence of sentences.slice(0, 3)) {
        const trimmed = sentence.trim();
        if (trimmed.length > 20) {
          risks.push({
            category: this.extractRiskCategory(trimmed),
            description: trimmed.substring(0, 500),
            likelihood: this.extractLikelihood(trimmed),
            impact: this.extractImpact(trimmed),
            mitigation: 'Detaylı analiz için tam raporu inceleyin',
          });
        }
      }
    }
    
    return risks.length > 0 ? risks : [{
      category: 'operational',
      description: 'See full verdict for detailed risk analysis',
      likelihood: 'medium',
      impact: 'medium',
      mitigation: 'Review action items for mitigation strategies',
    }];
  }

  private extractRiskCategory(text: string): string {
    const lower = text.toLowerCase();
    if (lower.includes('financ') || lower.includes('cost') || lower.includes('budget') || lower.includes('money')) return 'financial';
    if (lower.includes('tech') || lower.includes('system') || lower.includes('software') || lower.includes('hardware')) return 'technical';
    if (lower.includes('legal') || lower.includes('compliance') || lower.includes('regulat')) return 'legal';
    if (lower.includes('reput') || lower.includes('brand') || lower.includes('image') || lower.includes('public')) return 'reputational';
    if (lower.includes('secur') || lower.includes('privacy') || lower.includes('data')) return 'security';
    if (lower.includes('market') || lower.includes('compet') || lower.includes('customer')) return 'market';
    if (lower.includes('resource') || lower.includes('staff') || lower.includes('team') || lower.includes('talent')) return 'resource';
    if (lower.includes('time') || lower.includes('schedule') || lower.includes('deadline')) return 'timeline';
    return 'operational';
  }

  private extractLikelihood(text: string): 'low' | 'medium' | 'high' {
    const lower = text.toLowerCase();
    if (lower.includes('very likely') || lower.includes('highly likely') || lower.includes('certain') || lower.includes('inevitable')) return 'high';
    if (lower.includes('likely') || lower.includes('probable') || lower.includes('expected')) return 'high';
    if (lower.includes('unlikely') || lower.includes('rare') || lower.includes('improbable')) return 'low';
    if (lower.includes('possible') || lower.includes('moderate') || lower.includes('may')) return 'medium';
    return 'medium';
  }

  private extractImpact(text: string): 'low' | 'medium' | 'high' | 'critical' {
    const lower = text.toLowerCase();
    if (lower.includes('critical') || lower.includes('catastroph') || lower.includes('severe') || lower.includes('devastating')) return 'critical';
    if (lower.includes('significant') || lower.includes('major') || lower.includes('serious') || lower.includes('substantial')) return 'high';
    if (lower.includes('minor') || lower.includes('minimal') || lower.includes('negligible') || lower.includes('small')) return 'low';
    if (lower.includes('moderate') || lower.includes('medium') || lower.includes('notable')) return 'medium';
    return 'medium';
  }

  private extractMitigation(fullText: string, riskDescription: string): string {
    // Look for mitigation near the risk description
    const riskIndex = fullText.indexOf(riskDescription.substring(0, 50));
    if (riskIndex !== -1) {
      const afterRisk = fullText.substring(riskIndex + 50, riskIndex + 500);
      const mitigationMatch = afterRisk.match(/(?:mitigation|solution|address|prevent|reduce|minimize)[:\s]+([^.\n]+)/i);
      if (mitigationMatch && mitigationMatch[1]) {
        return mitigationMatch[1].trim().substring(0, 300);
      }
    }
    
    // Look for general mitigation strategies
    const mitigationSection = this.extractSection(fullText, 'MITIGATION') || '';
    if (mitigationSection) {
      const firstStrategy = mitigationSection.match(/[-•*\d.]\s*([^\n]+)/);
      if (firstStrategy && firstStrategy[1]) {
        return firstStrategy[1].trim().substring(0, 300);
      }
    }
    
    return 'Review action items for mitigation strategies';
  }

  private calculateOverallRisk(content: string): 'low' | 'medium' | 'high' | 'critical' {
    const lower = content.toLowerCase();
    
    // Count severity indicators
    const criticalCount = (lower.match(/critical|catastroph|severe|devastating|extreme/g) || []).length;
    const highCount = (lower.match(/high risk|significant risk|major risk|serious/g) || []).length;
    const lowCount = (lower.match(/low risk|minimal risk|minor risk|negligible/g) || []).length;
    
    if (criticalCount >= 2 || lower.includes('overall risk level: critical')) return 'critical';
    if (criticalCount >= 1 || highCount >= 3 || lower.includes('overall risk level: high')) return 'high';
    if (lowCount >= 3 || lower.includes('overall risk level: low')) return 'low';
    return 'medium';
  }

  private parseDissentingOpinions(content: string): FinalVerdict['dissenting_opinions'] {
    const opinions: FinalVerdict['dissenting_opinions'] = [];
    
    // Extract DISSENTING OPINIONS section
    const dissentSection = this.extractSection(content, 'DISSENT') || '';
    
    if (!dissentSection || dissentSection.length < 20) {
      return opinions;
    }
    
    // Pattern 1: Agent-specific dissent
    const agentDissentRegex = /(?:Agent|The\s+)(\w+(?:\s+\w+)?)[:\s]+(?:dissent|disagree|oppose|object)[:\s]*([^.]+\.(?:[^.]+\.)?)/gi;
    let match;
    
    while ((match = agentDissentRegex.exec(dissentSection)) !== null && opinions.length < 5) {
      const agentName = match[1]?.trim() || 'Unknown Agent';
      const position = match[2]?.trim() || '';
      
      if (position.length > 20) {
        opinions.push({
          agent_id: this.normalizeAgentId(agentName),
          agent_name: agentName,
          position: position.substring(0, 500),
          supporting_arguments: this.extractSupportingArguments(dissentSection, position),
        });
      }
    }
    
    // Pattern 2: Bullet point dissents
    if (opinions.length === 0) {
      const bulletRegex = /[-•*]\s*(?:\*\*)?([^:\n]+?)(?:\*\*)?[:\s]+([^\n]+)/g;
      while ((match = bulletRegex.exec(dissentSection)) !== null && opinions.length < 5) {
        const agentName = match[1]?.trim() || 'Council Member';
        const position = match[2]?.trim() || '';
        
        if (position.length > 20) {
          opinions.push({
            agent_id: this.normalizeAgentId(agentName),
            agent_name: agentName,
            position: position.substring(0, 500),
            supporting_arguments: this.extractSupportingArguments(dissentSection, position),
          });
        }
      }
    }
    
    // Pattern 3: "Who dissented" format
    if (opinions.length === 0) {
      const whoDissentedRegex = /who\s+dissented[:\s]*([^\n]+)/i;
      const whoMatch = dissentSection.match(whoDissentedRegex);
      if (whoMatch && whoMatch[1]) {
        const agents = whoMatch[1].split(/[,;]/);
        for (const agent of agents) {
          const agentName = agent.trim();
          if (agentName.length > 2) {
            // Find their position
            const positionRegex = new RegExp(`${agentName}[^.]*position[:\\s]*([^.]+\\.)`, 'i');
            const posMatch = dissentSection.match(positionRegex);
            
            opinions.push({
              agent_id: this.normalizeAgentId(agentName),
              agent_name: agentName,
              position: posMatch?.[1]?.trim() || 'Proposed a different approach',
              supporting_arguments: this.extractSupportingArguments(dissentSection, agentName),
            });
          }
        }
      }
    }
    
    return opinions;
  }

  private normalizeAgentId(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('architect')) return 'architect';
    if (lower.includes('devil') || lower.includes('advocate')) return 'devils_advocate';
    if (lower.includes('vision')) return 'visionary';
    if (lower.includes('pragmat')) return 'pragmatist';
    if (lower.includes('moder')) return 'moderator';
    return name.toLowerCase().replace(/\s+/g, '_');
  }

  private extractSupportingArguments(text: string, context: string): string[] {
    const arguments_: string[] = [];
    
    // Look for arguments near the context
    const contextIndex = text.indexOf(context.substring(0, 30));
    const searchArea = contextIndex !== -1 
      ? text.substring(contextIndex, contextIndex + 1000)
      : text;
    
    // Pattern: "because", "since", "due to", "argument:"
    const argRegex = /(?:because|since|due to|argument|reason)[:\s]+([^.]+\.)/gi;
    let match;
    
    while ((match = argRegex.exec(searchArea)) !== null && arguments_.length < 3) {
      const arg = match[1]?.trim();
      if (arg && arg.length > 15) {
        arguments_.push(arg.substring(0, 200));
      }
    }
    
    // Pattern: Numbered arguments
    const numberedRegex = /\d+\)\s*([^.\n]+)/g;
    while ((match = numberedRegex.exec(searchArea)) !== null && arguments_.length < 3) {
      const arg = match[1]?.trim();
      if (arg && arg.length > 15) {
        arguments_.push(arg.substring(0, 200));
      }
    }
    
    return arguments_;
  }

  private parseActionItems(content: string): FinalVerdict['action_items'] {
    const items: FinalVerdict['action_items'] = [];
    
    // Extract ACTION ITEMS section
    const actionSection = this.extractSection(content, 'ACTION') || content;
    
    // Pattern 1: Priority-based items
    const priorityRegex = /(?:\*\*)?(?:Priority|Öncelik)[:\s]*(?:\*\*)?\s*(critical|high|medium|low|kritik|yüksek|orta|düşük)[:\s]*(?:\*\*)?\s*[-•*]?\s*([^\n]+)/gi;
    let match;
    
    while ((match = priorityRegex.exec(actionSection)) !== null && items.length < 15) {
      const priority = this.normalizePriority(match[1] || 'medium');
      const description = match[2]?.trim();
      
      if (description && description.length > 10) {
        const { owner, deadline } = this.extractOwnerAndDeadline(description);
        items.push({
          priority,
          description: description.substring(0, 500),
          owner,
          deadline,
        });
      }
    }
    
    // Pattern 2: Bullet/numbered items with priority indicators
    const bulletRegex = /[-•*\d.]\s*(?:\[([^\]]+)\])?\s*(?:\*\*)?([^:\n]+?)(?:\*\*)?[:\s]*([^\n]*)/g;
    while ((match = bulletRegex.exec(actionSection)) !== null && items.length < 15) {
      const priorityHint = match[1] || match[2] || '';
      const description = (match[3] || match[2] || '').trim();
      
      if (description && description.length > 10 && !items.some(i => i.description.includes(description.substring(0, 30)))) {
        const priority = this.normalizePriority(priorityHint);
        const { owner, deadline } = this.extractOwnerAndDeadline(description);
        items.push({
          priority,
          description: description.substring(0, 500),
          owner,
          deadline,
        });
      }
    }
    
    // Pattern 3: Simple numbered list
    if (items.length < 3) {
      const simpleNumberedRegex = /(\d+)\.\s+([^\n]+)/g;
      while ((match = simpleNumberedRegex.exec(actionSection)) !== null && items.length < 15) {
        const description = match[2]?.trim();
        
        if (description && description.length > 10 && !items.some(i => i.description.includes(description.substring(0, 30)))) {
          const priority = this.inferPriority(description, parseInt(match[1] || '5', 10));
          const { owner, deadline } = this.extractOwnerAndDeadline(description);
          items.push({
            priority,
            description: description.substring(0, 500),
            owner,
            deadline,
          });
        }
      }
    }
    
    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    items.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    
    return items.length > 0 ? items : [{
      priority: 'high',
      description: 'Review full verdict and implement recommendations',
    }];
  }

  private normalizePriority(text: string): 'low' | 'medium' | 'high' | 'critical' {
    const lower = text.toLowerCase();
    if (lower.includes('critical') || lower.includes('kritik') || lower.includes('urgent') || lower.includes('acil')) return 'critical';
    if (lower.includes('high') || lower.includes('yüksek') || lower.includes('important') || lower.includes('önemli')) return 'high';
    if (lower.includes('low') || lower.includes('düşük') || lower.includes('minor') || lower.includes('küçük')) return 'low';
    return 'medium';
  }

  private inferPriority(description: string, order: number): 'low' | 'medium' | 'high' | 'critical' {
    const lower = description.toLowerCase();
    
    // Check for priority keywords in description
    if (lower.includes('immediately') || lower.includes('urgent') || lower.includes('critical') || lower.includes('hemen') || lower.includes('acil')) return 'critical';
    if (lower.includes('important') || lower.includes('essential') || lower.includes('must') || lower.includes('önemli') || lower.includes('gerekli')) return 'high';
    if (lower.includes('optional') || lower.includes('consider') || lower.includes('nice to have') || lower.includes('isteğe bağlı')) return 'low';
    
    // Infer from order (first items usually more important)
    if (order <= 2) return 'high';
    if (order <= 5) return 'medium';
    return 'low';
  }

  private extractOwnerAndDeadline(text: string): { owner?: string; deadline?: string } {
    const result: { owner?: string; deadline?: string } = {};
    
    // Extract owner
    const ownerMatch = text.match(/(?:owner|responsible|assigned to|sorumlu)[:\s]*([^,.\n]+)/i);
    if (ownerMatch && ownerMatch[1]) {
      result.owner = ownerMatch[1].trim().substring(0, 50);
    }
    
    // Extract deadline
    const deadlineMatch = text.match(/(?:deadline|due|by|until|target date|son tarih|bitiş)[:\s]*([^,.\n]+)/i);
    if (deadlineMatch && deadlineMatch[1]) {
      result.deadline = deadlineMatch[1].trim().substring(0, 50);
    }
    
    // Look for time-based phrases
    if (!result.deadline) {
      const timeMatch = text.match(/(?:within|in)\s+(\d+\s+(?:day|week|month|hour|gün|hafta|ay|saat)s?)/i);
      if (timeMatch && timeMatch[1]) {
        result.deadline = timeMatch[1];
      }
    }
    
    return result;
  }

  private accumulateUsage(total: TokenUsage, artifacts: Array<{ token_usage: TokenUsage }>): void {
    for (const artifact of artifacts) {
      this.addUsage(total, artifact.token_usage);
    }
  }

  private addUsage(total: TokenUsage, usage: TokenUsage): void {
    total.prompt_tokens += usage.prompt_tokens;
    total.completion_tokens += usage.completion_tokens;
    total.total_tokens += usage.total_tokens;
  }
}
