import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogOrmEntity } from './infrastructure/persistence/orm-entities/audit-log.orm-entity';
import { AuditLogRepository } from './infrastructure/persistence/repositories/audit-log.repository';
import { AUDIT_LOG_REPOSITORY } from './domain/ports/audit-log.repository.port';
import { AuditInterceptor } from './infrastructure/interceptors/audit.interceptor';
import { AuditLogController } from './infrastructure/controllers/audit-log.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLogOrmEntity])],
  providers: [
    { provide: AUDIT_LOG_REPOSITORY, useClass: AuditLogRepository },
    AuditInterceptor,
  ],
  controllers: [AuditLogController],
  exports: [AUDIT_LOG_REPOSITORY, AuditInterceptor],
})
export class AuditoriaModule {}
