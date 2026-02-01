/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Property-Based Tests for Serialization                                       ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * **Feature: cute-multi-agent-system**
 */

import * as fc from 'fast-check';
import { z } from 'zod';
import {
  serialize,
  deserialize,
  SCHEMA_VERSION,
  TokenUsageSchema,
  AgentPersonaSchema,
  InitialPositionSchema,
  CritiqueSchema,
  RefinedPositionSchema,
  FinalVerdictSchema,
  SwarmStateSchema,
} from '../utils/serialization';
import type {
  TokenUsage,
  AgentPersona,
  InitialPosition,
  Critique,
  RefinedPosition,
  FinalVerdict,
  SwarmState,
} from '../types';

// ═══════════════════════════════════════════════════════════════════════════════
// Arbitrary Generators
// ═══════════════════════════════════════════════════════════════════════════════

const tokenUsageArb = fc.record({
  prompt_tokens: fc.nat({ max: 100000 }),
  completion_tokens: fc.nat({ max: 100000 }),
  total_tokens: fc.nat({ max: 200000 }),
  cached_tokens: fc.option(fc.nat({ max: 50000 }), { nil: undefined }),
});

const providerArb = fc.constantFrom('groq', 'google', 'openai') as fc.Arbitrary<'groq' | 'google' | 'openai'>;

const modelArb = fc.constantFrom(
  'llama-3.3-70b-versatile',
  'gemini-2.5-flash',
  'gpt-4o'
);

const agentPersonaArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  provider: providerArb,
  model: modelArb,
  system_prompt: fc.string({ minLength: 10, maxLength: 5000 }),
  parameters: fc.record({
    temperature: fc.double({ min: 0, max: 2, noNaN: true }),
    top_p: fc.option(fc.double({ min: 0, max: 1, noNaN: true }), { nil: undefined }),
    max_tokens: fc.option(fc.nat({ max: 10000 }), { nil: undefined }),
  }),
  metadata: fc.option(
    fc.record({
      prime_directive: fc.string({ minLength: 1, maxLength: 500 }),
      methodology: fc.string({ minLength: 1, maxLength: 500 }),
      tone: fc.string({ minLength: 1, maxLength: 200 }),
      conflict_rules: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
    }),
    { nil: undefined }
  ),
});

const initialPositionArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  agent_id: fc.string({ minLength: 1, maxLength: 50 }),
  content: fc.string({ minLength: 1, maxLength: 10000 }),
  timestamp: fc.date(),
  token_usage: tokenUsageArb,
  latency_ms: fc.nat({ max: 60000 }),
});

const severityArb = fc.constantFrom('low', 'medium', 'high', 'critical') as fc.Arbitrary<'low' | 'medium' | 'high' | 'critical'>;

const critiqueArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  reviewer_id: fc.string({ minLength: 1, maxLength: 50 }),
  target_id: fc.string({ minLength: 1, maxLength: 50 }),
  target_position_id: fc.string({ minLength: 1, maxLength: 50 }),
  fallacies: fc.array(
    fc.record({
      type: fc.string({ minLength: 1, maxLength: 100 }),
      description: fc.string({ minLength: 1, maxLength: 500 }),
      quote: fc.string({ minLength: 1, maxLength: 500 }),
    }),
    { minLength: 0, maxLength: 5 }
  ),
  missed_risks: fc.array(
    fc.record({
      category: fc.string({ minLength: 1, maxLength: 100 }),
      description: fc.string({ minLength: 1, maxLength: 500 }),
      severity: severityArb,
    }),
    { minLength: 0, maxLength: 5 }
  ),
  severity_score: fc.integer({ min: 0, max: 100 }),
  timestamp: fc.date(),
  token_usage: tokenUsageArb,
});

const pivotDecisionArb = fc.constantFrom('hold', 'pivot', 'partial_pivot') as fc.Arbitrary<'hold' | 'pivot' | 'partial_pivot'>;

const refinedPositionArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  agent_id: fc.string({ minLength: 1, maxLength: 50 }),
  original_position_id: fc.string({ minLength: 1, maxLength: 50 }),
  critique_ids: fc.array(fc.string({ minLength: 1, maxLength: 50 }), { minLength: 0, maxLength: 5 }),
  updated_content: fc.string({ minLength: 1, maxLength: 10000 }),
  pivot_decision: pivotDecisionArb,
  pivot_justification: fc.string({ minLength: 1, maxLength: 2000 }),
  confidence_delta: fc.integer({ min: -100, max: 100 }),
  facts_verified: fc.option(
    fc.array(
      fc.record({
        claim: fc.string({ minLength: 1, maxLength: 500 }),
        verified: fc.boolean(),
        source: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
      }),
      { minLength: 0, maxLength: 5 }
    ),
    { nil: undefined }
  ),
  timestamp: fc.date(),
  token_usage: tokenUsageArb,
});

const confidenceLevelArb = fc.constantFrom('Very Low', 'Low', 'Medium', 'High', 'Very High') as fc.Arbitrary<'Very Low' | 'Low' | 'Medium' | 'High' | 'Very High'>;
const likelihoodArb = fc.constantFrom('low', 'medium', 'high') as fc.Arbitrary<'low' | 'medium' | 'high'>;
const impactArb = fc.constantFrom('low', 'medium', 'high', 'critical') as fc.Arbitrary<'low' | 'medium' | 'high' | 'critical'>;
const priorityArb = fc.constantFrom('low', 'medium', 'high', 'critical') as fc.Arbitrary<'low' | 'medium' | 'high' | 'critical'>;

const finalVerdictArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  session_id: fc.string({ minLength: 1, maxLength: 50 }),
  decision: fc.string({ minLength: 1, maxLength: 5000 }),
  confidence_score: fc.integer({ min: 0, max: 100 }),
  confidence_level: confidenceLevelArb,
  risk_analysis: fc.record({
    identified_risks: fc.array(
      fc.record({
        category: fc.string({ minLength: 1, maxLength: 100 }),
        description: fc.string({ minLength: 1, maxLength: 500 }),
        likelihood: likelihoodArb,
        impact: impactArb,
        mitigation: fc.string({ minLength: 1, maxLength: 500 }),
      }),
      { minLength: 0, maxLength: 5 }
    ),
    overall_risk_level: severityArb,
  }),
  dissenting_opinions: fc.array(
    fc.record({
      agent_id: fc.string({ minLength: 1, maxLength: 50 }),
      agent_name: fc.string({ minLength: 1, maxLength: 100 }),
      position: fc.string({ minLength: 1, maxLength: 2000 }),
      supporting_arguments: fc.array(fc.string({ minLength: 1, maxLength: 500 }), { minLength: 0, maxLength: 5 }),
    }),
    { minLength: 0, maxLength: 5 }
  ),
  action_items: fc.array(
    fc.record({
      priority: priorityArb,
      description: fc.string({ minLength: 1, maxLength: 500 }),
      owner: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
      deadline: fc.option(fc.string({ maxLength: 50 }), { nil: undefined }),
    }),
    { minLength: 0, maxLength: 10 }
  ),
  synthesis_reasoning: fc.string({ minLength: 1, maxLength: 5000 }),
  timestamp: fc.date(),
  token_usage: tokenUsageArb,
});


// ═══════════════════════════════════════════════════════════════════════════════
// Property Tests
// ═══════════════════════════════════════════════════════════════════════════════

describe('Serialization Property Tests', () => {
  /**
   * **Property 21: Serialization Round-Trip**
   * *For any* valid domain object (Agent, SwarmState, FinalVerdict), 
   * serializing to JSON and deserializing back SHALL produce an equivalent object.
   * **Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.6**
   */
  describe('Property 21: Serialization Round-Trip', () => {
    it('TokenUsage round-trip preserves data', () => {
      fc.assert(
        fc.property(tokenUsageArb, (tokenUsage) => {
          const serialized = serialize(tokenUsage, 'TokenUsage');
          const json = JSON.stringify(serialized);
          const deserialized = deserialize(json, TokenUsageSchema);
          
          expect(deserialized.prompt_tokens).toBe(tokenUsage.prompt_tokens);
          expect(deserialized.completion_tokens).toBe(tokenUsage.completion_tokens);
          expect(deserialized.total_tokens).toBe(tokenUsage.total_tokens);
          expect(deserialized.cached_tokens).toBe(tokenUsage.cached_tokens);
        }),
        { numRuns: 100 }
      );
    });

    it('AgentPersona round-trip preserves data', () => {
      fc.assert(
        fc.property(agentPersonaArb, (persona) => {
          const serialized = serialize(persona, 'AgentPersona');
          const json = JSON.stringify(serialized);
          const deserialized = deserialize(json, AgentPersonaSchema);
          
          expect(deserialized.id).toBe(persona.id);
          expect(deserialized.name).toBe(persona.name);
          expect(deserialized.provider).toBe(persona.provider);
          expect(deserialized.model).toBe(persona.model);
          expect(deserialized.system_prompt).toBe(persona.system_prompt);
          expect(deserialized.parameters.temperature).toBeCloseTo(persona.parameters.temperature, 10);
        }),
        { numRuns: 100 }
      );
    });

    it('InitialPosition round-trip preserves data', () => {
      fc.assert(
        fc.property(initialPositionArb, (position) => {
          const serialized = serialize(position, 'InitialPosition');
          const json = JSON.stringify(serialized);
          const deserialized = deserialize(json, InitialPositionSchema);
          
          expect(deserialized.id).toBe(position.id);
          expect(deserialized.agent_id).toBe(position.agent_id);
          expect(deserialized.content).toBe(position.content);
          expect(deserialized.latency_ms).toBe(position.latency_ms);
        }),
        { numRuns: 100 }
      );
    });

    it('Critique round-trip preserves data', () => {
      fc.assert(
        fc.property(critiqueArb, (critique) => {
          const serialized = serialize(critique, 'Critique');
          const json = JSON.stringify(serialized);
          const deserialized = deserialize(json, CritiqueSchema);
          
          expect(deserialized.id).toBe(critique.id);
          expect(deserialized.reviewer_id).toBe(critique.reviewer_id);
          expect(deserialized.target_id).toBe(critique.target_id);
          expect(deserialized.severity_score).toBe(critique.severity_score);
          expect(deserialized.fallacies.length).toBe(critique.fallacies.length);
          expect(deserialized.missed_risks.length).toBe(critique.missed_risks.length);
        }),
        { numRuns: 100 }
      );
    });

    it('RefinedPosition round-trip preserves data', () => {
      fc.assert(
        fc.property(refinedPositionArb, (refined) => {
          const serialized = serialize(refined, 'RefinedPosition');
          const json = JSON.stringify(serialized);
          const deserialized = deserialize(json, RefinedPositionSchema);
          
          expect(deserialized.id).toBe(refined.id);
          expect(deserialized.agent_id).toBe(refined.agent_id);
          expect(deserialized.pivot_decision).toBe(refined.pivot_decision);
          expect(deserialized.confidence_delta).toBe(refined.confidence_delta);
        }),
        { numRuns: 100 }
      );
    });

    it('FinalVerdict round-trip preserves data', () => {
      fc.assert(
        fc.property(finalVerdictArb, (verdict) => {
          const serialized = serialize(verdict, 'FinalVerdict');
          const json = JSON.stringify(serialized);
          const deserialized = deserialize(json, FinalVerdictSchema);
          
          expect(deserialized.id).toBe(verdict.id);
          expect(deserialized.session_id).toBe(verdict.session_id);
          expect(deserialized.decision).toBe(verdict.decision);
          expect(deserialized.confidence_score).toBe(verdict.confidence_score);
          expect(deserialized.confidence_level).toBe(verdict.confidence_level);
        }),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Property 22: Schema Validation Rejection**
   * *For any* JSON input that violates the expected schema (missing required fields, wrong types),
   * deserialization SHALL fail with a validation error.
   * **Validates: Requirements 14.4**
   */
  describe('Property 22: Schema Validation Rejection', () => {
    it('rejects TokenUsage with missing required fields', () => {
      fc.assert(
        fc.property(
          fc.record({
            prompt_tokens: fc.option(fc.nat(), { nil: undefined }),
            completion_tokens: fc.option(fc.nat(), { nil: undefined }),
            total_tokens: fc.option(fc.nat(), { nil: undefined }),
          }),
          (partial) => {
            // At least one required field must be missing
            if (
              partial.prompt_tokens !== undefined &&
              partial.completion_tokens !== undefined &&
              partial.total_tokens !== undefined
            ) {
              return true; // Skip valid cases
            }

            const serialized = {
              version: SCHEMA_VERSION,
              type: 'TokenUsage',
              data: partial,
              serialized_at: new Date().toISOString(),
            };
            const json = JSON.stringify(serialized);

            expect(() => deserialize(json, TokenUsageSchema)).toThrow();
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('rejects AgentPersona with invalid temperature', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 2.1, max: 100, noNaN: true }),
          (invalidTemp) => {
            const invalidPersona = {
              id: 'test',
              name: 'Test',
              provider: 'groq',
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test prompt',
              parameters: {
                temperature: invalidTemp,
              },
            };

            const serialized = {
              version: SCHEMA_VERSION,
              type: 'AgentPersona',
              data: invalidPersona,
              serialized_at: new Date().toISOString(),
            };
            const json = JSON.stringify(serialized);

            expect(() => deserialize(json, AgentPersonaSchema)).toThrow();
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('rejects Critique with invalid severity_score', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.integer({ min: 101, max: 1000 }),
            fc.integer({ min: -1000, max: -1 })
          ),
          (invalidScore) => {
            const invalidCritique = {
              id: 'test',
              reviewer_id: 'reviewer',
              target_id: 'target',
              target_position_id: 'pos',
              fallacies: [],
              missed_risks: [],
              severity_score: invalidScore,
              timestamp: new Date(),
              token_usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
            };

            const serialized = {
              version: SCHEMA_VERSION,
              type: 'Critique',
              data: invalidCritique,
              serialized_at: new Date().toISOString(),
            };
            const json = JSON.stringify(serialized);

            expect(() => deserialize(json, CritiqueSchema)).toThrow();
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('rejects FinalVerdict with invalid confidence_score', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.integer({ min: 101, max: 1000 }),
            fc.integer({ min: -1000, max: -1 })
          ),
          (invalidScore) => {
            const invalidVerdict = {
              id: 'test',
              session_id: 'session',
              decision: 'Test decision',
              confidence_score: invalidScore,
              confidence_level: 'Medium',
              risk_analysis: { identified_risks: [], overall_risk_level: 'low' },
              dissenting_opinions: [],
              action_items: [],
              synthesis_reasoning: 'Test',
              timestamp: new Date(),
              token_usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
            };

            const serialized = {
              version: SCHEMA_VERSION,
              type: 'FinalVerdict',
              data: invalidVerdict,
              serialized_at: new Date().toISOString(),
            };
            const json = JSON.stringify(serialized);

            expect(() => deserialize(json, FinalVerdictSchema)).toThrow();
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Property 23: Version Field Inclusion**
   * *For any* object serialized for persistent storage, 
   * the output JSON SHALL include a version field for schema evolution.
   * **Validates: Requirements 14.5**
   */
  describe('Property 23: Version Field Inclusion', () => {
    it('serialized output always includes version field', () => {
      fc.assert(
        fc.property(tokenUsageArb, (tokenUsage) => {
          const serialized = serialize(tokenUsage, 'TokenUsage');
          
          expect(serialized.version).toBeDefined();
          expect(serialized.version).toBe(SCHEMA_VERSION);
          expect(typeof serialized.version).toBe('string');
        }),
        { numRuns: 100 }
      );
    });

    it('serialized output includes type field', () => {
      fc.assert(
        fc.property(
          fc.tuple(tokenUsageArb, fc.string({ minLength: 1, maxLength: 50 })),
          ([data, typeName]) => {
            const serialized = serialize(data, typeName);
            
            expect(serialized.type).toBeDefined();
            expect(serialized.type).toBe(typeName);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('serialized output includes serialized_at timestamp', () => {
      fc.assert(
        fc.property(tokenUsageArb, (tokenUsage) => {
          const before = new Date().toISOString();
          const serialized = serialize(tokenUsage, 'TokenUsage');
          const after = new Date().toISOString();
          
          expect(serialized.serialized_at).toBeDefined();
          expect(serialized.serialized_at >= before).toBe(true);
          expect(serialized.serialized_at <= after).toBe(true);
        }),
        { numRuns: 100 }
      );
    });
  });
});
