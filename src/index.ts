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
 * ║  Multi-Agent Decision Support System                                          ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ║  "Swarm Intelligence for Better Decisions"                                    ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

// Core Types
export * from './types';

// Adapters
export * from './adapters';

// Engine
export * from './engine';

// Prompts & Personas
export * from './prompts';

// Errors
export * from './errors';

// Utilities
export * from './utils/serialization';

// Templates
export * from './templates';

// Sessions (excluding SessionQueryFilters which is already in types)
export { SessionManager, sessionManager } from './sessions';
export type { 
  Session, 
  SessionArtifact, 
  SessionTimeline, 
  SessionStatus, 
  CreateSessionInput 
} from './sessions';

// Configuration
export * from './config';

// ═══════════════════════════════════════════════════════════════════════════════
// Quick Start Example
// ═══════════════════════════════════════════════════════════════════════════════

import { UnifiedModelAdapter } from './adapters';
import { SwarmEngine } from './engine';
import { PERSONA_PROMPTS } from './prompts';
import type { CouncilTemplate } from './types';

export function createCuteEngine(config: {
  groqApiKey: string;
  googleApiKey: string;
  openaiApiKey: string;
  enableSearchGrounding?: boolean;
}): SwarmEngine {
  const adapter = new UnifiedModelAdapter({
    groqApiKey: config.groqApiKey,
    googleApiKey: config.googleApiKey,
    openaiApiKey: config.openaiApiKey,
  });

  return new SwarmEngine({
    adapter,
    phaseTimeout: 120000,
    enableSearchGrounding: config.enableSearchGrounding ?? true,
  });
}

export function createDefaultTemplate(): CouncilTemplate {
  return {
    template_id: 'default_council',
    name: 'Standard Council',
    description: 'A balanced council with all five core personas',
    difficulty_level: 'Standard',
    agents: [
      PERSONA_PROMPTS.architect,
      PERSONA_PROMPTS.devils_advocate,
      PERSONA_PROMPTS.visionary,
      PERSONA_PROMPTS.pragmatist,
    ],
    output_format: {
      sections: ['Decision', 'Confidence', 'Risks', 'Dissent', 'Actions'],
      tone: 'Professional and balanced',
    },
    version: 1,
    created_at: new Date(),
    updated_at: new Date(),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ASCII Art Banner
// ═══════════════════════════════════════════════════════════════════════════════

export const CUTE_BANNER = `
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
║  "Swarm Intelligence for Better Decisions"                                    ║
║                                                                               ║
║  Created by: Mustafa Kemal Çıngıl                                            ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
`;

console.log(CUTE_BANNER);

// ═══════════════════════════════════════════════════════════════════════════════
// Server Startup
// ═══════════════════════════════════════════════════════════════════════════════

import { createApp } from './api';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;

// Start server
const app = createApp();

app.listen(PORT, () => {
  console.log(`\n🐝 C.U.T.E API Server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   Created by: Mustafa Kemal Çıngıl\n`);
});
