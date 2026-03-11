import { AuditLog, AccionHttp } from '../../../domain/entities/audit-log.entity';
import { AuditLogOrmEntity } from '../orm-entities/audit-log.orm-entity';

export class AuditLogMapper {
  static toDomain(orm: AuditLogOrmEntity): AuditLog {
    return AuditLog.create({
      id: orm.id,
      usuarioId: orm.usuarioId,
      accion: orm.accion as AccionHttp,
      modulo: orm.modulo,
      endpoint: orm.endpoint,
      payload: orm.payload,
      statusCode: orm.statusCode,
      fecha: orm.fecha,
    });
  }

  static toOrm(domain: AuditLog): AuditLogOrmEntity {
    const orm = new AuditLogOrmEntity();
    orm.usuarioId = domain.usuarioId;
    orm.accion = domain.accion;
    orm.modulo = domain.modulo;
    orm.endpoint = domain.endpoint;
    orm.payload = domain.payload;
    orm.statusCode = domain.statusCode;
    return orm;
  }
}
