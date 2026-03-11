import {
  Controller,
  Get,
  Inject,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import {
  IAuditLogRepository,
  AUDIT_LOG_REPOSITORY,
} from '../../domain/ports/audit-log.repository.port';

@ApiTags('Auditoría')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('auditoria')
export class AuditLogController {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditLogRepo: IAuditLogRepository,
  ) {}

  @ApiOperation({ summary: 'Consultar el log de auditoría con filtros opcionales' })
  @ApiQuery({ name: 'usuarioId', required: false, type: Number })
  @ApiQuery({ name: 'modulo', required: false })
  @ApiQuery({ name: 'accion', required: false })
  @ApiQuery({ name: 'desde', required: false })
  @ApiQuery({ name: 'hasta', required: false })
  @Get()
  findAll(
    @Query('usuarioId') usuarioId?: string,
    @Query('modulo') modulo?: string,
    @Query('accion') accion?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.auditLogRepo.findAll({
      usuarioId: usuarioId ? parseInt(usuarioId, 10) : undefined,
      modulo,
      accion,
      desde: desde ? new Date(desde) : undefined,
      hasta: hasta ? new Date(hasta) : undefined,
    });
  }
}
