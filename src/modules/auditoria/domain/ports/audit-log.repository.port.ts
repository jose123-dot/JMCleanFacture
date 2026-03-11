import { AuditLog } from '../entities/audit-log.entity';

export interface AuditLogFilters {
  usuarioId?: number;
  modulo?: string;
  accion?: string;
  desde?: Date;
  hasta?: Date;
}

export interface IAuditLogRepository {
  save(log: AuditLog): Promise<void>;
  findAll(filters?: AuditLogFilters): Promise<AuditLog[]>;
}

export const AUDIT_LOG_REPOSITORY = Symbol('IAuditLogRepository');
