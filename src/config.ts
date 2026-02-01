/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Configuration Management                                                     ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import { z } from 'zod';

// ═══════════════════════════════════════════════════════════════════════════════
// Environment Schema
// ═══════════════════════════════════════════════════════════════════════════════

const envSchema = z.object({
  // API Keys (optional in development)
  GROQ_API_KEY: z.string().default(''),
  GOOGLE_API_KEY: z.string().default(''),
  OPENAI_API_KEY: z.string().default(''),

  // Database
  DATABASE_URL: z.string().default('postgresql://cute:cute_secret@localhost:5432/cute_db'),
  
  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // Server
  PORT: z.string().transform(Number).default('4000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Timeouts (ms)
  PHASE_TIMEOUT: z.string().transform(Number).default('120000'),
  REQUEST_TIMEOUT: z.string().transform(Number).default('30000'),

  // Features
  ENABLE_SEARCH_GROUNDING: z.string().transform(v => v === 'true').default('true'),

  // Logging
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type EnvConfig = z.infer<typeof envSchema>;

// ═══════════════════════════════════════════════════════════════════════════════
// Configuration Loader
// ═══════════════════════════════════════════════════════════════════════════════

let cachedConfig: EnvConfig | null = null;

export function loadConfig(): EnvConfig {
  if (cachedConfig) return cachedConfig;

  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.errors.map(e => `  - ${e.path.join('.')}: ${e.message}`);
    console.error('❌ Configuration Error:\n' + errors.join('\n'));
    process.exit(1);
  }

  cachedConfig = result.data;
  return cachedConfig;
}

export function getConfig(): EnvConfig {
  if (!cachedConfig) {
    return loadConfig();
  }
  return cachedConfig;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Provider-Specific Configuration
// ═══════════════════════════════════════════════════════════════════════════════

export interface ProviderConfig {
  timeout: number;
  maxTokens: number;
  temperature: number;
}

export const PROVIDER_DEFAULTS: Record<string, ProviderConfig> = {
  groq: {
    timeout: 30000,
    maxTokens: 2000,
    temperature: 0.6,
  },
  google: {
    timeout: 60000,
    maxTokens: 4000,
    temperature: 1.0,
  },
  openai: {
    timeout: 60000,
    maxTokens: 4000,
    temperature: 1.0,
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// Validation Helpers
// ═══════════════════════════════════════════════════════════════════════════════

export function validateApiKeys(): { valid: boolean; missing: string[] } {
  const config = getConfig();
  const missing: string[] = [];

  if (!config.GROQ_API_KEY) missing.push('GROQ_API_KEY');
  if (!config.GOOGLE_API_KEY) missing.push('GOOGLE_API_KEY');
  if (!config.OPENAI_API_KEY) missing.push('OPENAI_API_KEY');

  return {
    valid: missing.length === 0,
    missing,
  };
}
