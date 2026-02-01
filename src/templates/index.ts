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
 * ║  Template Management System                                                   ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import type { CouncilTemplate, AgentPersona } from '../types';
import { ValidationError } from '../errors';
import { v4 as uuidv4 } from 'uuid';

// ═══════════════════════════════════════════════════════════════════════════════
// Validation Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ═══════════════════════════════════════════════════════════════════════════════
// Template Validation
// ═══════════════════════════════════════════════════════════════════════════════

export function validateTemplate(template: Partial<CouncilTemplate>): ValidationResult {
  const errors: string[] = [];

  // Required fields
  if (!template.template_id || template.template_id.trim() === '') {
    errors.push('template_id is required');
  }

  if (!template.name || template.name.trim() === '') {
    errors.push('name is required');
  }

  // Agents validation
  if (!template.agents || !Array.isArray(template.agents)) {
    errors.push('agents array is required');
  } else if (template.agents.length < 3) {
    errors.push('at least 3 agents are required');
  } else if (template.agents.length > 5) {
    errors.push('maximum 5 agents allowed');
  } else {
    template.agents.forEach((agent, index) => {
      const agentErrors = validateAgentInTemplate(agent, index);
      errors.push(...agentErrors);
    });
  }

  // Output format validation
  if (!template.output_format) {
    errors.push('output_format is required');
  } else {
    if (!template.output_format.sections || !Array.isArray(template.output_format.sections)) {
      errors.push('output_format.sections array is required');
    } else if (template.output_format.sections.length === 0) {
      errors.push('output_format.sections must have at least one section');
    }

    if (!template.output_format.tone || template.output_format.tone.trim() === '') {
      errors.push('output_format.tone is required');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateAgentInTemplate(agent: Partial<AgentPersona>, index: number): string[] {
  const errors: string[] = [];
  const prefix = `agents[${index}]`;

  if (!agent.id || agent.id.trim() === '') {
    errors.push(`${prefix}.id is required`);
  }

  if (!agent.name || agent.name.trim() === '') {
    errors.push(`${prefix}.name is required`);
  }

  if (!agent.provider) {
    errors.push(`${prefix}.provider is required`);
  } else if (!['groq', 'google', 'openai'].includes(agent.provider)) {
    errors.push(`${prefix}.provider must be groq, google, or openai`);
  }

  if (!agent.model || agent.model.trim() === '') {
    errors.push(`${prefix}.model is required`);
  }

  if (!agent.system_prompt || agent.system_prompt.trim() === '') {
    errors.push(`${prefix}.system_prompt is required`);
  }

  if (!agent.parameters) {
    errors.push(`${prefix}.parameters is required`);
  } else {
    if (typeof agent.parameters.temperature !== 'number') {
      errors.push(`${prefix}.parameters.temperature is required`);
    } else if (agent.parameters.temperature < 0 || agent.parameters.temperature > 2) {
      errors.push(`${prefix}.parameters.temperature must be between 0 and 2`);
    }
  }

  return errors;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Template Manager
// ═══════════════════════════════════════════════════════════════════════════════

export class TemplateManager {
  private templates: Map<string, CouncilTemplate> = new Map();

  createTemplate(input: Omit<CouncilTemplate, 'template_id' | 'version' | 'created_at' | 'updated_at'>): CouncilTemplate {
    const template: CouncilTemplate = {
      ...input,
      template_id: uuidv4(),
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const validation = validateTemplate(template);
    if (!validation.valid) {
      throw new ValidationError(
        `Invalid template: ${validation.errors.join(', ')}`,
        'template',
        { errors: validation.errors }
      );
    }

    this.templates.set(template.template_id, template);
    return template;
  }

  getTemplate(templateId: string): CouncilTemplate | undefined {
    return this.templates.get(templateId);
  }

  updateTemplate(
    templateId: string,
    updates: Partial<Omit<CouncilTemplate, 'template_id' | 'version' | 'created_at'>>
  ): CouncilTemplate {
    const existing = this.templates.get(templateId);
    if (!existing) {
      throw new ValidationError(`Template not found: ${templateId}`, 'template', { reason: 'not_found' });
    }

    const updated: CouncilTemplate = {
      ...existing,
      ...updates,
      template_id: existing.template_id,
      version: existing.version + 1,
      created_at: existing.created_at,
      updated_at: new Date(),
    };

    const validation = validateTemplate(updated);
    if (!validation.valid) {
      throw new ValidationError(
        `Invalid template update: ${validation.errors.join(', ')}`,
        'template',
        { errors: validation.errors }
      );
    }

    this.templates.set(templateId, updated);
    return updated;
  }

  deleteTemplate(templateId: string): boolean {
    return this.templates.delete(templateId);
  }

  listTemplates(options?: { limit?: number; offset?: number }): CouncilTemplate[] {
    const all = Array.from(this.templates.values());
    const offset = options?.offset ?? 0;
    const limit = options?.limit ?? 10;
    return all.slice(offset, offset + limit);
  }

  instantiateTemplate(templateId: string): AgentPersona[] {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new ValidationError(`Template not found: ${templateId}`, 'template', { reason: 'not_found' });
    }

    return template.agents.map((agent) => ({
      ...agent,
      id: `${agent.id}_${Date.now()}`,
    }));
  }

  getTemplateCount(): number {
    return this.templates.size;
  }
}

export const templateManager = new TemplateManager();
