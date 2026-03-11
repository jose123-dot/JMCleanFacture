import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindManyOptions, Repository } from 'typeorm';
import {
  IAuditLogRepository,
  AuditLogFilters,
} from '../../../domain/ports/audit-log.repository.port';
import { AuditLog } from '../../../domain/entities/audit-log.entity';
import { AuditLogOrmEntity } from '../orm-entities/audit-log.orm-entity';
import { AuditLogMapper } from '../mappers/audit-log.mapper';

@Injectable()
export class AuditLogRepository implements IAuditLogRepository {
  constructor(
    @InjectRepository(AuditLogOrmEntity)
    private readonly repo: Repository<AuditLogOrmEntity>,
  ) {}

  async save(log: AuditLog): Promise<void> {
    const orm = AuditLogMapper.toOrm(log);
    await this.repo.save(orm);
  }

  async findAll(filters?: AuditLogFilters): Promise<AuditLog[]> {
    const options: FindManyOptions<AuditLogOrmEntity> = {
      order: { fecha: 'DESC' },
      take: 500,
    };

    const where: Record<string, unknown> = {};
    if (filters?.usuarioId !== undefined) where.usuarioId = filters.usuarioId;
    if (filters?.modulo) where.modulo = filters.modulo;
    if (filters?.accion) where.accion = filters.accion;
    if (filters?.desde && filters?.hasta) {
      where.fecha = Between(filters.desde, filters.hasta);
    }

    if (Object.keys(where).length) options.where = where as any;

    const orms = await this.repo.find(options);
    return orms.map(AuditLogMapper.toDomain);
  }
}
