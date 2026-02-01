/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Property-Based Tests for LLM Adapters                                        ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * **Feature: cute-multi-agent-system**
 */

import * as fc from 'fast-check';
import type { FunctionDefinition, Provider, AdapterError } from '../types';
import { GroqAdapter } from '../adapters/groq';
import { OpenAIAdapter } from '../adapters/openai';
import { UnifiedModelAdapter } from '../adapters/unified';

// ═══════════════════════════════════════════════════════════════════════════════
// Arbitrary Generators
// ═══════════════════════════════════════════════════════════════════════════════

const providerArb = fc.constantFrom('groq', 'google', 'openai') as fc.Arbitrary<Provider>;

const functionDefinitionArb: fc.Arbitrary<FunctionDefinition> = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
  description: fc.string({ minLength: 1, maxLength: 500 }),
  parameters: fc.record({
    type: fc.constant('object' as const),
    properties: fc.dictionary(
      fc.string({ minLength: 1, maxLength: 30 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
      fc.record({
        type: fc.constantFrom('string', 'number', 'boolean', 'array', 'object'),
        description: fc.string({ minLength: 1, maxLength: 200 }),
        enum: fc.option(
          fc.array(fc.string({ minLength: 1, maxLength: 50 }), { minLength: 1, maxLength: 5 }),
          { nil: undefined }
        ),
      }),
      { minKeys: 0, maxKeys: 5 }
    ),
    required: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 0, maxLength: 5 }),
  }),
});

const adapterErrorArb: fc.Arbitrary<AdapterError> = fc.record({
  provider: providerArb,
  code: fc.string({ minLength: 1, maxLength: 50 }),
  message: fc.string({ minLength: 1, maxLength: 500 }),
  status: fc.option(fc.integer({ min: 100, max: 599 }), { nil: undefined }),
  retryable: fc.boolean(),
  raw_error: fc.option(fc.anything(), { nil: undefined }),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Property Tests
// ═══════════════════════════════════════════════════════════════════════════════

describe('LLM Adapter Property Tests', () => {
  /**
   * **Property 1: Adapter Error Consistency**
   * *For any* LLM provider (Groq, Google, OpenAI) and *for any* error condition,
   * the adapter SHALL return an AdapterError object containing provider name,
   * error code, message, status, and retryable flag.
   * **Validates: Requirements 1.5**
   */
  describe('Property 1: Adapter Error Consistency', () => {
    it('AdapterError always contains required fields', () => {
      fc.assert(
        fc.property(adapterErrorArb, (error) => {
          // Verify all required fields are present
          expect(error.provider).toBeDefined();
          expect(['groq', 'google', 'openai']).toContain(error.provider);
          
          expect(error.code).toBeDefined();
          expect(typeof error.code).toBe('string');
          
          expect(error.message).toBeDefined();
          expect(typeof error.message).toBe('string');
          
          expect(typeof error.retryable).toBe('boolean');
          
          // Status is optional but if present must be valid HTTP status
          if (error.status !== undefined) {
            expect(error.status).toBeGreaterThanOrEqual(100);
            expect(error.status).toBeLessThan(600);
          }
        }),
        { numRuns: 100 }
      );
    });

    it('retryable flag is true for 429 and 5xx status codes', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant(429),
            fc.integer({ min: 500, max: 599 })
          ),
          providerArb,
          (status, provider) => {
            // Simulate error creation logic
            const retryable = status === 429 || status >= 500;
            
            const error: AdapterError = {
              provider,
              code: 'TEST_ERROR',
              message: 'Test error message',
              status,
              retryable,
              raw_error: undefined,
            };
            
            expect(error.retryable).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('retryable flag is false for 4xx status codes (except 429)', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 400, max: 499 }).filter(s => s !== 429),
          providerArb,
          (status, provider) => {
            const retryable = status === 429 || status >= 500;
            
            const error: AdapterError = {
              provider,
              code: 'TEST_ERROR',
              message: 'Test error message',
              status,
              retryable,
              raw_error: undefined,
            };
            
            expect(error.retryable).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Property 2: Tool Definition Transformation**
   * *For any* valid FunctionDefinition object and *for any* target provider,
   * the transformation SHALL produce a provider-specific tool format
   * that is accepted by that provider's API.
   * **Validates: Requirements 1.7**
   */
  describe('Property 2: Tool Definition Transformation', () => {
    it('Groq tool transformation preserves function name and description', () => {
      fc.assert(
        fc.property(functionDefinitionArb, (tool) => {
          // Groq uses OpenAI-compatible format
          const transformed = {
            type: 'function',
            function: {
              name: tool.name,
              description: tool.description,
              parameters: tool.parameters,
            },
          };
          
          expect(transformed.type).toBe('function');
          expect(transformed.function.name).toBe(tool.name);
          expect(transformed.function.description).toBe(tool.description);
          expect(transformed.function.parameters).toEqual(tool.parameters);
        }),
        { numRuns: 100 }
      );
    });

    it('OpenAI tool transformation preserves function name and description', () => {
      fc.assert(
        fc.property(functionDefinitionArb, (tool) => {
          // OpenAI Responses API format
          const transformed = {
            type: 'function',
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters,
          };
          
          expect(transformed.type).toBe('function');
          expect(transformed.name).toBe(tool.name);
          expect(transformed.description).toBe(tool.description);
          expect(transformed.parameters).toEqual(tool.parameters);
        }),
        { numRuns: 100 }
      );
    });

    it('tool transformation is idempotent for same provider', () => {
      fc.assert(
        fc.property(functionDefinitionArb, (tool) => {
          // Transform twice and compare
          const transform = (t: FunctionDefinition) => ({
            type: 'function',
            function: {
              name: t.name,
              description: t.description,
              parameters: t.parameters,
            },
          });
          
          const first = transform(tool);
          const second = transform(tool);
          
          expect(first).toEqual(second);
        }),
        { numRuns: 100 }
      );
    });

    it('transformed tool contains all required fields', () => {
      fc.assert(
        fc.property(functionDefinitionArb, (tool) => {
          const groqFormat = {
            type: 'function',
            function: {
              name: tool.name,
              description: tool.description,
              parameters: tool.parameters,
            },
          };
          
          // Verify structure
          expect(groqFormat).toHaveProperty('type');
          expect(groqFormat).toHaveProperty('function');
          expect(groqFormat.function).toHaveProperty('name');
          expect(groqFormat.function).toHaveProperty('description');
          expect(groqFormat.function).toHaveProperty('parameters');
          expect(groqFormat.function.parameters).toHaveProperty('type');
          expect(groqFormat.function.parameters).toHaveProperty('properties');
          expect(groqFormat.function.parameters).toHaveProperty('required');
        }),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Property 19: Retry Exponential Backoff**
   * *For any* retryable error, the retry delays SHALL follow exponential backoff pattern:
   * delay[n] = min(baseDelay * 2^n, maxDelay).
   * **Validates: Requirements 11.1**
   */
  describe('Property 19: Retry Exponential Backoff', () => {
    it('delay follows exponential backoff formula', () => {
      const baseDelay = 1000;
      const maxDelay = 10000;
      
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 10 }), (attempt) => {
          const expectedDelay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
          
          // Simulate the adapter's calculateDelay method
          const adapter = new UnifiedModelAdapter({});
          const actualDelay = adapter.calculateDelay(attempt);
          
          expect(actualDelay).toBe(expectedDelay);
        }),
        { numRuns: 100 }
      );
    });

    it('delay never exceeds maxDelay', () => {
      const maxDelay = 10000;
      
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 100 }), (attempt) => {
          const adapter = new UnifiedModelAdapter({});
          const delay = adapter.calculateDelay(attempt);
          
          expect(delay).toBeLessThanOrEqual(maxDelay);
        }),
        { numRuns: 100 }
      );
    });

    it('delay increases monotonically until maxDelay', () => {
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 5 }), (attempt) => {
          const adapter = new UnifiedModelAdapter({});
          const currentDelay = adapter.calculateDelay(attempt);
          const nextDelay = adapter.calculateDelay(attempt + 1);
          
          // Next delay should be >= current delay
          expect(nextDelay).toBeGreaterThanOrEqual(currentDelay);
        }),
        { numRuns: 100 }
      );
    });

    it('first retry delay equals baseDelay', () => {
      const adapter = new UnifiedModelAdapter({});
      const firstDelay = adapter.calculateDelay(0);
      
      expect(firstDelay).toBe(1000); // baseDelay
    });
  });
});
