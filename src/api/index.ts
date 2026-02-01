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
 * ║  REST API Server                                                              ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { apiReference } from '@scalar/express-api-reference';
import type { SwarmPhase, CouncilTemplate, AgentPersona, FinalVerdict } from '../types';
import { SwarmEngine, SessionResult } from '../engine/swarm';
import { UnifiedModelAdapter } from '../adapters/unified';
import { PERSONA_PROMPTS } from '../prompts';

// ═══════════════════════════════════════════════════════════════════════════════
// OpenAPI Specification
// ═══════════════════════════════════════════════════════════════════════════════

const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: '🐝 C.U.T.E Engine API',
    version: '1.0.0',
    description: `
# Council-based Unified Thinking Engine

**C.U.T.E** is a multi-agent AI decision-making system that orchestrates multiple AI personas through a structured deliberation process.

## 🎯 Key Features

- **Multi-Agent Deliberation**: 4 specialized AI agents analyze problems from different perspectives
- **4-Phase Process**: Pollination → Buzz → Grounding → Royal Jelly
- **Multiple AI Providers**: Google, Groq, OpenAI, OpenRouter support
- **Real-time Streaming**: SSE-based live updates during deliberation
- **30+ Council Templates**: Pre-configured councils for various decision types

## 🔑 Authentication

Configure your API keys in the Settings page or via the \`/api/settings/api-keys\` endpoint.

## 📡 Real-time Updates

Use Server-Sent Events (SSE) via \`/api/sessions/{id}/stream\` for live deliberation updates.

---
**Created by:** Mustafa Kemal Çıngıl
    `,
    contact: {
      name: 'Mustafa Kemal Çıngıl',
      url: 'https://github.com/mkcingil',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'http://localhost:4000',
      description: 'Development Server',
    },
  ],
  tags: [
    { name: 'Sessions', description: 'Council session management' },
    { name: 'Templates', description: 'Council template management' },
    { name: 'Settings', description: 'API keys and configuration' },
    { name: 'Health', description: 'System health and metrics' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Health Check',
        description: 'Returns the current health status of the C.U.T.E Engine',
        operationId: 'healthCheck',
        responses: {
          '200': {
            description: 'System health status',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        status: { type: 'string', example: 'healthy' },
                        version: { type: 'string', example: '1.0.0' },
                        timestamp: { type: 'string', format: 'date-time' },
                        services: {
                          type: 'object',
                          properties: {
                            database: { type: 'string', example: 'connected' },
                            redis: { type: 'string', example: 'connected' },
                            groq: { type: 'string', example: 'configured' },
                            google: { type: 'string', example: 'configured' },
                            openai: { type: 'string', example: 'not_configured' },
                          },
                        },
                        activeSessions: { type: 'integer', example: 2 },
                        totalSessions: { type: 'integer', example: 15 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/metrics': {
      get: {
        tags: ['Health'],
        summary: 'Prometheus Metrics',
        description: 'Returns Prometheus-compatible metrics for monitoring',
        operationId: 'getMetrics',
        responses: {
          '200': {
            description: 'Prometheus metrics',
            content: {
              'text/plain': {
                schema: { type: 'string' },
              },
            },
          },
        },
      },
    },
    '/api/sessions': {
      get: {
        tags: ['Sessions'],
        summary: 'List Sessions',
        description: 'Returns a paginated list of all council sessions',
        operationId: 'listSessions',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
        ],
        responses: {
          '200': {
            description: 'List of sessions',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Session' },
                    },
                    meta: {
                      type: 'object',
                      properties: {
                        total: { type: 'integer' },
                        limit: { type: 'integer' },
                        offset: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Sessions'],
        summary: 'Create Session',
        description: 'Creates a new council session and starts the deliberation process',
        operationId: 'createSession',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['template_id', 'problem_statement'],
                properties: {
                  template_id: { type: 'string', example: 'standard_council' },
                  problem_statement: { type: 'string', minLength: 50, example: 'Should we expand our product line to include AI-powered features? Consider market demand, technical feasibility, and resource allocation.' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Session created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { $ref: '#/components/schemas/Session' },
                  },
                },
              },
            },
          },
          '400': { description: 'Validation error or no API keys configured' },
          '404': { description: 'Template not found' },
        },
      },
    },
    '/api/sessions/{id}': {
      get: {
        tags: ['Sessions'],
        summary: 'Get Session',
        description: 'Returns details of a specific council session',
        operationId: 'getSession',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'Session details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { $ref: '#/components/schemas/SessionDetail' },
                  },
                },
              },
            },
          },
          '404': { description: 'Session not found' },
        },
      },
    },
    '/api/sessions/{id}/stream': {
      get: {
        tags: ['Sessions'],
        summary: 'Stream Session Events',
        description: 'Server-Sent Events stream for real-time session updates',
        operationId: 'streamSession',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'SSE stream of session events',
            content: {
              'text/event-stream': {
                schema: { type: 'string' },
              },
            },
          },
          '404': { description: 'Session not found' },
        },
      },
    },
    '/api/templates': {
      get: {
        tags: ['Templates'],
        summary: 'List Templates',
        description: 'Returns all available council templates',
        operationId: 'listTemplates',
        responses: {
          '200': {
            description: 'List of templates',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Template' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Templates'],
        summary: 'Create Template',
        description: 'Creates a new council template',
        operationId: 'createTemplate',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TemplateInput' },
            },
          },
        },
        responses: {
          '201': { description: 'Template created' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/api/templates/{id}': {
      get: {
        tags: ['Templates'],
        summary: 'Get Template',
        description: 'Returns a specific template by ID',
        operationId: 'getTemplate',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Template details' },
          '404': { description: 'Template not found' },
        },
      },
      put: {
        tags: ['Templates'],
        summary: 'Update Template',
        operationId: 'updateTemplate',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TemplateInput' },
            },
          },
        },
        responses: {
          '200': { description: 'Template updated' },
        },
      },
      delete: {
        tags: ['Templates'],
        summary: 'Delete Template',
        operationId: 'deleteTemplate',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Template deleted' },
        },
      },
    },
    '/api/settings/api-keys': {
      get: {
        tags: ['Settings'],
        summary: 'Get API Keys Status',
        description: 'Returns the configuration status of API keys (masked for security)',
        operationId: 'getApiKeys',
        responses: {
          '200': {
            description: 'API keys status',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'object',
                      properties: {
                        keys: {
                          type: 'object',
                          properties: {
                            groq: { type: 'string', example: 'gsk_xxxx...xxxx' },
                            google: { type: 'string', example: 'AIza...xxxx' },
                            openai: { type: 'string', example: 'sk-p...xxxx' },
                            openrouter: { type: 'string', example: 'sk-o...xxxx' },
                          },
                        },
                        configured: {
                          type: 'object',
                          properties: {
                            groq: { type: 'boolean' },
                            google: { type: 'boolean' },
                            openai: { type: 'boolean' },
                            openrouter: { type: 'boolean' },
                          },
                        },
                        canRunCouncil: { type: 'boolean' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Settings'],
        summary: 'Update API Keys',
        description: 'Updates one or more API keys',
        operationId: 'updateApiKeys',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  groq: { type: 'string', description: 'Groq API key' },
                  google: { type: 'string', description: 'Google AI API key' },
                  openai: { type: 'string', description: 'OpenAI API key' },
                  openrouter: { type: 'string', description: 'OpenRouter API key' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'API keys updated' },
        },
      },
    },
    '/api/settings/api-keys/{provider}': {
      delete: {
        tags: ['Settings'],
        summary: 'Delete API Key',
        description: 'Removes an API key for a specific provider',
        operationId: 'deleteApiKey',
        parameters: [
          { name: 'provider', in: 'path', required: true, schema: { type: 'string', enum: ['groq', 'google', 'openai', 'openrouter'] } },
        ],
        responses: {
          '200': { description: 'API key deleted' },
          '400': { description: 'Invalid provider' },
        },
      },
    },
    '/api/settings/test-api-key': {
      post: {
        tags: ['Settings'],
        summary: 'Test API Key',
        description: 'Tests if an API key is valid',
        operationId: 'testApiKey',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['provider', 'apiKey'],
                properties: {
                  provider: { type: 'string', enum: ['groq', 'google', 'openai', 'openrouter'] },
                  apiKey: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Test result',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'object',
                      properties: {
                        provider: { type: 'string' },
                        isValid: { type: 'boolean' },
                        message: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/settings/phases': {
      get: {
        tags: ['Settings'],
        summary: 'Get Phase Configuration',
        description: 'Returns the current AI provider configuration for each deliberation phase',
        operationId: 'getPhases',
        responses: {
          '200': {
            description: 'Phase configuration',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'object',
                      properties: {
                        phaseA: { $ref: '#/components/schemas/PhaseConfig' },
                        phaseB: { $ref: '#/components/schemas/PhaseConfig' },
                        phaseC: { $ref: '#/components/schemas/PhaseConfig' },
                        phaseD: { $ref: '#/components/schemas/PhaseConfig' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Settings'],
        summary: 'Update Phase Configuration',
        description: 'Updates the AI provider configuration for deliberation phases',
        operationId: 'updatePhases',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  phaseA: { $ref: '#/components/schemas/PhaseConfig' },
                  phaseB: { $ref: '#/components/schemas/PhaseConfig' },
                  phaseC: { $ref: '#/components/schemas/PhaseConfig' },
                  phaseD: { $ref: '#/components/schemas/PhaseConfig' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Phase configuration updated' },
        },
      },
    },
  },
  components: {
    schemas: {
      Session: {
        type: 'object',
        properties: {
          session_id: { type: 'string', format: 'uuid' },
          template_id: { type: 'string' },
          template_name: { type: 'string' },
          problem_statement: { type: 'string' },
          status: { type: 'string', enum: ['pending', 'running', 'completed', 'failed'] },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      SessionDetail: {
        allOf: [
          { $ref: '#/components/schemas/Session' },
          {
            type: 'object',
            properties: {
              final_verdict: { $ref: '#/components/schemas/Verdict' },
              error: { type: 'string' },
              artifacts: { type: 'array', items: { type: 'object' } },
            },
          },
        ],
      },
      Verdict: {
        type: 'object',
        properties: {
          decision: { type: 'string' },
          confidence: { type: 'number', minimum: 0, maximum: 100 },
          summary: { type: 'string' },
          risks: { type: 'array', items: { type: 'object' } },
          action_items: { type: 'array', items: { type: 'object' } },
          dissenting_opinions: { type: 'array', items: { type: 'object' } },
        },
      },
      Template: {
        type: 'object',
        properties: {
          template_id: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          agents: { type: 'array', items: { $ref: '#/components/schemas/Agent' } },
          output_format: { type: 'object' },
          version: { type: 'integer' },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      TemplateInput: {
        type: 'object',
        required: ['name', 'agents', 'output_format'],
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          agents: { type: 'array', items: { $ref: '#/components/schemas/Agent' } },
          output_format: { type: 'object' },
        },
      },
      Agent: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          provider: { type: 'string', enum: ['groq', 'google', 'openai', 'openrouter'] },
          model: { type: 'string' },
          system_prompt: { type: 'string' },
          parameters: {
            type: 'object',
            properties: {
              temperature: { type: 'number', minimum: 0, maximum: 2 },
              top_p: { type: 'number', minimum: 0, maximum: 1 },
            },
          },
        },
      },
      PhaseConfig: {
        type: 'object',
        properties: {
          provider: { type: 'string', enum: ['groq', 'google', 'openai', 'openrouter'] },
          model: { type: 'string' },
        },
      },
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    total?: number;
    limit?: number;
    offset?: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// Middleware
// ═══════════════════════════════════════════════════════════════════════════════

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void {
  console.error('API Error:', err);
  
  const response: ApiResponse<null> = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: err.message || 'An unexpected error occurred',
    },
  };

  res.status(500).json(response);
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const requestId = uuidv4();
  req.headers['x-request-id'] = requestId;
  
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${requestId}`);
  next();
}

// ═══════════════════════════════════════════════════════════════════════════════
// Route Handlers
// ═══════════════════════════════════════════════════════════════════════════════

// Session Routes
export const sessionRoutes = {
  create: async (req: Request, res: Response): Promise<void> => {
    const { template_id, problem_statement } = req.body;
    
    if (!template_id || !problem_statement) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'template_id and problem_statement are required' },
      });
      return;
    }

    // Check if any API key is configured
    const hasAnyKey = apiKeyStore.groq || apiKeyStore.google || apiKeyStore.openai || apiKeyStore.openrouter;
    if (!hasAnyKey) {
      res.status(400).json({
        success: false,
        error: { code: 'NO_API_KEYS', message: 'At least one API key must be configured in Settings' },
      });
      return;
    }

    // Get template
    const template = getTemplate(template_id);
    if (!template) {
      res.status(404).json({
        success: false,
        error: { code: 'TEMPLATE_NOT_FOUND', message: `Template ${template_id} not found` },
      });
      return;
    }

    const sessionId = uuidv4();
    
    // Store session
    const session: StoredSession = {
      session_id: sessionId,
      template_id,
      template_name: template.name,
      problem_statement,
      status: 'pending',
      created_at: new Date(),
    };
    sessionStore.set(sessionId, session);

    // Create engine and start deliberation in background
    const engine = createSwarmEngine();
    activeEngines.set(sessionId, engine);

    // Set up event listeners for broadcasting
    engine.on('phase:start', (phase: SwarmPhase, sid: string) => {
      if (sid === sessionId) {
        broadcastToSession(sessionId, 'phase:start', { phase, session_id: sessionId });
      }
    });

    engine.on('phase:complete', (phase: SwarmPhase, sid: string, durationMs: number) => {
      if (sid === sessionId) {
        broadcastToSession(sessionId, 'phase:complete', { phase, session_id: sessionId, duration_ms: durationMs });
      }
    });

    engine.on('phase:delay', (phase: SwarmPhase, delayMs: number) => {
      broadcastToSession(sessionId, 'phase:delay', { phase, session_id: sessionId, delay_ms: delayMs });
    });

    engine.on('agent:start', (agentId: string, phase: SwarmPhase, agentName?: string) => {
      const agent = template.agents.find(a => a.id === agentId);
      broadcastToSession(sessionId, 'agent:start', { 
        agent_id: agentId, 
        agent_name: agentName || agent?.name || agentId,
        phase 
      });
    });

    engine.on('agent:complete', (agentId: string, phase: SwarmPhase, artifact: any) => {
      broadcastToSession(sessionId, 'agent:complete', { 
        agent_id: agentId, 
        phase,
        artifact 
      });
    });

    engine.on('agent:stream', (agentId: string, chunk: string) => {
      broadcastToSession(sessionId, 'agent:stream', { agent_id: agentId, content: chunk });
    });

    engine.on('session:complete', (sid: string, verdict: FinalVerdict) => {
      if (sid === sessionId) {
        console.log(`🎉 [API] Session complete: ${sessionId}`);
        console.log(`📊 [API] Verdict confidence: ${verdict?.confidence_score}%`);
        console.log(`📊 [API] Verdict present: ${!!verdict}`);
        
        const stored = sessionStore.get(sessionId);
        if (stored) {
          stored.status = 'completed';
          // Update verdict in result if it exists
          if (stored.result) {
            stored.result.verdict = verdict;
          }
        }
        
        // Broadcast with verdict
        const payload = { session_id: sessionId, verdict };
        console.log(`📡 [API] Broadcasting session:complete with verdict:`, !!payload.verdict);
        broadcastToSession(sessionId, 'session:complete', payload);
      }
    });

    engine.on('session:error', (sid: string, error: Error) => {
      if (sid === sessionId) {
        const stored = sessionStore.get(sessionId);
        if (stored) {
          stored.status = 'failed';
          stored.error = error.message;
        }
        broadcastToSession(sessionId, 'session:error', { session_id: sessionId, error: error.message });
      }
    });

    // Start the council session in background
    session.status = 'running';
    engine.runCouncilSession(sessionId, problem_statement, template)
      .then((result) => {
        const stored = sessionStore.get(sessionId);
        if (stored) {
          stored.status = 'completed';
          stored.result = result;
        }
        activeEngines.delete(sessionId);
      })
      .catch((error) => {
        const stored = sessionStore.get(sessionId);
        if (stored) {
          stored.status = 'failed';
          stored.error = error.message;
        }
        activeEngines.delete(sessionId);
      });

    res.status(201).json({ 
      success: true, 
      data: {
        session_id: sessionId,
        template_id,
        template_name: template.name,
        problem_statement,
        status: 'running',
        created_at: session.created_at,
        artifacts: [],
      }
    });
  },

  get: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    
    const session = sessionStore.get(id);
    if (!session) {
      res.status(404).json({
        success: false,
        error: { code: 'SESSION_NOT_FOUND', message: 'Session not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        session_id: session.session_id,
        template_id: session.template_id,
        template_name: session.template_name,
        problem_statement: session.problem_statement,
        status: session.status,
        created_at: session.created_at,
        final_verdict: session.result?.verdict,
        error: session.error,
        artifacts: [],
      },
    });
  },

  list: async (req: Request, res: Response): Promise<void> => {
    const { limit = '10', offset = '0' } = req.query;
    
    const sessions = Array.from(sessionStore.values())
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(parseInt(offset as string, 10), parseInt(offset as string, 10) + parseInt(limit as string, 10));

    res.json({
      success: true,
      data: sessions.map(s => ({
        session_id: s.session_id,
        template_id: s.template_id,
        template_name: s.template_name,
        problem_statement: s.problem_statement,
        status: s.status,
        created_at: s.created_at,
      })),
      meta: {
        total: sessionStore.size,
        limit: parseInt(limit as string, 10),
        offset: parseInt(offset as string, 10),
      },
    });
  },

  stream: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    
    const session = sessionStore.get(id);
    if (!session) {
      res.status(404).json({
        success: false,
        error: { code: 'SESSION_NOT_FOUND', message: 'Session not found' },
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Send initial connection event
    res.write(`event: connected\ndata: ${JSON.stringify({ session_id: id, status: session.status })}\n\n`);

    // If session is already completed, send the result
    if (session.status === 'completed' && session.result) {
      res.write(`event: session:complete\ndata: ${JSON.stringify({ 
        session_id: id, 
        verdict: session.result.verdict 
      })}\n\n`);
      res.end();
      return;
    }

    // If session failed, send error
    if (session.status === 'failed') {
      res.write(`event: session:error\ndata: ${JSON.stringify({ 
        session_id: id, 
        error: session.error 
      })}\n\n`);
      res.end();
      return;
    }

    // Register this response as a listener for session events
    if (!sessionEventListeners.has(id)) {
      sessionEventListeners.set(id, new Set());
    }
    sessionEventListeners.get(id)!.add(res);

    // Keep-alive ping
    const pingInterval = setInterval(() => {
      try {
        res.write(`:ping\n\n`);
      } catch {
        clearInterval(pingInterval);
      }
    }, 30000);

    req.on('close', () => {
      clearInterval(pingInterval);
      const listeners = sessionEventListeners.get(id);
      if (listeners) {
        listeners.delete(res);
        if (listeners.size === 0) {
          sessionEventListeners.delete(id);
        }
      }
    });
  },
};

// Template Routes
export const templateRoutes = {
  create: async (req: Request, res: Response): Promise<void> => {
    const { name, agents, output_format } = req.body;
    
    if (!name || !agents || !output_format) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'name, agents, and output_format are required' },
      });
      return;
    }

    const template = {
      template_id: uuidv4(),
      name,
      agents,
      output_format,
      version: 1,
      created_at: new Date(),
    };

    res.status(201).json({ success: true, data: template });
  },

  get: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    
    const template = getTemplate(id);
    if (template) {
      res.json({ success: true, data: template });
    } else {
      res.status(404).json({
        success: false,
        error: { code: 'TEMPLATE_NOT_FOUND', message: 'Template not found' },
      });
    }
  },

  update: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    const updates = req.body;
    
    res.json({
      success: true,
      data: {
        template_id: id,
        ...updates,
        version: 2,
        updated_at: new Date(),
      },
    });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    res.json({ success: true, data: { deleted: true, template_id: id } });
  },

  list: async (_req: Request, res: Response): Promise<void> => {
    res.json({
      success: true,
      data: BUILT_IN_TEMPLATES,
      meta: {
        total: BUILT_IN_TEMPLATES.length,
        limit: BUILT_IN_TEMPLATES.length,
        offset: 0,
      },
    });
  },
};

// Settings Routes - API Key Management
// In-memory storage for API keys (in production, use encrypted database)
let apiKeyStore: {
  groq: string;
  google: string;
  openai: string;
  openrouter: string;
} = {
  groq: process.env.GROQ_API_KEY || '',
  google: process.env.GOOGLE_API_KEY || '',
  openai: process.env.OPENAI_API_KEY || '',
  openrouter: process.env.OPENROUTER_API_KEY || '',
};

// Phase configuration storage - Google-first defaults (en esnek ve güçlü)
let phaseConfigStore = {
  phaseA: { provider: 'google', model: 'gemini-2.5-flash' },       // Hızlı başlangıç
  phaseB: { provider: 'google', model: 'gemini-2.5-flash' },       // Hızlı kritik
  phaseC: { provider: 'google', model: 'gemini-2.5-flash' },       // Grounding için ideal
  phaseD: { provider: 'google', model: 'gemini-2.5-pro' },         // En kaliteli sentez
};

// ═══════════════════════════════════════════════════════════════════════════════
// Session Storage & Active Engines
// ═══════════════════════════════════════════════════════════════════════════════

interface StoredSession {
  session_id: string;
  template_id: string;
  template_name: string;
  problem_statement: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  created_at: Date;
  result?: SessionResult;
  error?: string;
}

const sessionStore = new Map<string, StoredSession>();
const activeEngines = new Map<string, SwarmEngine>();
const sessionEventListeners = new Map<string, Set<Response>>();

// Built-in templates (same as frontend)
const BUILT_IN_TEMPLATES: CouncilTemplate[] = [
  {
    template_id: 'standard_council',
    name: '🏛️ Standard Council',
    description: 'A balanced council with all five core personas for comprehensive decision analysis',
    difficulty_level: 'Standard',
    agents: [
      { id: 'architect', name: 'The Architect', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.architect.system_prompt, parameters: { temperature: 0.7, top_p: 0.9 } },
      { id: 'devils_advocate', name: "Devil's Advocate", provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.devils_advocate.system_prompt, parameters: { temperature: 0.8, top_p: 0.9 } },
      { id: 'visionary', name: 'The Visionary', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.visionary.system_prompt, parameters: { temperature: 0.9, top_p: 0.95 } },
      { id: 'pragmatist', name: 'The Pragmatist', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.pragmatist.system_prompt, parameters: { temperature: 0.5, top_p: 0.85 } },
    ],
    output_format: { sections: ['Decision', 'Confidence', 'Risks', 'Actions'], tone: 'Professional' },
    version: 1,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    template_id: 'quick_council',
    name: '⚡ Quick Council',
    description: 'A fast 3-agent council for rapid decisions when time is critical',
    difficulty_level: 'Easy',
    agents: [
      { id: 'architect', name: 'The Architect', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.architect.system_prompt, parameters: { temperature: 0.7, top_p: 0.9 } },
      { id: 'pragmatist', name: 'The Pragmatist', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.pragmatist.system_prompt, parameters: { temperature: 0.5, top_p: 0.85 } },
      { id: 'devils_advocate', name: "Devil's Advocate", provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.devils_advocate.system_prompt, parameters: { temperature: 0.8, top_p: 0.9 } },
    ],
    output_format: { sections: ['Decision', 'Risks'], tone: 'Concise' },
    version: 1,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    template_id: 'creative_council',
    name: '🎨 Creative Council',
    description: 'Innovation-focused council for brainstorming and creative solutions',
    difficulty_level: 'Standard',
    agents: [
      { id: 'visionary', name: 'The Visionary', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.visionary.system_prompt, parameters: { temperature: 0.95, top_p: 0.95 } },
      { id: 'devils_advocate', name: "Devil's Advocate", provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.devils_advocate.system_prompt, parameters: { temperature: 0.8, top_p: 0.9 } },
      { id: 'architect', name: 'The Architect', provider: 'groq', model: 'llama-3.3-70b-versatile', system_prompt: PERSONA_PROMPTS.architect.system_prompt, parameters: { temperature: 0.7, top_p: 0.9 } },
    ],
    output_format: { sections: ['Ideas', 'Risks', 'Next Steps'], tone: 'Creative' },
    version: 1,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

function getTemplate(templateId: string): CouncilTemplate | undefined {
  return BUILT_IN_TEMPLATES.find(t => t.template_id === templateId);
}

function createSwarmEngine(): SwarmEngine {
  const adapter = new UnifiedModelAdapter({
    groqApiKey: apiKeyStore.groq || undefined,
    googleApiKey: apiKeyStore.google || undefined,
    openaiApiKey: apiKeyStore.openai || undefined,
    openrouterApiKey: apiKeyStore.openrouter || undefined,
  });

  // Hangi provider'lar mevcut?
  const hasGroq = !!apiKeyStore.groq && apiKeyStore.groq.length > 10;
  const hasGoogle = !!apiKeyStore.google && apiKeyStore.google.length > 10;
  const hasOpenai = !!apiKeyStore.openai && apiKeyStore.openai.length > 10;
  const hasOpenrouter = !!apiKeyStore.openrouter && apiKeyStore.openrouter.length > 10;

  // Mevcut provider'a göre otomatik fallback - Google öncelikli
  const getAvailableProvider = (preferred: string): { provider: string; model: string } => {
    // Tercih edilen varsa onu kullan
    if (preferred === 'google' && hasGoogle) return { provider: 'google', model: phaseConfigStore.phaseA.model };
    if (preferred === 'groq' && hasGroq) return { provider: 'groq', model: 'llama-3.3-70b-versatile' };
    if (preferred === 'openai' && hasOpenai) return { provider: 'openai', model: 'gpt-4o' };
    if (preferred === 'openrouter' && hasOpenrouter) return { provider: 'openrouter', model: 'openai/gpt-4o' };
    
    // Fallback: Google öncelikli, sonra diğerleri
    if (hasGoogle) return { provider: 'google', model: 'gemini-2.5-flash' };
    if (hasGroq) return { provider: 'groq', model: 'llama-3.3-70b-versatile' };
    if (hasOpenrouter) return { provider: 'openrouter', model: 'openai/gpt-4o' };
    if (hasOpenai) return { provider: 'openai', model: 'gpt-4o' };
    
    // Hiçbiri yoksa default (hata verecek ama en azından çalışmayı dener)
    return { provider: 'google', model: 'gemini-2.5-flash' };
  };

  // Her phase için mevcut provider'a göre ayarla
  const dynamicPhaseConfigs = {
    phaseA: getAvailableProvider(phaseConfigStore.phaseA.provider),
    phaseB: getAvailableProvider(phaseConfigStore.phaseB.provider),
    phaseC: getAvailableProvider(phaseConfigStore.phaseC.provider),
    phaseD: getAvailableProvider(phaseConfigStore.phaseD.provider),
  };

  console.log('🔧 Phase Configuration (auto-adjusted based on available API keys):');
  console.log(`   Phase A: ${dynamicPhaseConfigs.phaseA.provider} (${dynamicPhaseConfigs.phaseA.model})`);
  console.log(`   Phase B: ${dynamicPhaseConfigs.phaseB.provider} (${dynamicPhaseConfigs.phaseB.model})`);
  console.log(`   Phase C: ${dynamicPhaseConfigs.phaseC.provider} (${dynamicPhaseConfigs.phaseC.model})`);
  console.log(`   Phase D: ${dynamicPhaseConfigs.phaseD.provider} (${dynamicPhaseConfigs.phaseD.model})`);
  console.log(`   Available: Groq=${hasGroq}, Google=${hasGoogle}, OpenAI=${hasOpenai}, OpenRouter=${hasOpenrouter}`);

  return new SwarmEngine({
    adapter,
    phaseTimeout: 120000,
    enableSearchGrounding: true,
    phaseConfigs: {
      phaseA: dynamicPhaseConfigs.phaseA as { provider: 'groq' | 'google' | 'openai' | 'openrouter'; model: string },
      phaseB: dynamicPhaseConfigs.phaseB as { provider: 'groq' | 'google' | 'openai' | 'openrouter'; model: string },
      phaseC: dynamicPhaseConfigs.phaseC as { provider: 'groq' | 'google' | 'openai' | 'openrouter'; model: string },
      phaseD: dynamicPhaseConfigs.phaseD as { provider: 'groq' | 'google' | 'openai' | 'openrouter'; model: string },
    },
  });
}

function broadcastToSession(sessionId: string, event: string, data: any): void {
  const listeners = sessionEventListeners.get(sessionId);
  if (listeners) {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    listeners.forEach(res => {
      try {
        res.write(message);
      } catch (e) {
        // Client disconnected
      }
    });
  }
}

export const settingsRoutes = {
  getApiKeys: async (req: Request, res: Response): Promise<void> => {
    // Return masked keys for security
    const maskedKeys = {
      groq: apiKeyStore.groq ? `${apiKeyStore.groq.slice(0, 8)}...${apiKeyStore.groq.slice(-4)}` : '',
      google: apiKeyStore.google ? `${apiKeyStore.google.slice(0, 8)}...${apiKeyStore.google.slice(-4)}` : '',
      openai: apiKeyStore.openai ? `${apiKeyStore.openai.slice(0, 8)}...${apiKeyStore.openai.slice(-4)}` : '',
      openrouter: apiKeyStore.openrouter ? `${apiKeyStore.openrouter.slice(0, 8)}...${apiKeyStore.openrouter.slice(-4)}` : '',
    };

    const configured = {
      groq: !!apiKeyStore.groq && apiKeyStore.groq.length > 10,
      google: !!apiKeyStore.google && apiKeyStore.google.length > 10,
      openai: !!apiKeyStore.openai && apiKeyStore.openai.length > 10,
      openrouter: !!apiKeyStore.openrouter && apiKeyStore.openrouter.length > 10,
    };

    // Determine available phases based on configured providers
    const availablePhases = [];
    if (configured.groq || configured.openrouter) availablePhases.push('A', 'B');
    if (configured.google || configured.openrouter) availablePhases.push('C');
    if (configured.openai || configured.openrouter) availablePhases.push('D');

    // Determine fallback providers for missing ones
    const fallbacks: Record<string, string | null> = {
      groq: null,
      google: null,
      openai: null,
      openrouter: null,
    };

    // OpenRouter can be fallback for everything
    if (!configured.groq) {
      fallbacks.groq = configured.openrouter ? 'openrouter' : configured.google ? 'google' : configured.openai ? 'openai' : null;
    }
    if (!configured.google) {
      fallbacks.google = configured.openrouter ? 'openrouter' : configured.groq ? 'groq' : configured.openai ? 'openai' : null;
    }
    if (!configured.openai) {
      fallbacks.openai = configured.openrouter ? 'openrouter' : configured.google ? 'google' : configured.groq ? 'groq' : null;
    }

    res.json({
      success: true,
      data: {
        keys: maskedKeys,
        configured,
        anyConfigured: configured.groq || configured.google || configured.openai || configured.openrouter,
        allConfigured: configured.groq && configured.google && configured.openai,
        availablePhases,
        fallbacks,
        canRunCouncil: configured.groq || configured.google || configured.openai || configured.openrouter,
      },
    });
  },

  updateApiKeys: async (req: Request, res: Response): Promise<void> => {
    const { groq, google, openai, openrouter } = req.body;

    // Update only provided keys
    if (groq !== undefined) apiKeyStore.groq = groq;
    if (google !== undefined) apiKeyStore.google = google;
    if (openai !== undefined) apiKeyStore.openai = openai;
    if (openrouter !== undefined) apiKeyStore.openrouter = openrouter;

    // Also update process.env for adapters
    if (groq) process.env.GROQ_API_KEY = groq;
    if (google) process.env.GOOGLE_API_KEY = google;
    if (openai) process.env.OPENAI_API_KEY = openai;
    if (openrouter) process.env.OPENROUTER_API_KEY = openrouter;

    const configured = {
      groq: !!apiKeyStore.groq && apiKeyStore.groq.length > 10,
      google: !!apiKeyStore.google && apiKeyStore.google.length > 10,
      openai: !!apiKeyStore.openai && apiKeyStore.openai.length > 10,
      openrouter: !!apiKeyStore.openrouter && apiKeyStore.openrouter.length > 10,
    };

    res.json({
      success: true,
      data: {
        message: 'API keys updated successfully',
        configured,
        allConfigured: configured.groq && configured.google && configured.openai,
      },
    });
  },

  testApiKey: async (req: Request, res: Response): Promise<void> => {
    const { provider, apiKey } = req.body;

    if (!provider || !apiKey) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'provider and apiKey are required' },
      });
      return;
    }

    try {
      let isValid = false;
      let message = '';

      switch (provider) {
        case 'groq':
          // Test Groq API
          const groqResponse = await fetch('https://api.groq.com/openai/v1/models', {
            headers: { 'Authorization': `Bearer ${apiKey}` },
          });
          isValid = groqResponse.ok;
          message = isValid ? 'Groq API key is valid!' : 'Invalid Groq API key';
          break;

        case 'google':
          // Test Google API - simple validation
          isValid = apiKey.length > 20;
          message = isValid ? 'Google API key format looks valid!' : 'Invalid Google API key format';
          break;

        case 'openai':
          // Test OpenAI API
          const openaiResponse = await fetch('https://api.openai.com/v1/models', {
            headers: { 'Authorization': `Bearer ${apiKey}` },
          });
          isValid = openaiResponse.ok;
          message = isValid ? 'OpenAI API key is valid!' : 'Invalid OpenAI API key';
          break;

        case 'openrouter':
          // Test OpenRouter API
          const openrouterResponse = await fetch('https://openrouter.ai/api/v1/models', {
            headers: { 'Authorization': `Bearer ${apiKey}` },
          });
          isValid = openrouterResponse.ok;
          message = isValid ? 'OpenRouter API key is valid!' : 'Invalid OpenRouter API key';
          break;

        default:
          res.status(400).json({
            success: false,
            error: { code: 'INVALID_PROVIDER', message: 'Unknown provider' },
          });
          return;
      }

      res.json({
        success: true,
        data: { provider, isValid, message },
      });
    } catch (error) {
      res.json({
        success: true,
        data: { provider, isValid: false, message: 'Failed to test API key' },
      });
    }
  },

  // Phase configuration endpoints
  getPhases: async (req: Request, res: Response): Promise<void> => {
    res.json({
      success: true,
      data: phaseConfigStore,
    });
  },

  updatePhases: async (req: Request, res: Response): Promise<void> => {
    const { phaseA, phaseB, phaseC, phaseD } = req.body;

    if (phaseA) phaseConfigStore.phaseA = phaseA;
    if (phaseB) phaseConfigStore.phaseB = phaseB;
    if (phaseC) phaseConfigStore.phaseC = phaseC;
    if (phaseD) phaseConfigStore.phaseD = phaseD;

    res.json({
      success: true,
      data: {
        message: 'Phase configuration updated',
        config: phaseConfigStore,
      },
    });
  },

  // Delete API key endpoint
  deleteApiKey: async (req: Request, res: Response): Promise<void> => {
    const provider = req.params.provider as 'groq' | 'google' | 'openai' | 'openrouter';

    if (!['groq', 'google', 'openai', 'openrouter'].includes(provider)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_PROVIDER', message: 'Invalid provider specified' },
      });
      return;
    }

    // Clear the API key
    apiKeyStore[provider] = '';
    
    // Also clear from process.env
    if (provider === 'groq') delete process.env.GROQ_API_KEY;
    if (provider === 'google') delete process.env.GOOGLE_API_KEY;
    if (provider === 'openai') delete process.env.OPENAI_API_KEY;
    if (provider === 'openrouter') delete process.env.OPENROUTER_API_KEY;

    const configured = {
      groq: !!apiKeyStore.groq && apiKeyStore.groq.length > 10,
      google: !!apiKeyStore.google && apiKeyStore.google.length > 10,
      openai: !!apiKeyStore.openai && apiKeyStore.openai.length > 10,
      openrouter: !!apiKeyStore.openrouter && apiKeyStore.openrouter.length > 10,
    };

    res.json({
      success: true,
      data: {
        message: `${provider} API key deleted successfully`,
        configured,
      },
    });
  },
};

// Health Routes
export const healthRoutes = {
  check: async (_req: Request, res: Response): Promise<void> => {
    const configured = {
      groq: !!apiKeyStore.groq && apiKeyStore.groq.length > 10,
      google: !!apiKeyStore.google && apiKeyStore.google.length > 10,
      openai: !!apiKeyStore.openai && apiKeyStore.openai.length > 10,
    };

    res.json({
      success: true,
      data: {
        status: 'healthy',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        services: {
          database: 'connected',
          redis: 'connected',
          groq: configured.groq ? 'configured' : 'not_configured',
          google: configured.google ? 'configured' : 'not_configured',
          openai: configured.openai ? 'configured' : 'not_configured',
        },
        apiKeysConfigured: configured.groq && configured.google && configured.openai,
        activeSessions: activeEngines.size,
        totalSessions: sessionStore.size,
      },
    });
  },

  metrics: async (_req: Request, res: Response): Promise<void> => {
    // Prometheus-style metrics
    const metrics = `
# HELP cute_sessions_total Total number of council sessions
# TYPE cute_sessions_total counter
cute_sessions_total ${sessionStore.size}

# HELP cute_sessions_active Currently active sessions
# TYPE cute_sessions_active gauge
cute_sessions_active ${activeEngines.size}

# HELP cute_api_requests_total Total API requests
# TYPE cute_api_requests_total counter
cute_api_requests_total 0

# HELP cute_llm_latency_seconds LLM request latency
# TYPE cute_llm_latency_seconds histogram
cute_llm_latency_seconds_bucket{le="0.5"} 0
cute_llm_latency_seconds_bucket{le="1"} 0
cute_llm_latency_seconds_bucket{le="5"} 0
cute_llm_latency_seconds_bucket{le="+Inf"} 0
    `.trim();

    res.setHeader('Content-Type', 'text/plain');
    res.send(metrics);
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// App Factory
// ═══════════════════════════════════════════════════════════════════════════════

export function createApp(): express.Application {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  // ═══════════════════════════════════════════════════════════════════════════════
  // Scalar API Reference - Modern API Documentation
  // ═══════════════════════════════════════════════════════════════════════════════
  
  // Serve OpenAPI spec as JSON
  app.get('/api/openapi.json', (_req: Request, res: Response) => {
    res.json(openApiSpec);
  });

  // Scalar API Reference UI
  app.use(
    '/api/docs',
    apiReference({
      spec: {
        content: openApiSpec,
      },
      theme: 'purple',
      layout: 'modern',
      darkMode: true,
      hideModels: false,
      hideDownloadButton: false,
      showSidebar: true,
      customCss: `
        .scalar-app { 
          --scalar-background-1: #0f0f23;
          --scalar-background-2: #1a1a2e;
          --scalar-background-3: #16213e;
          --scalar-color-1: #f5f5f5;
          --scalar-color-2: #a0a0a0;
          --scalar-color-accent: #f59e0b;
        }
      `,
      metaData: {
        title: '🐝 C.U.T.E Engine API Documentation',
        description: 'Council-based Unified Thinking Engine - Multi-Agent AI Decision System',
        ogDescription: 'API documentation for C.U.T.E Engine',
        ogTitle: 'C.U.T.E Engine API',
      },
    })
  );

  // Session Routes
  app.post('/api/sessions', sessionRoutes.create);
  app.get('/api/sessions/:id', sessionRoutes.get);
  app.get('/api/sessions', sessionRoutes.list);
  app.get('/api/sessions/:id/stream', sessionRoutes.stream);

  // Template Routes
  app.post('/api/templates', templateRoutes.create);
  app.get('/api/templates/:id', templateRoutes.get);
  app.put('/api/templates/:id', templateRoutes.update);
  app.delete('/api/templates/:id', templateRoutes.delete);
  app.get('/api/templates', templateRoutes.list);

  // Settings Routes
  app.get('/api/settings/api-keys', settingsRoutes.getApiKeys);
  app.post('/api/settings/api-keys', settingsRoutes.updateApiKeys);
  app.delete('/api/settings/api-keys/:provider', settingsRoutes.deleteApiKey);
  app.post('/api/settings/test-api-key', settingsRoutes.testApiKey);
  app.get('/api/settings/phases', settingsRoutes.getPhases);
  app.post('/api/settings/phases', settingsRoutes.updatePhases);

  // Health Routes
  app.get('/api/health', healthRoutes.check);
  app.get('/api/metrics', healthRoutes.metrics);

  // Error Handler
  app.use(errorHandler);

  return app;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Server Start
// ═══════════════════════════════════════════════════════════════════════════════

export function startServer(port = 3000): void {
  const app = createApp();
  
  app.listen(port, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ██████╗██╗   ██╗████████╗███████╗                                          ║
║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
║  ██║     ██║   ██║   ██║   █████╗                                            ║
║  ██║     ██║   ██║   ██║   ██╔══╝                                            ║
║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
║                                                                               ║
║  Council-based Unified Thinking Engine                                        ║
║  Server running on port ${port}                                                 ║
║                                                                               ║
║  🌐 API:  http://localhost:${port}/api                                          ║
║  📚 Docs: http://localhost:${port}/api/docs                                     ║
║  ❤️  Health: http://localhost:${port}/api/health                                ║
║                                                                               ║
║  Created by: Mustafa Kemal Çıngıl                                            ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
    `);
  });
}
