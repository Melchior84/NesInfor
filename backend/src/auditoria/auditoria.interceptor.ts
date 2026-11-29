import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { UsuarioAutenticado } from '../common/types/usuario-autenticado';
import { AuditoriaService } from './auditoria.service';

const METODOS_MUTACAO = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function classificarAcao(method: string, path: string): string {
  if (path.includes('/auth/login')) return 'LOGIN';
  if (path.includes('/auth/google')) return 'LOGIN_GOOGLE';
  if (path.includes('/auth/register')) return 'REGISTER';
  if (path.includes('/auth/export-data')) return 'EXPORT_DATA';
  if (path.includes('/auth/close-account')) return 'CLOSE_ACCOUNT';
  if (path.includes('/auth/esqueci-senha')) return 'FORGOT_PASSWORD';
  if (path.includes('/auth/redefinir-senha')) return 'RESET_PASSWORD';
  if (path.includes('/resetar-senha')) return 'ADMIN_RESET_PASSWORD';
  if (path.includes('/sortear')) return 'SORTEAR_BRINDE';
  if (path.includes('/aprovar')) return 'APROVAR_USUARIO';
  if (path.includes('/recusar')) return 'RECUSAR_USUARIO';
  if (method === 'POST') return 'CREATE';
  if (method === 'PUT' || method === 'PATCH') return 'UPDATE';
  if (method === 'DELETE') return 'DELETE';
  return method;
}

function extrairEntidade(path: string): string {
  const limpo = path.replace(/^\/api\/?/, '').split('?')[0];
  const partes = limpo.split('/').filter(Boolean);
  if (partes.includes('brindes')) return 'brindes';
  if (partes.includes('meu-pedido')) return 'solicitacoes';
  if (partes.includes('pagamento')) return 'pagamentos';
  if (partes.includes('dominios-aprovados')) return 'dominios';
  return partes[0] ?? 'sistema';
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditoria: AuditoriaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const req = context.switchToHttp().getRequest<
      Request & { user?: UsuarioAutenticado }
    >();
    const method = (req.method || '').toUpperCase();
    const path = req.originalUrl || req.url || '';

    const deveAuditar =
      METODOS_MUTACAO.has(method) ||
      (method === 'GET' && path.includes('/auth/export-data'));

    if (!deveAuditar) return next.handle();

    return next.handle().pipe(
      tap((resultado: unknown) => {
        const user = req.user;
        const params = req.params ?? {};
        const rawEntidadeId =
          params.brindeId ??
          params.solicitacaoId ??
          params.capsulaId ??
          params.id ??
          (resultado &&
          typeof resultado === 'object' &&
          'id' in (resultado as Record<string, unknown>)
            ? String((resultado as { id: unknown }).id)
            : null);
        const entidadeId = Array.isArray(rawEntidadeId)
          ? rawEntidadeId[0] ?? null
          : rawEntidadeId;

        // Em login/google bem-sucedido, captura o usuario retornado na resposta
        const usuarioResp =
          !user &&
          resultado &&
          typeof resultado === 'object' &&
          'usuario' in (resultado as Record<string, unknown>)
            ? (resultado as { usuario?: UsuarioAutenticado }).usuario
            : undefined;

        const ator = user ?? usuarioResp;
        const emailBody =
          !ator && req.body && typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : null;

        const ip =
          (typeof req.headers['x-forwarded-for'] === 'string'
            ? req.headers['x-forwarded-for'].split(',')[0].trim()
            : null) ??
          req.ip ??
          null;

        void this.auditoria.registrar({
          acao: classificarAcao(method, path),
          entidade: extrairEntidade(path),
          entidadeId,
          atorId: ator?.id ?? null,
          atorNome: ator?.nomeExibicao ?? ator?.nome ?? null,
          atorEmail: ator?.email ?? emailBody,
          detalhes: {
            method,
            path: path.split('?')[0],
            params: Object.keys(params).length ? params : undefined,
            body:
              req.body && Object.keys(req.body).length ? req.body : undefined,
          },
          ip,
        });
      }),
    );
  }
}
