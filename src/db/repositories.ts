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
 * ║  Database Repositories                                                        ║
 * ║                                                                               ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ║  Version: 1.0.0                                                               ║
 * ║                                                                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import type { Pool, QueryResult } from 'pg';
import type {
  CouncilTemplate,
  FinalVerdict,
  SwarmPhase,
  TokenUsage,
} from '../types';

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name?: string;
  created_at: Date;
  updated_at: Date;
}

export interface DbSession {
  id: string;
  template_id?: string;
  user_id?: string;
  problem_statement: string;
  status: string;
  metadata: Record<string, unknown>;
  total_token_usage: TokenUsage;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface DbArtifact {
  id: string;
  session_id: string;
  phase: SwarmPhase;
  agent_id: string;
  artifact_type: string;
  content: Record<string, unknown>;
  token_usage?: TokenUsage;
  latency_ms?: number;
  created_at: Date;
}

export interface DbVerdict {
  id: string;
  session_id: string;
  decision: string;
  confidence_score: number;
  confidence_level: string;
  risk_analysis: Record<string, unknown>;
  dissenting_opinions?: Record<string, unknown>[];
  action_items?: Record<string, unknown>[];
  synthesis_reasoning?: string;
  token_usage?: TokenUsage;
  created_at: Date;
}

export interface AuditEntry {
  id: string;
  user_id?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  created_at: Date;
}

export interface QueryFilters {
  template_id?: string;
  user_id?: string;
  status?: string;
  confidence_min?: number;
  confidence_max?: number;
  created_after?: Date;
  created_before?: Date;
  limit?: number;
  offset?: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Base Repository
// ═══════════════════════════════════════════════════════════════════════════════

export abstract class BaseRepository<T> {
  constructor(protected pool: Pool, protected tableName: string) {}

  protected async query<R = T>(sql: string, params?: unknown[]): Promise<R[]> {
    const result = await this.pool.query(sql, params);
    return result.rows as R[];
  }

  protected async queryOne<R = T>(sql: string, params?: unknown[]): Promise<R | null> {
    const rows = await this.query<R>(sql, params);
    return rows[0] || null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// User Repository
// ═══════════════════════════════════════════════════════════════════════════════

export class UserRepository extends BaseRepository<User> {
  constructor(pool: Pool) {
    super(pool, 'users');
  }

  async create(email: string, passwordHash: string, name?: string): Promise<User> {
    const sql = `
      INSERT INTO users (email, password_hash, name)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await this.queryOne<User>(sql, [email, passwordHash, name]);
    return result!;
  }

  async findById(id: string): Promise<User | null> {
    return this.queryOne(`SELECT * FROM users WHERE id = $1`, [id]);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.queryOne(`SELECT * FROM users WHERE email = $1`, [email]);
  }

  async update(id: string, updates: Partial<Pick<User, 'name' | 'password_hash'>>): Promise<User | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.password_hash !== undefined) {
      fields.push(`password_hash = $${paramIndex++}`);
      values.push(updates.password_hash);
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    return this.queryOne<User>(sql, values);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM users WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Template Repository
// ═══════════════════════════════════════════════════════════════════════════════

export class TemplateRepository extends BaseRepository<CouncilTemplate> {
  constructor(pool: Pool) {
    super(pool, 'council_templates');
  }

  async create(template: Omit<CouncilTemplate, 'template_id' | 'version' | 'created_at' | 'updated_at'>, userId?: string): Promise<CouncilTemplate> {
    const sql = `
      INSERT INTO council_templates (name, description, agents, output_format, created_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id as template_id, name, description, agents, output_format, version, created_at, updated_at
    `;
    const result = await this.queryOne<CouncilTemplate>(sql, [
      template.name,
      template.description,
      JSON.stringify(template.agents),
      JSON.stringify(template.output_format),
      userId,
    ]);
    return result!;
  }

  async findById(id: string): Promise<CouncilTemplate | null> {
    return this.queryOne(
      `SELECT id as template_id, name, description, agents, output_format, version, created_at, updated_at 
       FROM council_templates WHERE id = $1`,
      [id]
    );
  }

  async update(id: string, updates: Partial<CouncilTemplate>): Promise<CouncilTemplate | null> {
    const sql = `
      UPDATE council_templates 
      SET name = COALESCE($1, name),
          description = COALESCE($2, description),
          agents = COALESCE($3, agents),
          output_format = COALESCE($4, output_format),
          version = version + 1
      WHERE id = $5
      RETURNING id as template_id, name, description, agents, output_format, version, created_at, updated_at
    `;
    return this.queryOne<CouncilTemplate>(sql, [
      updates.name,
      updates.description,
      updates.agents ? JSON.stringify(updates.agents) : null,
      updates.output_format ? JSON.stringify(updates.output_format) : null,
      id,
    ]);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM council_templates WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async list(filters?: QueryFilters): Promise<CouncilTemplate[]> {
    let sql = `
      SELECT id as template_id, name, description, agents, output_format, version, created_at, updated_at 
      FROM council_templates WHERE 1=1
    `;
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters?.user_id) {
      sql += ` AND created_by = $${paramIndex++}`;
      params.push(filters.user_id);
    }

    sql += ` ORDER BY created_at DESC`;

    if (filters?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filters.limit);
    }
    if (filters?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filters.offset);
    }

    return this.query<CouncilTemplate>(sql, params);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Session Repository
// ═══════════════════════════════════════════════════════════════════════════════

export class SessionRepository extends BaseRepository<DbSession> {
  constructor(pool: Pool) {
    super(pool, 'sessions');
  }

  async create(session: Omit<DbSession, 'id' | 'created_at' | 'updated_at'>): Promise<DbSession> {
    const sql = `
      INSERT INTO sessions (template_id, user_id, problem_statement, status, metadata, total_token_usage)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const result = await this.queryOne<DbSession>(sql, [
      session.template_id,
      session.user_id,
      session.problem_statement,
      session.status,
      JSON.stringify(session.metadata),
      JSON.stringify(session.total_token_usage),
    ]);
    return result!;
  }

  async findById(id: string): Promise<DbSession | null> {
    return this.queryOne(`SELECT * FROM sessions WHERE id = $1`, [id]);
  }

  async updateStatus(id: string, status: string): Promise<DbSession | null> {
    return this.queryOne<DbSession>(
      `UPDATE sessions SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );
  }

  async complete(id: string, tokenUsage: TokenUsage): Promise<DbSession | null> {
    return this.queryOne<DbSession>(
      `UPDATE sessions SET status = 'completed', completed_at = NOW(), total_token_usage = $1 WHERE id = $2 RETURNING *`,
      [JSON.stringify(tokenUsage), id]
    );
  }

  async fail(id: string, error: string): Promise<DbSession | null> {
    return this.queryOne<DbSession>(
      `UPDATE sessions SET status = 'failed', metadata = jsonb_set(metadata, '{error}', $1::jsonb) WHERE id = $2 RETURNING *`,
      [JSON.stringify(error), id]
    );
  }

  async list(filters?: QueryFilters): Promise<DbSession[]> {
    let sql = `SELECT * FROM sessions WHERE 1=1`;
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters?.template_id) {
      sql += ` AND template_id = $${paramIndex++}`;
      params.push(filters.template_id);
    }
    if (filters?.user_id) {
      sql += ` AND user_id = $${paramIndex++}`;
      params.push(filters.user_id);
    }
    if (filters?.status) {
      sql += ` AND status = $${paramIndex++}`;
      params.push(filters.status);
    }
    if (filters?.created_after) {
      sql += ` AND created_at >= $${paramIndex++}`;
      params.push(filters.created_after);
    }
    if (filters?.created_before) {
      sql += ` AND created_at <= $${paramIndex++}`;
      params.push(filters.created_before);
    }

    sql += ` ORDER BY created_at DESC`;

    if (filters?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filters.limit);
    }
    if (filters?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filters.offset);
    }

    return this.query<DbSession>(sql, params);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM sessions WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Artifact Repository
// ═══════════════════════════════════════════════════════════════════════════════

export class ArtifactRepository extends BaseRepository<DbArtifact> {
  constructor(pool: Pool) {
    super(pool, 'session_artifacts');
  }

  async create(artifact: Omit<DbArtifact, 'id' | 'created_at'>): Promise<DbArtifact> {
    const sql = `
      INSERT INTO session_artifacts (session_id, phase, agent_id, artifact_type, content, token_usage, latency_ms)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const result = await this.queryOne<DbArtifact>(sql, [
      artifact.session_id,
      artifact.phase,
      artifact.agent_id,
      artifact.artifact_type,
      JSON.stringify(artifact.content),
      artifact.token_usage ? JSON.stringify(artifact.token_usage) : null,
      artifact.latency_ms,
    ]);
    return result!;
  }

  async findBySession(sessionId: string, phase?: SwarmPhase): Promise<DbArtifact[]> {
    let sql = `SELECT * FROM session_artifacts WHERE session_id = $1`;
    const params: unknown[] = [sessionId];

    if (phase) {
      sql += ` AND phase = $2`;
      params.push(phase);
    }

    sql += ` ORDER BY created_at ASC`;
    return this.query<DbArtifact>(sql, params);
  }

  async findById(id: string): Promise<DbArtifact | null> {
    return this.queryOne(`SELECT * FROM session_artifacts WHERE id = $1`, [id]);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Verdict Repository
// ═══════════════════════════════════════════════════════════════════════════════

export class VerdictRepository extends BaseRepository<DbVerdict> {
  constructor(pool: Pool) {
    super(pool, 'final_verdicts');
  }

  async create(verdict: Omit<DbVerdict, 'id' | 'created_at'>): Promise<DbVerdict> {
    const sql = `
      INSERT INTO final_verdicts (session_id, decision, confidence_score, confidence_level, risk_analysis, dissenting_opinions, action_items, synthesis_reasoning, token_usage)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const result = await this.queryOne<DbVerdict>(sql, [
      verdict.session_id,
      verdict.decision,
      verdict.confidence_score,
      verdict.confidence_level,
      JSON.stringify(verdict.risk_analysis),
      verdict.dissenting_opinions ? JSON.stringify(verdict.dissenting_opinions) : null,
      verdict.action_items ? JSON.stringify(verdict.action_items) : null,
      verdict.synthesis_reasoning,
      verdict.token_usage ? JSON.stringify(verdict.token_usage) : null,
    ]);
    return result!;
  }

  async findBySession(sessionId: string): Promise<DbVerdict | null> {
    return this.queryOne(`SELECT * FROM final_verdicts WHERE session_id = $1`, [sessionId]);
  }

  async findById(id: string): Promise<DbVerdict | null> {
    return this.queryOne(`SELECT * FROM final_verdicts WHERE id = $1`, [id]);
  }

  async list(filters?: QueryFilters): Promise<DbVerdict[]> {
    let sql = `SELECT v.* FROM final_verdicts v JOIN sessions s ON v.session_id = s.id WHERE 1=1`;
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters?.user_id) {
      sql += ` AND s.user_id = $${paramIndex++}`;
      params.push(filters.user_id);
    }
    if (filters?.confidence_min !== undefined) {
      sql += ` AND v.confidence_score >= $${paramIndex++}`;
      params.push(filters.confidence_min);
    }
    if (filters?.confidence_max !== undefined) {
      sql += ` AND v.confidence_score <= $${paramIndex++}`;
      params.push(filters.confidence_max);
    }

    sql += ` ORDER BY v.created_at DESC`;

    if (filters?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filters.limit);
    }
    if (filters?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filters.offset);
    }

    return this.query<DbVerdict>(sql, params);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Audit Repository
// ═══════════════════════════════════════════════════════════════════════════════

export class AuditRepository extends BaseRepository<AuditEntry> {
  constructor(pool: Pool) {
    super(pool, 'audit_log');
  }

  async log(entry: Omit<AuditEntry, 'id' | 'created_at'>): Promise<AuditEntry> {
    const sql = `
      INSERT INTO audit_log (user_id, action, resource_type, resource_id, details, ip_address)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const result = await this.queryOne<AuditEntry>(sql, [
      entry.user_id,
      entry.action,
      entry.resource_type,
      entry.resource_id,
      entry.details ? JSON.stringify(entry.details) : null,
      entry.ip_address,
    ]);
    return result!;
  }

  async findByUser(userId: string, limit = 100): Promise<AuditEntry[]> {
    return this.query<AuditEntry>(
      `SELECT * FROM audit_log WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
  }

  async findByResource(resourceType: string, resourceId: string): Promise<AuditEntry[]> {
    return this.query<AuditEntry>(
      `SELECT * FROM audit_log WHERE resource_type = $1 AND resource_id = $2 ORDER BY created_at DESC`,
      [resourceType, resourceId]
    );
  }
}
