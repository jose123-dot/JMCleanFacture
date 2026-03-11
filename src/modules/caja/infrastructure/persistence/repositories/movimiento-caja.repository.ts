import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import {
  IMovimientoCajaRepository,
  MovimientoCajaFilters,
} from '../../../domain/ports/movimiento-caja.repository.port';
import {
  MovimientoCaja,
  TipoMovimientoCaja,
} from '../../../domain/entities/movimiento-caja.entity';
import { MovimientoCajaOrmEntity } from '../orm-entities/movimiento-caja.orm-entity';
import { MovimientoCajaMapper } from '../mappers/movimiento-caja.mapper';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class MovimientoCajaRepository implements IMovimientoCajaRepository {
  constructor(
    @InjectRepository(MovimientoCajaOrmEntity)
    private readonly repo: Repository<MovimientoCajaOrmEntity>,
  ) {}

  async findByCajaId(cajaId: number): Promise<MovimientoCaja[]> {
    const orms = await this.repo.find({
      where: { cajaId },
      order: { fecha: 'ASC' },
    });
    return orms.map(MovimientoCajaMapper.toDomain);
  }

  async findAll(filters?: MovimientoCajaFilters): Promise<MovimientoCaja[]> {
    const where: Record<string, unknown> = {};
    if (filters?.cajaId) where.cajaId = filters.cajaId;
    if (filters?.tipo) where.tipo = filters.tipo;
    if (filters?.desde && filters?.hasta) {
      where.fecha = Between(filters.desde, filters.hasta);
    }
    const orms = await this.repo.find({
      where: where as any,
      order: { fecha: 'DESC' },
    });
    return orms.map(MovimientoCajaMapper.toDomain);
  }

  async sumarPorTipo(cajaId: number, tipo: TipoMovimientoCaja): Promise<Money> {
    const result = await this.repo
      .createQueryBuilder('m')
      .select('COALESCE(SUM(m.monto), 0)', 'total')
      .where('m.cajaId = :cajaId AND m.tipo = :tipo', { cajaId, tipo })
      .getRawOne<{ total: string }>();
    return Money.of(result?.total ?? '0');
  }

  async save(movimiento: MovimientoCaja): Promise<MovimientoCaja> {
    const orm = MovimientoCajaMapper.toOrm(movimiento);
    const saved = await this.repo.save(orm);
    return MovimientoCajaMapper.toDomain(saved);
  }
}
