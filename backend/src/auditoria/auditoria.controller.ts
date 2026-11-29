import {
  Controller,
  ForbiddenException,
  Get,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UsuarioAutenticado } from '../common/types/usuario-autenticado';
import { AuditoriaService } from './auditoria.service';

@Roles('ADMIN')
@Controller('auditoria')
export class AuditoriaController {
  constructor(private readonly auditoria: AuditoriaService) {}

  @Get()
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('entidade') entidade?: string,
    @Query('acao') acao?: string,
    @Query('busca') busca?: string,
    @Query('pagina') pagina?: string,
    @Query('limite') limite?: string,
  ) {
    if (!usuario.isAuditor) {
      throw new ForbiddenException(
        'Acesso restrito a administradores com perfil de Auditor.',
      );
    }
    return this.auditoria.listar({
      entidade,
      acao,
      busca,
      pagina: pagina ? Number(pagina) : 1,
      limite: limite ? Number(limite) : 30,
    });
  }
}
