import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

const CAMPOS_SENSIVEIS = new Set([
  'senha',
  'novasenha',
  'senhatemporaria',
  'senha_hash',
  'password',
  'credential',
  'token',
  'token_hash',
  'authorization',
]);

export function sanitizarObjetoAuditoria(valor: unknown): unknown {
  if (valor === null || valor === undefined) return valor;
  if (Array.isArray(valor)) {
    return valor.slice(0, 50).map(sanitizarObjetoAuditoria);
  }
  if (typeof valor === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valor as Record<string, unknown>)) {
      const lower = k.toLowerCase();
      if (CAMPOS_SENSIVEIS.has(lower)) {
        out[k] = '[REDACTED]';
      } else if (lower === 'pixchave' && typeof v === 'string' && v.length > 10) {
        out[k] = `${v.slice(0, 8)}…[MASKED]…${v.slice(-4)}`;
      } else {
        out[k] = sanitizarObjetoAuditoria(v);
      }
    }
    return out;
  }
  if (typeof valor === 'string' && valor.length > 400) {
    return `${valor.slice(0, 400)}…`;
  }
  return valor;
}

export interface RegistroAuditoriaInput {
  acao: string;
  entidade: string;
  entidadeId?: string | number | null;
  atorId?: number | null;
  atorNome?: string | null;
  atorEmail?: string | null;
  detalhes?: Record<string, unknown> | null;
  ip?: string | null;
}

@Injectable()
export class AuditoriaService {
  private readonly logger = new Logger(AuditoriaService.name);

  constructor(private readonly db: DatabaseService) {}

  async registrar(input: RegistroAuditoriaInput): Promise<void> {
    try {
      const detalhesSanitizados = input.detalhes
        ? JSON.stringify(sanitizarObjetoAuditoria(input.detalhes))
        : null;
      await this.db.execute(
        `INSERT INTO audit_logs
          (acao, entidade, entidade_id, ator_id, ator_nome, ator_email, detalhes, ip, criado_em)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          input.acao.slice(0, 40),
          input.entidade.slice(0, 60),
          input.entidadeId !== undefined && input.entidadeId !== null
            ? String(input.entidadeId).slice(0, 60)
            : null,
          input.atorId ?? null,
          input.atorNome ? input.atorNome.slice(0, 120) : null,
          input.atorEmail ? input.atorEmail.slice(0, 180) : null,
          detalhesSanitizados,
          input.ip ? input.ip.slice(0, 64) : null,
        ],
      );
    } catch (err) {
      this.logger.error('Falha ao gravar log de auditoria', err);
    }
  }

  async listar(filtros: {
    entidade?: string;
    acao?: string;
    busca?: string;
    pagina?: number;
    limite?: number;
  }) {
    const limite = Math.min(Math.max(Number(filtros.limite) || 30, 1), 100);
    const pagina = Math.max(Number(filtros.pagina) || 1, 1);
    const offset = (pagina - 1) * limite;

    const where: string[] = [];
    const params: unknown[] = [];

    if (filtros.entidade?.trim()) {
      where.push('entidade = ?');
      params.push(filtros.entidade.trim());
    }
    if (filtros.acao?.trim()) {
      where.push('acao = ?');
      params.push(filtros.acao.trim());
    }
    if (filtros.busca?.trim()) {
      const like = `%${filtros.busca.trim()}%`;
      where.push(
        '(ator_nome LIKE ? OR ator_email LIKE ? OR entidade LIKE ? OR acao LIKE ? OR CAST(detalhes AS CHAR) LIKE ?)',
      );
      params.push(like, like, like, like, like);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [countRow] = await this.db.query<{ total: number }>(
      `SELECT COUNT(*) AS total FROM audit_logs ${whereSql}`,
      params,
    );
    const total = Number(countRow?.total ?? 0);

    const rows = await this.db.query<{
      id: number;
      acao: string;
      entidade: string;
      entidadeId: string | null;
      atorId: number | null;
      atorNome: string | null;
      atorEmail: string | null;
      detalhes: unknown;
      ip: string | null;
      criadoEm: Date;
    }>(
      `SELECT id, acao, entidade, entidade_id AS entidadeId,
              ator_id AS atorId, ator_nome AS atorNome, ator_email AS atorEmail,
              detalhes, ip, criado_em AS criadoEm
         FROM audit_logs
         ${whereSql}
        ORDER BY id DESC
        LIMIT ${limite} OFFSET ${offset}`,
      params,
    );

    const itens = rows.map((r) => ({
      ...r,
      detalhes:
        typeof r.detalhes === 'string'
          ? (() => {
              try {
                return JSON.parse(r.detalhes);
              } catch {
                return r.detalhes;
              }
            })()
          : r.detalhes,
    }));

    return {
      itens,
      total,
      pagina,
      limite,
      totalPaginas: Math.max(1, Math.ceil(total / limite)),
    };
  }
}
