/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Property-Based Tests for Agent Persona System                                ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * **Feature: cute-multi-agent-system**
 */

import * as fc from 'fast-check';
import type { AgentPersona, Provider, ModelId } from '../types';
import { validatePersona, PERSONA_PROMPTS, getPersona, getAllPersonas } from '../prompts';

// ═══════════════════════════════════════════════════════════════════════════════
// Arbitrary Generators
// ═══════════════════════════════════════════════════════════════════════════════

const providerArb = fc.constantFrom('groq', 'google', 'openai') as fc.Arbitrary<Provider>;

const modelArb = fc.constantFrom(
  'llama-3.3-70b-versatile',
  'gemini-2.5-flash',
  'gpt-4o'
) as fc.Arbitrary<ModelId>;

const validTemperatureArb = fc.double({ min: 0, max: 2, noNaN: true });
const invalidTemperatureArb = fc.oneof(
  fc.double({ min: 2.01, max: 100, noNaN: true }),
  fc.double({ min: -100, max: -0.01, noNaN: true })
);

const validTopPArb = fc.double({ min: 0, max: 1, noNaN: true });
const invalidTopPArb = fc.oneof(
  fc.double({ min: 1.01, max: 100, noNaN: true }),
  fc.double({ min: -100, max: -0.01, noNaN: true })
);

const validPersonaArb: fc.Arbitrary<AgentPersona> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  provider: providerArb,
  model: modelArb,
  system_prompt: fc.string({ minLength: 10, maxLength: 5000 }),
  parameters: fc.record({
    temperature: validTemperatureArb,
    top_p: fc.option(validTopPArb, { nil: undefined }),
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

// Custom persona with required sections in system_prompt
const customPersonaWithRequiredSectionsArb: fc.Arbitrary<AgentPersona> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }).filter(id => !id.startsWith('persona_')),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  provider: providerArb,
  model: modelArb,
  system_prompt: fc.tuple(
    fc.string({ minLength: 1, maxLength: 500 }),
    fc.string({ minLength: 1, maxLength: 500 }),
    fc.string({ minLength: 1, maxLength: 500 })
  ).map(([a, b, c]) => 
    `${a}\n\n**Prime Directive:** ${b}\n\n**Methodology:** ${c}\n\n**Tone:** Professional`
  ),
  parameters: fc.record({
    temperature: validTemperatureArb,
    top_p: fc.option(validTopPArb, { nil: undefined }),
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

// Custom persona missing required sections
const customPersonaMissingSectionsArb: fc.Arbitrary<AgentPersona> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }).filter(id => !id.startsWith('persona_')),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  provider: providerArb,
  model: modelArb,
  system_prompt: fc.string({ minLength: 10, maxLength: 1000 }).filter(s => 
    !s.toLowerCase().includes('prime directive') ||
    !s.toLowerCase().includes('methodology') ||
    !s.toLowerCase().includes('tone')
  ),
  parameters: fc.record({
    temperature: validTemperatureArb,
    top_p: fc.option(validTopPArb, { nil: undefined }),
    max_tokens: fc.option(fc.nat({ max: 10000 }), { nil: undefined }),
  }),
  metadata: fc.constant(undefined),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Property Tests
// ═══════════════════════════════════════════════════════════════════════════════

describe('Agent Persona Property Tests', () => {
  /**
   * **Property 3: Persona Parameter Validation**
   * *For any* AgentPersona with temperature outside [0, 2] or top_p outside [0, 1],
   * the system SHALL reject the persona creation with a validation error.
   * **Validates: Requirements 2.7**
   */
  describe('Property 3: Persona Parameter Validation', () => {
    it('accepts personas with valid temperature [0, 2]', () => {
      fc.assert(
        fc.property(validPersonaArb, (persona) => {
          const result = validatePersona(persona);
          
          // Should not have temperature-related errors
          const tempErrors = result.errors.filter(e => e.includes('Temperature'));
          expect(tempErrors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('rejects personas with temperature > 2', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 2.01, max: 100, noNaN: true }),
          (invalidTemp) => {
            const persona: AgentPersona = {
              id: 'persona_test',
              name: 'Test',
              provider: 'groq',
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test prompt',
              parameters: { temperature: invalidTemp },
            };
            
            const result = validatePersona(persona);
            
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('Temperature'))).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('rejects personas with temperature < 0', () => {
      fc.assert(
        fc.property(
          fc.double({ min: -100, max: -0.01, noNaN: true }),
          (invalidTemp) => {
            const persona: AgentPersona = {
              id: 'persona_test',
              name: 'Test',
              provider: 'groq',
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test prompt',
              parameters: { temperature: invalidTemp },
            };
            
            const result = validatePersona(persona);
            
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('Temperature'))).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('accepts personas with valid top_p [0, 1]', () => {
      fc.assert(
        fc.property(validTopPArb, (validTopP) => {
          const persona: AgentPersona = {
            id: 'persona_test',
            name: 'Test',
            provider: 'groq',
            model: 'llama-3.3-70b-versatile',
            system_prompt: 'Test prompt',
            parameters: { temperature: 0.5, top_p: validTopP },
          };
          
          const result = validatePersona(persona);
          
          // Should not have top_p-related errors
          const topPErrors = result.errors.filter(e => e.includes('top_p'));
          expect(topPErrors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('rejects personas with top_p > 1', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1.01, max: 100, noNaN: true }),
          (invalidTopP) => {
            const persona: AgentPersona = {
              id: 'persona_test',
              name: 'Test',
              provider: 'groq',
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test prompt',
              parameters: { temperature: 0.5, top_p: invalidTopP },
            };
            
            const result = validatePersona(persona);
            
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('top_p'))).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('rejects personas with top_p < 0', () => {
      fc.assert(
        fc.property(
          fc.double({ min: -100, max: -0.01, noNaN: true }),
          (invalidTopP) => {
            const persona: AgentPersona = {
              id: 'persona_test',
              name: 'Test',
              provider: 'groq',
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test prompt',
              parameters: { temperature: 0.5, top_p: invalidTopP },
            };
            
            const result = validatePersona(persona);
            
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('top_p'))).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Property 4: Custom Persona Validation**
   * *For any* custom persona system_prompt, the validation SHALL verify
   * presence of Prime Directive, Methodology, and Tone specifications.
   * **Validates: Requirements 2.6**
   */
  describe('Property 4: Custom Persona Validation', () => {
    it('accepts custom personas with all required sections', () => {
      fc.assert(
        fc.property(customPersonaWithRequiredSectionsArb, (persona) => {
          const result = validatePersona(persona);
          
          // Should not have section-related errors
          const sectionErrors = result.errors.filter(e => 
            e.includes('Prime Directive') || 
            e.includes('Methodology') || 
            e.includes('Tone')
          );
          expect(sectionErrors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('rejects custom personas missing Prime Directive', () => {
      const persona: AgentPersona = {
        id: 'custom_test',
        name: 'Test',
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        system_prompt: 'This is a test prompt with Methodology and Tone but no directive.',
        parameters: { temperature: 0.5 },
      };
      
      const result = validatePersona(persona);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Prime Directive'))).toBe(true);
    });

    it('rejects custom personas missing Methodology', () => {
      const persona: AgentPersona = {
        id: 'custom_test',
        name: 'Test',
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        system_prompt: 'This has Prime Directive and Tone but no method.',
        parameters: { temperature: 0.5 },
      };
      
      const result = validatePersona(persona);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Methodology'))).toBe(true);
    });

    it('rejects custom personas missing Tone', () => {
      const persona: AgentPersona = {
        id: 'custom_test',
        name: 'Test',
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        system_prompt: 'This has Prime Directive and Methodology but no style.',
        parameters: { temperature: 0.5 },
      };
      
      const result = validatePersona(persona);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Tone'))).toBe(true);
    });

    it('built-in personas always pass validation', () => {
      const builtInPersonas = getAllPersonas();
      
      for (const persona of builtInPersonas) {
        const result = validatePersona(persona);
        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
      }
    });

    it('built-in personas have valid temperature and top_p', () => {
      const builtInPersonas = getAllPersonas();
      
      for (const persona of builtInPersonas) {
        expect(persona.parameters.temperature).toBeGreaterThanOrEqual(0);
        expect(persona.parameters.temperature).toBeLessThanOrEqual(2);
        
        if (persona.parameters.top_p !== undefined) {
          expect(persona.parameters.top_p).toBeGreaterThanOrEqual(0);
          expect(persona.parameters.top_p).toBeLessThanOrEqual(1);
        }
      }
    });
  });
});
