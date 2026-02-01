/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Property-Based Tests for Template Management                                 ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import * as fc from 'fast-check';
import { validateTemplate, TemplateManager } from '../templates';
import type { CouncilTemplate, AgentPersona } from '../types';

// ═══════════════════════════════════════════════════════════════════════════════
// Arbitrary Generators
// ═══════════════════════════════════════════════════════════════════════════════

const validAgentArb: fc.Arbitrary<AgentPersona> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
  name: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
  provider: fc.constantFrom('groq', 'google', 'openai') as fc.Arbitrary<'groq' | 'google' | 'openai'>,
  model: fc.constantFrom('llama-3.3-70b-versatile', 'gemini-2.5-flash', 'gpt-4o'),
  system_prompt: fc.string({ minLength: 10, maxLength: 1000 }).filter(s => s.trim().length > 0),
  parameters: fc.record({
    temperature: fc.double({ min: 0, max: 2, noNaN: true }),
    top_p: fc.option(fc.double({ min: 0, max: 1, noNaN: true }), { nil: undefined }),
    max_tokens: fc.option(fc.nat({ max: 10000 }), { nil: undefined }),
  }),
});

const validTemplateArb: fc.Arbitrary<CouncilTemplate> = fc.record({
  template_id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
  description: fc.option(fc.string({ minLength: 1, maxLength: 500 }), { nil: undefined }),
  agents: fc.array(validAgentArb, { minLength: 3, maxLength: 5 }),
  output_format: fc.record({
    sections: fc.array(fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0), { minLength: 1, maxLength: 5 }),
    tone: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
  }),
  version: fc.nat({ max: 100 }),
  created_at: fc.date(),
  updated_at: fc.date(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Property Tests
// ═══════════════════════════════════════════════════════════════════════════════

describe('Template Management Property Tests', () => {
  /**
   * **Property 14: Template Validation Completeness**
   * *For any* CouncilTemplate, validation SHALL check all required fields:
   * template_id, name, agents[], output_format with sections[] and tone.
   * **Validates: Requirements 7.1, 7.2, 7.3**
   */
  describe('Property 14: Template Validation Completeness', () => {
    it('valid templates pass validation', () => {
      fc.assert(
        fc.property(validTemplateArb, (template) => {
          const result = validateTemplate(template);
          expect(result.valid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('missing template_id fails validation', () => {
      fc.assert(
        fc.property(validTemplateArb, (template) => {
          const invalid = { ...template, template_id: '' };
          const result = validateTemplate(invalid);
          expect(result.valid).toBe(false);
          expect(result.errors.some(e => e.includes('template_id'))).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('missing name fails validation', () => {
      fc.assert(
        fc.property(validTemplateArb, (template) => {
          const invalid = { ...template, name: '' };
          const result = validateTemplate(invalid);
          expect(result.valid).toBe(false);
          expect(result.errors.some(e => e.includes('name'))).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('fewer than 3 agents fails validation', () => {
      fc.assert(
        fc.property(
          validTemplateArb,
          fc.array(validAgentArb, { minLength: 1, maxLength: 2 }),
          (template, agents) => {
            const invalid = { ...template, agents };
            const result = validateTemplate(invalid);
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('3 agents'))).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('more than 5 agents fails validation', () => {
      fc.assert(
        fc.property(
          validTemplateArb,
          fc.array(validAgentArb, { minLength: 6, maxLength: 8 }),
          (template, agents) => {
            const invalid = { ...template, agents };
            const result = validateTemplate(invalid);
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('5 agents'))).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('missing output_format.sections fails validation', () => {
      fc.assert(
        fc.property(validTemplateArb, (template) => {
          const invalid = { 
            ...template, 
            output_format: { ...template.output_format, sections: [] } 
          };
          const result = validateTemplate(invalid);
          expect(result.valid).toBe(false);
          expect(result.errors.some(e => e.includes('sections'))).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('missing output_format.tone fails validation', () => {
      fc.assert(
        fc.property(validTemplateArb, (template) => {
          const invalid = { 
            ...template, 
            output_format: { ...template.output_format, tone: '' } 
          };
          const result = validateTemplate(invalid);
          expect(result.valid).toBe(false);
          expect(result.errors.some(e => e.includes('tone'))).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('agent with invalid provider fails validation', () => {
      fc.assert(
        fc.property(validTemplateArb, (template) => {
          const invalidAgent = { ...template.agents[0], provider: 'invalid' as any };
          const invalid = { ...template, agents: [invalidAgent, ...template.agents.slice(1)] };
          const result = validateTemplate(invalid);
          expect(result.valid).toBe(false);
          expect(result.errors.some(e => e.includes('provider'))).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('agent with invalid temperature fails validation', () => {
      fc.assert(
        fc.property(
          validTemplateArb,
          fc.double({ min: 2.1, max: 10, noNaN: true }),
          (template, temp) => {
            const invalidAgent = { 
              ...template.agents[0], 
              parameters: { ...template.agents[0]!.parameters, temperature: temp } 
            };
            const invalid = { ...template, agents: [invalidAgent, ...template.agents.slice(1)] };
            const result = validateTemplate(invalid);
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('temperature'))).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 15: Template Versioning**
   * *For any* template update operation, the version number SHALL increment by exactly 1.
   * **Validates: Requirements 7.5**
   */
  describe('Property 15: Template Versioning', () => {
    it('version increments by 1 on update', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 3, max: 5 }),
          fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
          (numAgents, newName) => {
            const manager = new TemplateManager();
            
            // Create agents with unique IDs
            const agents: AgentPersona[] = Array.from({ length: numAgents }, (_, i) => ({
              id: `agent_${i}`,
              name: `Agent ${i}`,
              provider: 'groq' as const,
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test system prompt for agent',
              parameters: { temperature: 0.7 },
            }));

            const template = manager.createTemplate({
              name: 'Test Template',
              agents,
              output_format: { sections: ['Decision'], tone: 'professional' },
            });

            const initialVersion = template.version;
            expect(initialVersion).toBe(1);

            const updated = manager.updateTemplate(template.template_id, { name: newName });
            expect(updated.version).toBe(initialVersion + 1);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('multiple updates increment version correctly', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 5 }),
          (updateCount) => {
            const manager = new TemplateManager();
            
            const agents: AgentPersona[] = Array.from({ length: 3 }, (_, i) => ({
              id: `agent_${i}`,
              name: `Agent ${i}`,
              provider: 'groq' as const,
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test system prompt for agent',
              parameters: { temperature: 0.7 },
            }));

            const template = manager.createTemplate({
              name: 'Test Template',
              agents,
              output_format: { sections: ['Decision'], tone: 'professional' },
            });

            let current = template;
            for (let i = 0; i < updateCount; i++) {
              current = manager.updateTemplate(current.template_id, { name: `Updated ${i}` });
            }

            expect(current.version).toBe(1 + updateCount);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 16: Template CRUD Operations**
   * *For any* template, CRUD operations maintain data integrity.
   * **Validates: Requirements 7.4**
   */
  describe('Property 16: Template CRUD Operations', () => {
    it('created template can be retrieved', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
          (name) => {
            const manager = new TemplateManager();
            
            const agents: AgentPersona[] = Array.from({ length: 3 }, (_, i) => ({
              id: `agent_${i}`,
              name: `Agent ${i}`,
              provider: 'groq' as const,
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test system prompt for agent',
              parameters: { temperature: 0.7 },
            }));

            const created = manager.createTemplate({
              name,
              agents,
              output_format: { sections: ['Decision'], tone: 'professional' },
            });

            const retrieved = manager.getTemplate(created.template_id);
            expect(retrieved).toBeDefined();
            expect(retrieved?.name).toBe(name);
            expect(retrieved?.template_id).toBe(created.template_id);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('deleted template cannot be retrieved', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
          (name) => {
            const manager = new TemplateManager();
            
            const agents: AgentPersona[] = Array.from({ length: 3 }, (_, i) => ({
              id: `agent_${i}`,
              name: `Agent ${i}`,
              provider: 'groq' as const,
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test system prompt for agent',
              parameters: { temperature: 0.7 },
            }));

            const created = manager.createTemplate({
              name,
              agents,
              output_format: { sections: ['Decision'], tone: 'professional' },
            });

            const deleted = manager.deleteTemplate(created.template_id);
            expect(deleted).toBe(true);

            const retrieved = manager.getTemplate(created.template_id);
            expect(retrieved).toBeUndefined();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('listTemplates respects pagination', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 5 }),
          fc.integer({ min: 1, max: 3 }),
          (count, limit) => {
            const manager = new TemplateManager();
            
            // Create multiple templates
            for (let i = 0; i < count; i++) {
              const agents: AgentPersona[] = Array.from({ length: 3 }, (_, j) => ({
                id: `agent_${i}_${j}`,
                name: `Agent ${j}`,
                provider: 'groq' as const,
                model: 'llama-3.3-70b-versatile',
                system_prompt: 'Test system prompt for agent',
                parameters: { temperature: 0.7 },
              }));

              manager.createTemplate({
                name: `Template ${i}`,
                agents,
                output_format: { sections: ['Decision'], tone: 'professional' },
              });
            }

            const listed = manager.listTemplates({ limit });
            expect(listed.length).toBeLessThanOrEqual(limit);
            expect(listed.length).toBeLessThanOrEqual(count);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * **Property 17: Template Instantiation**
   * *For any* template instantiation, all agents are created with unique IDs.
   * **Validates: Requirements 7.4, 7.6**
   */
  describe('Property 17: Template Instantiation', () => {
    it('instantiated agents have unique IDs', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 3, max: 5 }),
          (numAgents) => {
            const manager = new TemplateManager();
            
            const agents: AgentPersona[] = Array.from({ length: numAgents }, (_, i) => ({
              id: `agent_${i}`,
              name: `Agent ${i}`,
              provider: 'groq' as const,
              model: 'llama-3.3-70b-versatile',
              system_prompt: 'Test system prompt for agent',
              parameters: { temperature: 0.7 },
            }));

            const template = manager.createTemplate({
              name: 'Test Template',
              agents,
              output_format: { sections: ['Decision'], tone: 'professional' },
            });

            const instances = manager.instantiateTemplate(template.template_id);
            
            expect(instances.length).toBe(numAgents);
            
            const ids = instances.map(a => a.id);
            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(numAgents);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('instantiated agents preserve original properties', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 3, max: 5 }),
          (numAgents) => {
            const manager = new TemplateManager();
            
            const agents: AgentPersona[] = Array.from({ length: numAgents }, (_, i) => ({
              id: `agent_${i}`,
              name: `Agent ${i}`,
              provider: 'groq' as const,
              model: 'llama-3.3-70b-versatile',
              system_prompt: `System prompt for agent ${i}`,
              parameters: { temperature: 0.5 + i * 0.1 },
            }));

            const template = manager.createTemplate({
              name: 'Test Template',
              agents,
              output_format: { sections: ['Decision'], tone: 'professional' },
            });

            const instances = manager.instantiateTemplate(template.template_id);
            
            for (let i = 0; i < numAgents; i++) {
              expect(instances[i]?.name).toBe(agents[i]?.name);
              expect(instances[i]?.provider).toBe(agents[i]?.provider);
              expect(instances[i]?.model).toBe(agents[i]?.model);
              expect(instances[i]?.system_prompt).toBe(agents[i]?.system_prompt);
            }
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
